import { ArrowRightFromSquare, Bars, ChevronDown, Gear, Xmark } from "@gravity-ui/icons";
import { Avatar, Drawer, Dropdown, Label, Typography } from "@heroui/react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Sidebar } from "./Sidebar";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { NotificationsPopover } from "./NotificationsPopover";

const defaultPage = { eyebrow: "Panel principal", title: "Resumen" };

const pageTitles: Record<string, { eyebrow: string; title: string }> = {
  "/": defaultPage,
  "/calendar": { eyebrow: "Planificación", title: "Calendario" },
  "/subjects": { eyebrow: "Organización", title: "Materias" },
  "/settings": { eyebrow: "Preferencias", title: "Configuración" },
};

export function AppHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutFailed, setLogoutFailed] = useState(false);
  const page = pageTitles[location.pathname] ?? defaultPage;
  const initials = `${user?.firstName.at(0) ?? "E"}${user?.lastName.at(0) ?? "S"}`.toUpperCase();

  const handleLogout = async () => {
    setIsLoggingOut(true);
    setLogoutFailed(false);

    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      setLogoutFailed(true);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="app-header">
      <div className="app-header__leading">
        <div className="mobile-navigation">
          <Drawer>
            <Drawer.Trigger
              aria-label="Abrir navegación"
              className="button button--icon-only button--md button--ghost"
            >
              <Bars width={21} height={21} />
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

        <div>
          <Typography color="muted" type="body-xs" weight="medium">
            {page.eyebrow}
          </Typography>
          <Typography.Heading level={1}>{page.title}</Typography.Heading>
        </div>
      </div>

      <div className="app-header__actions">
        <ThemeSwitcher />
        <NotificationsPopover />

        <Dropdown>
          <Dropdown.Trigger aria-label="Abrir menú de usuario" className="profile-trigger">
            <Avatar size="sm">
              <Avatar.Fallback>{initials}</Avatar.Fallback>
            </Avatar>
            <span className="profile-trigger__copy">
              <Typography weight="medium" type="body-sm">
                {user ? `${user.firstName} ${user.lastName}` : "Estudiante"}
              </Typography>
              <Typography color="muted" type="body-xs">
                {user?.email ?? "Cuenta personal"}
              </Typography>
            </span>
            <ChevronDown width={15} height={15} aria-hidden="true" />
          </Dropdown.Trigger>
          <Dropdown.Popover placement="bottom end">
            <Dropdown.Menu
              aria-label="Acciones de usuario"
              onAction={(key) => {
                if (key === "settings") navigate("/settings");
                if (key === "logout") void handleLogout();
              }}
            >
              <Dropdown.Item id="settings" textValue="Configuración">
                <Gear width={17} height={17} />
                <Label>Configuración</Label>
              </Dropdown.Item>
              <Dropdown.Item id="logout" textValue="Cerrar sesión" isDisabled={isLoggingOut}>
                <ArrowRightFromSquare width={17} height={17} />
                <Label>{logoutFailed ? "Reintentar cerrar sesión" : "Cerrar sesión"}</Label>
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      </div>
    </header>
  );
}
