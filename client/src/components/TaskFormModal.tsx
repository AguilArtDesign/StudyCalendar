import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Time } from "@internationalized/date";
import { Bell, ChevronDown, Palette, Plus, TrashBin } from "@gravity-ui/icons";
import {
  Alert,
  Button,
  Checkbox,
  CheckboxGroup,
  ColorArea,
  ColorPicker,
  ColorSlider,
  ColorSwatch,
  Description,
  Form,
  Input,
  Label,
  ListBox,
  Modal,
  Select,
  Switch,
  TextArea,
  TextField,
  Typography,
  parseColor,
} from "@heroui/react";
import type { Subject } from "../types/subject";
import type { Task, TaskDateSelection, TaskInput, TaskPriority } from "../types/task";
import { requestErrorMessage } from "../utils/request-error";
import {
  createTaskFormState,
  dateTimeToIso,
  EMPTY_SELECTION,
  priorityOptions,
  reminderOptions,
  type TaskFormState,
} from "../utils/task-form";
import { TaskDatePicker, TaskTimeField } from "./TaskDateFields";

interface TaskFormModalProps {
  isOpen: boolean;
  task: Task | null;
  initialSelection: TaskDateSelection | null;
  subjects: Subject[];
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (input: TaskInput) => Promise<unknown>;
  onRequestDelete: (task: Task) => void;
}

