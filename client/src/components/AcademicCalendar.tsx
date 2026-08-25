import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowChevronLeft,
  ArrowChevronRight,
  Calendar as CalendarIcon,
} from "@gravity-ui/icons";
import FullCalendar, {
  type CalendarRef,
  type DateClickInfo,
  type DateSelectInfo,
  type DatesSetInfo,
  type EventApi,
  type EventClickInfo,
  type EventDropInfo,
  type EventInput,
  type EventResizeDoneInfo,
} from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import interactionPlugin from "@fullcalendar/react/interaction";
import esLocale from "@fullcalendar/react/locales/es";
import themePlugin from "@fullcalendar/react/themes/monarch";
import timeGridPlugin from "@fullcalendar/react/timegrid";
import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/monarch/theme.css";
import { Button, Skeleton, Spinner, Typography } from "@heroui/react";
import type { Task, TaskDateSelection, TaskInput, TaskRange } from "../types/task";

const calendarPlugins = [themePlugin, dayGridPlugin, timeGridPlugin, interactionPlugin];

const calendarViews = [
  { id: "dayGridMonth", label: "Mes" },
  { id: "timeGridWeek", label: "Semana" },
  { id: "timeGridDay", label: "Día" },
] as const;

type CalendarView = (typeof calendarViews)[number]["id"];

function positionEventPopover(trigger: HTMLElement) {
  const isMobilePopover = window.matchMedia("(max-width: 600px)").matches;
  const measuringClass = "calendar-event-popover-is-measuring";
  const positionedClass = "calendar-event-popover--positioned";
  const maxMeasurementFrames = 12;
  let measurementFrame = 0;
  let previousHeight = -1;
  let stableHeightFrames = 0;

  if (isMobilePopover) {
    document.documentElement.classList.add(measuringClass);
    document.querySelector<HTMLElement>(".calendar-event-popover")
      ?.classList.remove(positionedClass);
  }

  const measureAndPosition = () => {
    measurementFrame += 1;
    const popover = document.querySelector<HTMLElement>(".calendar-event-popover");

    if (!popover) {
      if (measurementFrame < maxMeasurementFrames) {
        window.requestAnimationFrame(measureAndPosition);
      } else if (isMobilePopover) {
        document.documentElement.classList.remove(measuringClass);
      }
      return;
    }

    if (isMobilePopover) {
      popover.classList.remove(positionedClass);
      popover.style.setProperty("position", "fixed", "important");
      popover.style.setProperty("left", "50vw", "important");
      popover.style.setProperty("transform", "translateX(-50%)");
    }

    const popoverRect = popover.getBoundingClientRect();
    if (isMobilePopover) {
      if (Math.abs(popoverRect.height - previousHeight) < 0.5) {
        stableHeightFrames += 1;
      } else {
        stableHeightFrames = 0;
        previousHeight = popoverRect.height;
      }

      if (stableHeightFrames < 2 && measurementFrame < maxMeasurementFrames) {
        window.requestAnimationFrame(measureAndPosition);
        return;
      }
    }

    const gap = 8;
    const triggerRect = trigger.getBoundingClientRect();
    if (isMobilePopover) {
      const horizontalCorrection = window.innerWidth / 2
        - (popoverRect.left + popoverRect.width / 2);

      if (Math.abs(horizontalCorrection) > 0.5) {
        popover.style.setProperty(
          "left",
          `calc(50vw + ${horizontalCorrection}px)`,
          "important",
        );
      }
    }

    const isFixed = isMobilePopover || window.getComputedStyle(popover).position === "fixed";
    const verticalOffset = isFixed ? 0 : window.scrollY;
    const viewportTop = verticalOffset + gap;
    const viewportBottom = verticalOffset + window.innerHeight - gap;
    const below = verticalOffset + triggerRect.bottom + gap;
    const above = verticalOffset + triggerRect.top - popoverRect.height - gap;

    let top = below;
    if (below + popoverRect.height > viewportBottom) {
      top = above >= viewportTop
        ? above
        : Math.max(viewportTop, viewportBottom - popoverRect.height);
    }

    popover.style.top = `${Math.round(top)}px`;
    if (isMobilePopover) {
      popover.classList.add(positionedClass);
      document.documentElement.classList.remove(measuringClass);
    }
  };

  window.requestAnimationFrame(measureAndPosition);
}

