import { ArrowChevronLeft, ArrowChevronRight, Calendar as CalendarIcon, ChevronDown } from "@gravity-ui/icons";
import { Calendar, DateField, DatePicker, Label, TimeField } from "@heroui/react";
import type { CalendarDate, Time } from "@internationalized/date";

interface TaskDatePickerProps {
  label: string;
  value: CalendarDate;
  onChange: (value: CalendarDate) => void;
}

export function TaskDatePicker({ label, value, onChange }: TaskDatePickerProps) {
  return (
    <DatePicker
      value={value}
      onChange={(nextValue) => {
        if (nextValue) onChange(nextValue as CalendarDate);
      }}
      isRequired
    >
      <Label>{label}</Label>
      <DateField.Group fullWidth variant="secondary">
        <DateField.Input>
          {(segment) => <DateField.Segment segment={segment} />}
        </DateField.Input>
        <DateField.Suffix>
          <DatePicker.Trigger aria-label={`Abrir calendario para ${label.toLowerCase()}`}>
            <DatePicker.TriggerIndicator>
              <CalendarIcon width={17} height={17} />
            </DatePicker.TriggerIndicator>
          </DatePicker.Trigger>
        </DateField.Suffix>
      </DateField.Group>
      <DatePicker.Popover>
        <Calendar aria-label={label}>
          <Calendar.Header>
            <Calendar.YearPickerTrigger>
              <Calendar.YearPickerTriggerHeading />
              <Calendar.YearPickerTriggerIndicator><ChevronDown width={15} height={15} /></Calendar.YearPickerTriggerIndicator>
            </Calendar.YearPickerTrigger>
            <Calendar.NavButton slot="previous" aria-label="Mes anterior"><ArrowChevronLeft width={17} height={17} /></Calendar.NavButton>
            <Calendar.NavButton slot="next" aria-label="Mes siguiente"><ArrowChevronRight width={17} height={17} /></Calendar.NavButton>
          </Calendar.Header>
          <Calendar.Grid>
            <Calendar.GridHeader>
              {(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}
            </Calendar.GridHeader>
            <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
          </Calendar.Grid>
        </Calendar>
      </DatePicker.Popover>
    </DatePicker>
  );
}

interface TaskTimeFieldProps {
  label: string;
  value: Time;
  onChange: (value: Time) => void;
}

export function TaskTimeField({ label, value, onChange }: TaskTimeFieldProps) {
  return (
    <TimeField
      value={value}
      onChange={(nextValue) => {
        if (nextValue) onChange(nextValue as Time);
      }}
      granularity="minute"
      hourCycle={12}
      isRequired
    >
      <Label>{label}</Label>
      <TimeField.Group fullWidth variant="secondary">
        <TimeField.Input>
          {(segment) => <TimeField.Segment segment={segment} />}
        </TimeField.Input>
      </TimeField.Group>
    </TimeField>
  );
}
