import { LayoutSideContentLeft, Plus, Xmark } from "@gravity-ui/icons";
import { Button, Drawer, Typography } from "@heroui/react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Sidebar } from "./Sidebar";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { NotificationsPopover } from "./NotificationsPopover";

interface AppHeaderProps {
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}

function greetingForCurrentTime() {
  const hour = new Date().getHours();
  if (hour < 12) return "Buenos días";
  if (hour < 18) return "Buenas tardes";
  return "Buenas noches";
}

export function AppHeader({ isSidebarCollapsed, onToggleSidebar }: AppHeaderProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const greeting = greetingForCurrentTime();

  return (
    <header className="app-header">
      <div className="app-header__leading">
        <Button
          isIconOnly
          variant="ghost"
          className="desktop-sidebar-toggle"
          aria-label={isSidebarCollapsed ? "Mostrar barra lateral" : "Ocultar barra lateral"}
          aria-expanded={!isSidebarCollapsed}
          onPress={onToggleSidebar}
        >
          <LayoutSideContentLeft width={20} height={20} />
        </Button>

        <div className="mobile-navigation">
          <Drawer>
            <Drawer.Trigger
              aria-label="Abrir navegación"
              className="button button--icon-only button--md button--ghost"
            >
              <LayoutSideContentLeft width={20} height={20} />
            </Drawer.Trigger>
            <Drawer.Backdrop variant="blur">
              <Drawer.Content placement="left" className="navigation-drawer">
                <Drawer.Dialog aria-label="Navegación principal">
                  <Drawer.CloseTrigger aria-label="Cerrar navegación">
                    <Xmark width={18} height={18} />
                  </Drawer.CloseTrigger>
                  <Drawer.Body className="navigation-drawer__body">
                    <Sidebar closeOnNavigate />
                  </Drawer.Body>
                </Drawer.Dialog>
              </Drawer.Content>
            </Drawer.Backdrop>
          </Drawer>
        </div>

        <Typography.Heading level={1}>
          {greeting}, {user?.firstName ?? "Estudiante"}
        </Typography.Heading>
      </div>

      <div className="app-header__actions">
        <ThemeSwitcher />
        <NotificationsPopover />
        <Button
          variant="primary"
          className="header-create-button"
          aria-label="Nueva tarea"
          onPress={() => navigate("/calendar?new=task")}
        >
          <Plus width={18} height={18} />
          <span>Nueva tarea</span>
        </Button>
      </div>
    </header>
  );
}