export function TaskFormModal({
  isOpen,
  task,
  initialSelection,
  subjects,
  onOpenChange,
  onSubmit,
  onRequestDelete,
}: TaskFormModalProps) {
  const [form, setForm] = useState<TaskFormState>(() => createTaskFormState(task, initialSelection));
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setForm(createTaskFormState(task, initialSelection));
      setError(null);
    }
  }, [initialSelection, isOpen, task]);

  const patchForm = <Key extends keyof TaskFormState>(key: Key, value: TaskFormState[Key]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = form.title.trim();

    if (title.length < 2) {
      setError("El título debe tener al menos 2 caracteres");
      return;
    }

    const startDate = form.allDay
      ? dateTimeToIso(form.startDate, new Time(0, 0))
      : dateTimeToIso(form.startDate, form.startTime);
    const endDate = form.allDay
      ? dateTimeToIso(form.endDate.add({ days: 1 }), new Time(0, 0))
      : dateTimeToIso(form.endDate, form.endTime);

    if (new Date(endDate).getTime() <= new Date(startDate).getTime()) {
      setError("La finalización debe ser posterior al inicio");
      return;
    }

    setIsPending(true);
    setError(null);

    try {
      await onSubmit({
        title,
        description: form.description.trim() || null,
        subjectId: form.subjectId,
        startDate,
        endDate,
        allDay: form.allDay,
        color: form.usesCustomColor ? form.color : null,
        status: form.status,
        priority: form.priority,
        reminderMinutes: form.reminderMinutes,
      });
      onOpenChange(false);
    } catch (requestError: unknown) {
      setError(requestErrorMessage(requestError, "No pudimos guardar la tarea"));
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Modal>
      <Modal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
        <Modal.Container placement="center" scroll="inside" size="lg">
          <Modal.Dialog>
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Icon><Plus width={20} height={20} /></Modal.Icon>
              <Modal.Heading>{task ? "Editar tarea" : "Nueva tarea"}</Modal.Heading>
            </Modal.Header>

            <Form className="task-form" onSubmit={handleSubmit}>
              <Modal.Body>
                {error ? (
                  <Alert status="danger">
                    <Alert.Indicator />
                    <Alert.Content><Alert.Description>{error}</Alert.Description></Alert.Content>
                  </Alert>
                ) : null}

                <TextField fullWidth isRequired maxLength={200} value={form.title} onChange={(value) => patchForm("title", value)}>
                  <Label>Título</Label>
                  <Input autoFocus placeholder="Ej. Entregar informe de laboratorio" />
                </TextField>

                <TextField fullWidth maxLength={5_000} value={form.description} onChange={(value) => patchForm("description", value)}>
                  <Label>Descripción</Label>
                  <TextArea fullWidth rows={3} placeholder="Agrega instrucciones, enlaces o notas importantes" />
                </TextField>

                <div className="task-form__select-grid">
                  <Select
                    fullWidth
                    value={form.subjectId ?? EMPTY_SELECTION}
                    onChange={(value) => patchForm("subjectId", value === EMPTY_SELECTION || value === null ? null : String(value))}
                    placeholder="Sin materia"
                    variant="secondary"
                  >
                    <Label>Materia</Label>
                    <Select.Trigger><Select.Value /><Select.Indicator><ChevronDown width={16} height={16} /></Select.Indicator></Select.Trigger>
                    <Select.Popover>
                      <ListBox>
                        <ListBox.Item id={EMPTY_SELECTION} textValue="Sin materia"><Label>Sin materia</Label></ListBox.Item>
                        {subjects.map((subject) => (
                          <ListBox.Item key={subject.id} id={subject.id} textValue={subject.name}>
                            <span className="task-form__subject-option">
                              <span style={{ backgroundColor: subject.color }} aria-hidden="true" />
                              <Label>{subject.name}</Label>
                            </span>
                          </ListBox.Item>
                        ))}
                      </ListBox>
                    </Select.Popover>
                  </Select>

                  <Select
                    fullWidth
                    value={form.priority ?? EMPTY_SELECTION}
                    onChange={(value) => patchForm("priority", value === EMPTY_SELECTION || value === null ? null : value as TaskPriority)}
                    variant="secondary"
                  >
                    <Label>Prioridad</Label>
                    <Select.Trigger><Select.Value /><Select.Indicator><ChevronDown width={16} height={16} /></Select.Indicator></Select.Trigger>
                    <Select.Popover>
                      <ListBox>
                        {priorityOptions.map((option) => (
                          <ListBox.Item key={option.id} id={option.id} textValue={option.label}><Label>{option.label}</Label></ListBox.Item>
                        ))}
                      </ListBox>
                    </Select.Popover>
                  </Select>
                </div>

                <div className="task-form__switches">
                  <Switch isSelected={form.allDay} onChange={(value) => patchForm("allDay", value)}>
                    <Switch.Control><Switch.Thumb /></Switch.Control>
                    <Switch.Content>
                      <Label>Todo el día</Label>
                      <Description>Oculta las horas y ocupa el día completo.</Description>
                    </Switch.Content>
                  </Switch>
                  <Switch isSelected={form.status === "COMPLETED"} onChange={(value) => patchForm("status", value ? "COMPLETED" : "PENDING")}>
                    <Switch.Control><Switch.Thumb /></Switch.Control>
                    <Switch.Content>
                      <Label>Tarea completada</Label>
                      <Description>Puedes volverla a pendiente cuando quieras.</Description>
                    </Switch.Content>
                  </Switch>
                </div>

                <div className={`task-form__dates ${form.allDay ? "task-form__dates--all-day" : ""}`}>
                  <TaskDatePicker label="Fecha de inicio" value={form.startDate} onChange={(value) => patchForm("startDate", value)} />
                  {!form.allDay ? <TaskTimeField label="Hora de inicio" value={form.startTime} onChange={(value) => patchForm("startTime", value)} /> : null}
                  <TaskDatePicker label="Fecha final" value={form.endDate} onChange={(value) => patchForm("endDate", value)} />
                  {!form.allDay ? <TaskTimeField label="Hora final" value={form.endTime} onChange={(value) => patchForm("endTime", value)} /> : null}
                </div>

                <CheckboxGroup
                  className="task-reminders"
                  name="reminders"
                  value={form.reminderMinutes.map(String)}
                  onChange={(values) => patchForm("reminderMinutes", values.map(Number))}
                >
                  <Label><Bell width={16} height={16} /> Recordatorios</Label>
                  <Description>Recibe una notificación interna en los momentos seleccionados.</Description>
                  {reminderOptions.map((option) => (
                    <Checkbox key={option.value} value={String(option.value)} variant="secondary">
                      <Checkbox.Content>
                        <Checkbox.Control><Checkbox.Indicator /></Checkbox.Control>
                        {option.label}
                      </Checkbox.Content>
                    </Checkbox>
                  ))}
                </CheckboxGroup>

                <div className="task-form__color-section">
                  <Switch isSelected={form.usesCustomColor} onChange={(value) => patchForm("usesCustomColor", value)}>
                    <Switch.Control><Switch.Thumb /></Switch.Control>
                    <Switch.Content>
                      <Label>Color personalizado</Label>
                      <Description>Si lo desactivas, se usará el color de la materia.</Description>
                    </Switch.Content>
                  </Switch>
                  {form.usesCustomColor ? (
                    <ColorPicker value={parseColor(form.color)} onChange={(value) => patchForm("color", value.toString("hex").toUpperCase())}>
                      <ColorPicker.Trigger className="subject-color-trigger">
                        <ColorSwatch /> <span>{form.color}</span>
                      </ColorPicker.Trigger>
                      <ColorPicker.Popover>
                        <ColorArea colorSpace="hsb" xChannel="saturation" yChannel="brightness"><ColorArea.Thumb /></ColorArea>
                        <ColorSlider channel="hue" colorSpace="hsb"><ColorSlider.Track><ColorSlider.Thumb /></ColorSlider.Track></ColorSlider>
                      </ColorPicker.Popover>
                    </ColorPicker>
                  ) : (
                    <Typography color="muted" type="body-xs"><Palette width={15} height={15} /> Color automático</Typography>
                  )}
                </div>
              </Modal.Body>

              <Modal.Footer>
                {task ? (
                  <Button
                    className="task-form__delete"
                    type="button"
                    variant="ghost"
                    onPress={() => { onOpenChange(false); onRequestDelete(task); }}
                    isDisabled={isPending}
                  >
                    <TrashBin width={17} height={17} /> Eliminar
                  </Button>
                ) : null}
                <Button type="button" variant="ghost" onPress={() => onOpenChange(false)} isDisabled={isPending}>Cancelar</Button>
                <Button type="submit" variant="primary" isPending={isPending}>
                  {isPending ? "Guardando…" : task ? "Guardar cambios" : "Crear tarea"}
                </Button>
              </Modal.Footer>
            </Form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
