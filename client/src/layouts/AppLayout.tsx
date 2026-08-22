import { useState } from "react";
import { Outlet } from "react-router-dom";
import { AppHeader } from "../components/AppHeader";
import { Sidebar } from "../components/Sidebar";

export function AppLayout() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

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
    </div>
  );
}
