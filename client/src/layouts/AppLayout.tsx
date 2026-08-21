import { Outlet } from "react-router-dom";
import { AppHeader } from "../components/AppHeader";
import { Sidebar } from "../components/Sidebar";

export function AppLayout() {
  return (
    <div className="app-shell">
      <aside className="desktop-sidebar" aria-label="Barra lateral">
        <Sidebar />
      </aside>
      <div className="app-shell__main">
        <AppHeader />
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
