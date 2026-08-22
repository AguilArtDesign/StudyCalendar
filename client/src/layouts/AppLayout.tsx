import { lazy, Suspense, useEffect, useState } from "react";
import { toast } from "@heroui/react";
import { Outlet } from "react-router-dom";
import { AppHeader } from "../components/AppHeader";
import { Sidebar } from "../components/Sidebar";
import { useSubjects } from "../hooks/useSubjects";
import { createTask } from "../services/task.service";
import type { TaskInput } from "../types/task";
import { announceTasksChanged, OPEN_TASK_FORM_EVENT } from "../utils/task-events";

const TaskFormModal = lazy(() =>
  import("../components/TaskFormModal").then((module) => ({ default: module.TaskFormModal })),
);

export function AppLayout() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const { subjects } = useSubjects();

  useEffect(() => {
    const openForm = () => setIsTaskFormOpen(true);
    window.addEventListener(OPEN_TASK_FORM_EVENT, openForm);
    return () => window.removeEventListener(OPEN_TASK_FORM_EVENT, openForm);
  }, []);

  const handleCreateTask = async (input: TaskInput) => {
    await createTask(input);
    announceTasksChanged();
    toast.success("Tarea creada", { description: "Ya aparece en tu calendario." });
  };

  return (
    <div className="app-shell">
      <aside
        className={`desktop-sidebar ${isSidebarCollapsed ? "desktop-sidebar--collapsed" : ""}`}
        aria-label="Barra lateral"
        aria-hidden={isSidebarCollapsed}
      >
        <Sidebar />
      </aside>
      <div className={`app-shell__main ${isSidebarCollapsed ? "app-shell__main--expanded" : ""}`}>
        <AppHeader
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={() => setIsSidebarCollapsed((isCollapsed) => !isCollapsed)}
        />
        <main className="page-content">
          <Outlet />
        </main>
      </div>
      {isTaskFormOpen ? (
        <Suspense fallback={null}>
          <TaskFormModal
            isOpen
            task={null}
            initialSelection={null}
            subjects={subjects}
            onOpenChange={setIsTaskFormOpen}
            onSubmit={handleCreateTask}
          />
        </Suspense>
      ) : null}
    </div>
  );
}
