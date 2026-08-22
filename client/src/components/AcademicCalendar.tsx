import { useCallback, useMemo, useRef, useState } from "react";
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

function transparentEventColor(hexColor: string) {
  return /^#[0-9A-F]{6}$/i.test(hexColor) ? `${hexColor}26` : hexColor;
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
      extendedProps: { taskColor: color },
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
          dayMaxEvents={3}
          navLinks
          nowIndicator
          allDayText="Todo el día"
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
          eventDidMount={({ el, event }) => {
            const eventColor = String(event.extendedProps.taskColor ?? "#4F46E5");
            el.style.setProperty("--task-accent", eventColor);
            el.style.setProperty("--task-background", transparentEventColor(eventColor));
          }}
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
