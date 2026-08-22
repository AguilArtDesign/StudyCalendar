import { useCallback, useEffect, useState } from "react";
import { ArrowRotateRight, Calendar, Clock } from "@gravity-ui/icons";
import { Alert, Button, Card, Chip, toast, Typography } from "@heroui/react";
import { useSearchParams } from "react-router-dom";
import { AcademicCalendar } from "../components/AcademicCalendar";
import { DeleteTaskDialog } from "../components/DeleteTaskDialog";
import { TaskDetailsModal } from "../components/TaskDetailsModal";
import { TaskFormModal } from "../components/TaskFormModal";
import { useSubjects } from "../hooks/useSubjects";
import { useTasks } from "../hooks/useTasks";
import type { Task, TaskDateSelection, TaskInput, TaskRange } from "../types/task";
import { requestErrorMessage } from "../utils/request-error";

export function CalendarPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialDate = searchParams.get("date") ?? undefined;
  const { subjects } = useSubjects();
  const {
    tasks,
    isLoading,
    hasLoaded,
    error,
    loadRange,
    reload,
    createTask,
    updateTask,
    updateTaskOptimistically,
    deleteTask,
  } = useTasks();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [viewingTask, setViewingTask] = useState<Task | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [initialSelection, setInitialSelection] = useState<TaskDateSelection | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const openCreate = useCallback(() => {
    setEditingTask(null);
    setInitialSelection(null);
    setIsFormOpen(true);
  }, []);

  useEffect(() => {
    if (searchParams.get("new") === "task") {
      openCreate();
      setSearchParams({}, { replace: true });
    }
  }, [openCreate, searchParams, setSearchParams]);

  useEffect(() => {
    const requestedTaskId = searchParams.get("task");
    if (!requestedTaskId) return;

    const requestedTask = tasks.find((task) => task.id === requestedTaskId);
    if (requestedTask) {
      setViewingTask(requestedTask);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams, tasks]);

  const handleRangeChange = useCallback((range: TaskRange) => {
    void loadRange(range);
  }, [loadRange]);

  const handleTaskPress = (taskId: string) => {
    const task = tasks.find((item) => item.id === taskId);
    if (task) {
      setViewingTask(task);
    }
  };

  const openEdit = (task: Task) => {
    setViewingTask(null);
    setInitialSelection(null);
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleDateSelect = (selection: TaskDateSelection) => {
    setEditingTask(null);
    setInitialSelection(selection);
    setIsFormOpen(true);
  };

  const handleSave = async (input: TaskInput) => {
    if (editingTask) {
      await updateTask(editingTask.id, input);
      toast.success("Tarea actualizada", { description: "Los cambios quedaron guardados." });
    } else {
      await createTask(input);
      toast.success("Tarea creada", { description: "Ya aparece en tu calendario." });
    }
  };

  const handleScheduleChange = async (
    taskId: string,
    input: Pick<TaskInput, "startDate" | "endDate" | "allDay">,
  ) => {
    try {
      await updateTaskOptimistically(taskId, input);
      toast.success("Programación actualizada", { description: "La nueva fecha y duración quedaron guardadas." });
    } catch (requestError: unknown) {
      toast.danger("No pudimos mover la tarea", {
        description: `${requestErrorMessage(
          requestError,
          "No pudimos guardar el cambio",
        )}. La tarea volvió a su posición anterior.`,
      });
      throw requestError;
    }
  };

  const handleDelete = async (id: string) => {
    await deleteTask(id);
    toast.success("Tarea eliminada", { description: "También se cancelaron sus recordatorios futuros." });
  };

  return (
    <div className="page-stack calendar-page">
      <section className="calendar-hero" aria-labelledby="calendar-title">
        <div>
          <Chip color="accent" variant="soft">Planificación académica</Chip>
          <Typography.Heading level={2} id="calendar-title">Tu calendario</Typography.Heading>
          <Typography.Paragraph color="muted">
            Recorre tu semestre en vista mensual, semanal o diaria.
          </Typography.Paragraph>
        </div>
        <div className="calendar-hero__orb" aria-hidden="true">
          <Clock width={54} height={54} />
        </div>
      </section>

      <div className="calendar-context" aria-label="Estado del calendario">
        <span><Calendar width={17} height={17} /> Mes, semana y día</span>
        <span><Clock width={17} height={17} /> Selecciona, arrastra o ajusta la duración</span>
        <Chip variant="soft">{tasks.length} {tasks.length === 1 ? "tarea visible" : "tareas visibles"}</Chip>
      </div>

      {error ? (
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content><Alert.Description>{error}</Alert.Description></Alert.Content>
          <Button size="sm" variant="ghost" onPress={() => void reload()}><ArrowRotateRight width={16} height={16} /> Reintentar</Button>
        </Alert>
      ) : null}

      <Card className="calendar-card">
        <Card.Content>
          <AcademicCalendar
            tasks={tasks}
            isLoading={isLoading}
            isInitialLoading={!hasLoaded}
            {...(initialDate ? { initialDate } : {})}
            onRangeChange={handleRangeChange}
            onTaskPress={handleTaskPress}
            onDateSelect={handleDateSelect}
            onTaskScheduleChange={handleScheduleChange}
          />
        </Card.Content>
      </Card>

      <TaskDetailsModal
        task={viewingTask}
        onOpenChange={(isOpen) => { if (!isOpen) setViewingTask(null); }}
        onEdit={openEdit}
        onDelete={(task) => { setViewingTask(null); setDeletingTask(task); }}
      />
      <TaskFormModal
        isOpen={isFormOpen}
        task={editingTask}
        initialSelection={initialSelection}
        subjects={subjects}
        onOpenChange={(isOpen) => {
          setIsFormOpen(isOpen);
          if (!isOpen) setInitialSelection(null);
        }}
        onSubmit={handleSave}
      />
      <DeleteTaskDialog
        task={deletingTask}
        onOpenChange={(isOpen) => { if (!isOpen) setDeletingTask(null); }}
        onConfirm={handleDelete}
      />
    </div>
  );
}