function hideEventCoveredByCounter(counter: HTMLElement) {
  window.requestAnimationFrame(() => {
    const counterRect = counter.getBoundingClientRect();
    const centerX = counterRect.left + counterRect.width / 2;

    document.querySelectorAll<HTMLElement>(".academic-calendar .task-event").forEach((event) => {
      const eventRect = event.getBoundingClientRect();
      const coversSameColumn = centerX >= eventRect.left && centerX <= eventRect.right;
      const coversSamePosition = Math.abs(counterRect.top - eventRect.top) < 2;

      if (coversSameColumn && coversSamePosition) {
        event.classList.add("task-event--covered-by-counter");
      }
    });
  });
}

interface AcademicCalendarProps {
  tasks: Task[];
  isLoading: boolean;
  isInitialLoading: boolean;
  initialDate?: string;
  onRangeChange: (range: TaskRange) => void;
  onTaskPress: (taskId: string) => void;
  onDateSelect: (selection: TaskDateSelection) => void;
  onTaskScheduleChange: (
    taskId: string,
    input: Pick<TaskInput, "startDate" | "endDate" | "allDay">,
  ) => Promise<void>;
}

export function AcademicCalendar({
  tasks,
  isLoading,
  isInitialLoading,
  initialDate,
  onRangeChange,
  onTaskPress,
  onDateSelect,
  onTaskScheduleChange,
}: AcademicCalendarProps) {
  const calendarRef = useRef<CalendarRef>(null);
  const [title, setTitle] = useState("");
  const [activeView, setActiveView] = useState<CalendarView>("dayGridMonth");
  const [isMobile, setIsMobile] = useState(() => window.matchMedia("(max-width: 600px)").matches);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 600px)");
    const handleChange = (event: MediaQueryListEvent) => setIsMobile(event.matches);

    setIsMobile(mediaQuery.matches);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const handleDatesSet = useCallback((info: DatesSetInfo) => {
    const localizedTitle = info.view.title;
    setTitle(localizedTitle.charAt(0).toLocaleUpperCase("es") + localizedTitle.slice(1));
    if (calendarViews.some(({ id }) => id === info.view.type)) {
      setActiveView(info.view.type as CalendarView);
    }
    onRangeChange({ start: info.startStr, end: info.endStr });
  }, [onRangeChange]);

  const events = useMemo<EventInput[]>(() => tasks.map((task) => {
    const color = task.color ?? task.subject?.color ?? "#4F46E5";

    return {
      id: task.id,
      title: task.title,
      start: task.startDate,
      end: task.endDate,
      allDay: task.allDay,
      color,
      contrastColor: "var(--foreground)",
      className: task.status === "COMPLETED" ? "task-event task-event--completed" : "task-event",
    };
  }), [tasks]);

  const handleEventClick = (info: EventClickInfo) => {
    onTaskPress(info.event.id);
  };

  const openSelection = (start: Date, end: Date, allDay: boolean) => {
    onDateSelect({
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      allDay,
    });
  };

  const handleDateClick = (info: DateClickInfo) => {
    const end = new Date(info.date);
    if (info.allDay) end.setDate(end.getDate() + 1);
    else end.setHours(end.getHours() + 1);
    openSelection(info.date, end, info.allDay);
  };

  const handleDateSelect = (info: DateSelectInfo) => {
    openSelection(info.start, info.end, info.allDay);
    info.view.calendar.unselect();
  };

  const persistEventDates = async (event: EventApi, revert: () => void) => {
    if (!event.start || !event.end) {
      revert();
      return;
    }

    try {
      await onTaskScheduleChange(event.id, {
        startDate: event.start.toISOString(),
        endDate: event.end.toISOString(),
        allDay: event.allDay,
      });
    } catch {
      revert();
    }
  };

  const handleEventDrop = (info: EventDropInfo) => {
    void persistEventDates(info.event, info.revert);
  };

  const handleEventResize = (info: EventResizeDoneInfo) => {
    void persistEventDates(info.event, info.revert);
  };

  const calendarAction = (action: "prev" | "today" | "next") => {
    calendarRef.current?.getApi()[action]();
  };

  const changeView = (view: CalendarView) => {
    calendarRef.current?.getApi().changeView(view);
  };

  return (
    <div className={`academic-calendar academic-calendar--${activeView}`}>
      <div className="calendar-toolbar">
        <div className="calendar-toolbar__navigation" aria-label="Navegación del calendario">
          <Button
            aria-label="Periodo anterior"
            isIconOnly
            size="sm"
            variant="ghost"
            onPress={() => calendarAction("prev")}
          >
            <ArrowChevronLeft width={18} height={18} />
          </Button>
          <Button size="sm" variant="ghost" onPress={() => calendarAction("today")}>
            <CalendarIcon width={17} height={17} /> Hoy
          </Button>
          <Button
            aria-label="Periodo siguiente"
            isIconOnly
            size="sm"
            variant="ghost"
            onPress={() => calendarAction("next")}
          >
            <ArrowChevronRight width={18} height={18} />
          </Button>
        </div>

        <Typography.Heading className="calendar-toolbar__title" level={3} aria-live="polite">
          {title}
        </Typography.Heading>

        <div className="calendar-toolbar__views" aria-label="Vista del calendario">
          {calendarViews.map(({ id, label }) => (
            <Button
              key={id}
              size="sm"
              variant="ghost"
              aria-pressed={activeView === id}
              onPress={() => changeView(id)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      <div className="calendar-canvas">
        {isInitialLoading ? (
          <div className="calendar-initial-skeleton" role="status" aria-label="Preparando calendario">
            <Skeleton className="calendar-skeleton__heading" />
            <div className="calendar-skeleton__grid">
              {Array.from({ length: 35 }, (_, index) => <Skeleton key={index} />)}
            </div>
          </div>
        ) : null}
        {isLoading && !isInitialLoading ? <div className="calendar-loading" role="status" aria-label="Actualizando tareas"><Spinner size="sm" /></div> : null}
        <FullCalendar
          ref={calendarRef}
          plugins={calendarPlugins}
          initialView="dayGridMonth"
          {...(initialDate ? { initialDate } : {})}
          locale={esLocale}
          headerToolbar={false}
          height="auto"
          expandRows
          fixedWeekCount={false}
          showNonCurrentDates
          dayMaxEvents={isMobile ? 1 : true}
          moreLinkClass="calendar-more-link"
          moreLinkDidMount={({ el }) => {
            if (isMobile) hideEventCoveredByCounter(el);
          }}
          moreLinkWillUnmount={() => {
            document.querySelectorAll(".task-event--covered-by-counter").forEach((event) => {
              event.classList.remove("task-event--covered-by-counter");
            });
          }}
          moreLinkClick={(info) => {
            const trigger = info.jsEvent.currentTarget;
            if (trigger instanceof HTMLElement) positionEventPopover(trigger);
            return "popover";
          }}
          moreLinkContent={(info) => {
            if (!isMobile) return info.numericText;
            const total = info.num + 1;
            return total === 1 ? "1" : `+${total}`;
          }}
          navLinks
          nowIndicator
          allDayText="Todo el día"
          eventTimeFormat={{ hour: "numeric", minute: "2-digit", hour12: true }}
          slotMinTime="06:00:00"
          slotMaxTime="23:00:00"
          slotDuration="00:30:00"
          scrollTime="07:00:00"
          slotHeaderFormat={{ hour: "numeric", minute: "2-digit", hour12: true }}
          datesSet={handleDatesSet}
          selectable
          selectMirror
          selectMinDistance={4}
          longPressDelay={500}
          eventLongPressDelay={500}
          selectLongPressDelay={500}
          select={handleDateSelect}
          dateClick={handleDateClick}
          events={events}
          eventClick={handleEventClick}
          eventTimeClass="task-event__time"
          eventTitleClass="task-event__title"
          popoverClass="calendar-event-popover"
          popoverCloseClass="calendar-event-popover__close"
          editable
          eventStartEditable
          eventDurationEditable
          eventResizableFromStart
          eventDrop={handleEventDrop}
          eventResize={handleEventResize}
        />
      </div>
    </div>
  );
}
