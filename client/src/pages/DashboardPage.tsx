import {
  ArrowRight,
  ArrowRotateRight,
  BookOpen,
  Calendar,
  CircleCheck,
  Clock,
  Plus,
} from "@gravity-ui/icons";
import { Alert, Button, Card, Chip, Skeleton, toast, Typography } from "@heroui/react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { DeleteTaskDialog } from "../components/DeleteTaskDialog";
import { TaskDetailsModal } from "../components/TaskDetailsModal";
import { TaskFormModal } from "../components/TaskFormModal";
import { useAuth } from "../context/AuthContext";
import { useDashboard } from "../hooks/useDashboard";
import { useSubjects } from "../hooks/useSubjects";
import * as taskService from "../services/task.service";
import type { DashboardCounts, DashboardTask } from "../types/dashboard";
import type { Task, TaskInput } from "../types/task";
import { requestErrorMessage } from "../utils/request-error";
import { announceTasksChanged, openTaskForm } from "../utils/task-events";

const summaryItems: Array<{
  key: keyof DashboardCounts;
  label: string;
  icon: typeof Clock;
  tone: string;
}> = [
  { key: "pending", label: "Pendientes", icon: Clock, tone: "accent" },
  { key: "completed", label: "Completadas", icon: CircleCheck, tone: "success" },
  { key: "today", label: "Para hoy", icon: Calendar, tone: "warning" },
  { key: "subjects", label: "Materias", icon: BookOpen, tone: "purple" },
];

const priorityLabels = {
  LOW: "Prioridad baja",
  MEDIUM: "Prioridad media",
  HIGH: "Prioridad alta",
} as const;

