import { Bell, BookOpen, Calendar, CircleCheck, Clock, Pencil, TrashBin } from "@gravity-ui/icons";
import { Button, Chip, Modal, Typography } from "@heroui/react";
import type { Task } from "../types/task";

interface TaskDetailsModalProps {
  task: Task | null;
  onOpenChange: (isOpen: boolean) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const priorityLabels = {
  LOW: "Prioridad baja",
  MEDIUM: "Prioridad media",
  HIGH: "Prioridad alta",
} as const;

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatTime(date: Date) {
  return new Intl.DateTimeFormat("es-CO", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

function taskSchedule(task: Task) {
  const start = new Date(task.startDate);
  const end = new Date(task.endDate);

  if (task.allDay) {
    const inclusiveEnd = new Date(end);
    inclusiveEnd.setDate(inclusiveEnd.getDate() - 1);
    const sameDay = start.toDateString() === inclusiveEnd.toDateString();
    return sameDay ? `${formatDate(start)} · Todo el día` : `${formatDate(start)} – ${formatDate(inclusiveEnd)} · Todo el día`;
  }

  const sameDay = start.toDateString() === end.toDateString();
  return sameDay
    ? `${formatDate(start)} · ${formatTime(start)} – ${formatTime(end)}`
    : `${formatDate(start)}, ${formatTime(start)} – ${formatDate(end)}, ${formatTime(end)}`;
}

function reminderLabel(minutes: number) {
  if (minutes === 0) return "Al comenzar";
  if (minutes < 60) return `${minutes} min antes`;
  if (minutes === 60) return "1 hora antes";
  if (minutes < 1_440) return `${minutes / 60} horas antes`;
  if (minutes === 1_440) return "1 día antes";
  return `${minutes / 1_440} días antes`;
}

export function TaskDetailsModal({ task, onOpenChange, onEdit, onDelete }: TaskDetailsModalProps) {
  const color = task?.color ?? task?.subject?.color ?? "#4F46E5";

  return (
    <Modal>
      <Modal.Backdrop isOpen={Boolean(task)} onOpenChange={onOpenChange}>
        <Modal.Container placement="center" size="md">
          <Modal.Dialog>
            <Modal.CloseTrigger aria-label="Cerrar vista previa" />
            {task ? (
              <>
                <Modal.Header className="task-details__header">
                  <span className="task-details__accent" style={{ backgroundColor: color }} aria-hidden="true" />
                  <div>
                    <div className="task-details__chips">
                      <Chip color={task.status === "COMPLETED" ? "success" : "accent"} size="sm" variant="soft">
                        {task.status === "COMPLETED" ? "Completada" : "Pendiente"}
                      </Chip>
                      {task.priority ? <Chip size="sm" variant="soft">{priorityLabels[task.priority]}</Chip> : null}
                    </div>
                    <Modal.Heading>{task.title}</Modal.Heading>
                  </div>
                </Modal.Header>

                <Modal.Body className="task-details__body">
                  <div className="task-details__schedule">
                    <Calendar width={19} height={19} aria-hidden="true" />
                    <div>
                      <Typography color="muted" type="body-xs" weight="medium">Programación</Typography>
                      <Typography type="body-sm" weight="medium">{taskSchedule(task)}</Typography>
                    </div>
                  </div>

                  <div className="task-details__description">
                    <Typography color="muted" type="body-xs" weight="medium">Descripción</Typography>
                    <Typography.Paragraph color={task.description ? "default" : "muted"}>
                      {task.description || "Sin descripción"}
                    </Typography.Paragraph>
                  </div>

                  <div className="task-details__meta">
                    <div>
                      <BookOpen width={18} height={18} aria-hidden="true" />
                      <span><Typography color="muted" type="body-xs">Materia</Typography><Typography type="body-sm">{task.subject?.name ?? "Sin materia"}</Typography></span>
                    </div>
                    <div>
                      <Bell width={18} height={18} aria-hidden="true" />
                      <span><Typography color="muted" type="body-xs">Recordatorios</Typography><Typography type="body-sm">{task.reminders.length ? task.reminders.map(({ minutesBefore }) => reminderLabel(minutesBefore)).join(", ") : "Sin recordatorios"}</Typography></span>
                    </div>
                    <div>
                      {task.status === "COMPLETED" ? <CircleCheck width={18} height={18} aria-hidden="true" /> : <Clock width={18} height={18} aria-hidden="true" />}
                      <span><Typography color="muted" type="body-xs">Estado</Typography><Typography type="body-sm">{task.status === "COMPLETED" ? "Tarea completada" : "Tarea pendiente"}</Typography></span>
                    </div>
                  </div>
                </Modal.Body>

                <Modal.Footer>
                  <Button variant="danger" onPress={() => onDelete(task)}><TrashBin width={17} height={17} /> Eliminar tarea</Button>
                  <Button variant="primary" onPress={() => onEdit(task)}><Pencil width={17} height={17} /> Editar tarea</Button>
                </Modal.Footer>
              </>
            ) : null}
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