function scheduleLabel(task: DashboardTask) {
  const start = new Date(task.startDate);
  const date = new Intl.DateTimeFormat("es-CO", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(start);

  if (task.allDay) return `${date} · Todo el día`;

  const time = new Intl.DateTimeFormat("es-CO", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(start);
  return `${date} · ${time}`;
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { dashboard, isLoading, error, reload } = useDashboard();
  const { subjects } = useSubjects();
  const [viewingTask, setViewingTask] = useState<Task | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [openingTaskId, setOpeningTaskId] = useState<string | null>(null);

  const openTask = async (task: DashboardTask) => {
    setOpeningTaskId(task.id);
    try {
      setViewingTask(await taskService.getTask(task.id));
    } catch (requestError: unknown) {
      toast.danger("No pudimos abrir la tarea", {
        description: requestErrorMessage(requestError, "Inténtalo nuevamente."),
      });
    } finally {
      setOpeningTaskId(null);
    }
  };

  const handleUpdateTask = async (input: TaskInput) => {
    if (!editingTask) return;
    await taskService.updateTask(editingTask.id, input);
    announceTasksChanged();
    toast.success("Tarea actualizada", { description: "Los cambios quedaron guardados." });
  };

  const handleDeleteTask = async (id: string) => {
    await taskService.deleteTask(id);
    announceTasksChanged();
    toast.success("Tarea eliminada", { description: "También se cancelaron sus recordatorios futuros." });
  };

  return (
    <div className="page-stack dashboard-page">
      <section className="welcome-panel" aria-labelledby="welcome-title">
        <div>
          <Chip color="accent" variant="soft">Tu espacio académico</Chip>
          <Typography.Heading level={2} id="welcome-title">
            Hola, {user?.firstName ?? "estudiante"}. Este es tu panorama.
          </Typography.Heading>
          <Typography.Paragraph color="muted">
            Revisa lo que tienes para hoy y mantén a la vista tus próximas entregas.
          </Typography.Paragraph>
        </div>
        <div className="welcome-panel__orb" aria-hidden="true">
          <Calendar width={54} height={54} />
        </div>
      </section>

      {error ? (
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content><Alert.Description>{error}</Alert.Description></Alert.Content>
          <Button size="sm" variant="ghost" onPress={() => void reload()}>
            <ArrowRotateRight width={16} height={16} /> Reintentar
          </Button>
        </Alert>
      ) : null}

      <section aria-labelledby="summary-title">
        <div className="section-heading">
          <div>
            <Typography.Heading level={2} id="summary-title">Tu panorama</Typography.Heading>
            <Typography.Paragraph color="muted" size="sm">
              Un vistazo rápido a tu carga académica.
            </Typography.Paragraph>
          </div>
          {!isLoading && !error ? <Chip color="success" variant="soft">Datos actualizados</Chip> : null}
        </div>

        <div className="summary-grid" aria-label={isLoading ? "Cargando resumen" : "Resumen académico"}>
          {summaryItems.map(({ icon: Icon, key, label, tone }) => (
            <Card key={key} className="summary-card">
              <Card.Content>
                <span className={`summary-card__icon summary-card__icon--${tone}`} aria-hidden="true">
                  <Icon width={21} height={21} />
                </span>
                <Typography color="muted" type="body-sm">{label}</Typography>
                {isLoading ? (
                  <Skeleton className="summary-card__skeleton" />
                ) : (
                  <Typography className="summary-card__value" weight="semibold">
                    {dashboard ? dashboard.counts[key] : "—"}
                  </Typography>
                )}
              </Card.Content>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="upcoming-title">
        <div className="section-heading">
          <div>
            <Typography.Heading level={2} id="upcoming-title">Próximas tareas</Typography.Heading>
            <Typography.Paragraph color="muted" size="sm">
              Tus siguientes seis actividades pendientes, ordenadas por fecha.
            </Typography.Paragraph>
          </div>
          <Button size="sm" variant="ghost" onPress={() => navigate("/calendar")}>
            Ver calendario <ArrowRight width={16} height={16} />
          </Button>
        </div>

        {isLoading ? (
          <Card className="upcoming-card">
            <Card.Content className="upcoming-list" aria-label="Cargando próximas tareas">
              {[0, 1, 2].map((item) => <Skeleton key={item} className="upcoming-task-skeleton" />)}
            </Card.Content>
          </Card>
        ) : null}

        {!isLoading && !error && dashboard?.upcoming.length === 0 ? (
          <Card className="dashboard-empty-card">
            <Card.Content>
              <span className="empty-card__icon" aria-hidden="true"><CircleCheck width={27} height={27} /></span>
              <Typography.Heading level={3}>No tienes tareas próximas</Typography.Heading>
              <Typography.Paragraph color="muted" size="sm">
                Puedes crear una nueva tarea y reservar tiempo para completarla.
              </Typography.Paragraph>
              <Button variant="primary" onPress={openTaskForm}>
                <Plus width={18} height={18} /> Nueva tarea
              </Button>
            </Card.Content>
          </Card>
        ) : null}

        {!isLoading && dashboard && dashboard.upcoming.length > 0 ? (
          <Card className="upcoming-card">
            <Card.Content className="upcoming-list">
              {dashboard.upcoming.map((task) => {
                const color = task.color ?? task.subject?.color ?? "#4F46E5";
                return (
                  <Button
                    key={task.id}
                    className="upcoming-task"
                    variant="ghost"
                    isPending={openingTaskId === task.id}
                    onPress={() => void openTask(task)}
                    aria-label={`Ver detalles de ${task.title}`}
                  >
                    <span className="upcoming-task__accent" style={{ backgroundColor: color }} aria-hidden="true" />
                    <span className="upcoming-task__content">
                      <span className="upcoming-task__heading">
                        <Typography weight="semibold">{task.title}</Typography>
                        {task.priority ? <Chip size="sm" variant="soft">{priorityLabels[task.priority]}</Chip> : null}
                      </span>
                      <span className="upcoming-task__meta">
                        <span><Calendar width={15} height={15} /> {scheduleLabel(task)}</span>
                        {task.subject ? <span><BookOpen width={15} height={15} /> {task.subject.name}</span> : null}
                      </span>
                    </span>
                    <ArrowRight className="upcoming-task__arrow" width={17} height={17} aria-hidden="true" />
                  </Button>
                );
              })}
            </Card.Content>
          </Card>
        ) : null}
      </section>

      <TaskDetailsModal
        task={viewingTask}
        onOpenChange={(isOpen) => { if (!isOpen) setViewingTask(null); }}
        onEdit={(task) => { setViewingTask(null); setEditingTask(task); }}
        onDelete={(task) => { setViewingTask(null); setDeletingTask(task); }}
      />
      <TaskFormModal
        isOpen={Boolean(editingTask)}
        task={editingTask}
        initialSelection={null}
        subjects={subjects}
        onOpenChange={(isOpen) => { if (!isOpen) setEditingTask(null); }}
        onSubmit={handleUpdateTask}
      />
      <DeleteTaskDialog
        task={deletingTask}
        onOpenChange={(isOpen) => { if (!isOpen) setDeletingTask(null); }}
        onConfirm={handleDeleteTask}
      />
    </div>
  );
}
