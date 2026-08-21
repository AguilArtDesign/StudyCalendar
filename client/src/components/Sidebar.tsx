import type { ComponentType, SVGProps } from "react";
import { BookOpen, Calendar, Gear, House, Plus } from "@gravity-ui/icons";
import { Button, Separator, Typography } from "@heroui/react";
import { useLocation, useNavigate } from "react-router-dom";
import { Brand } from "./Brand";

interface SidebarProps {
  closeOnNavigate?: boolean;
}

interface NavigationItem {
  label: string;
  path: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const navigationItems: NavigationItem[] = [
  { label: "Resumen", path: "/", icon: House },
  { label: "Calendario", path: "/calendar", icon: Calendar },
  { label: "Materias", path: "/subjects", icon: BookOpen },
];

export function Sidebar({ closeOnNavigate = false }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const closeSlot = closeOnNavigate ? { slot: "close" as const } : {};

  return (
    <div className="sidebar__content">
      <div className="sidebar__brand">
        <Brand />
      </div>

      <Button
        fullWidth
        {...closeSlot}
        variant="primary"
        className="sidebar__create-button"
        onPress={() => navigate("/calendar?new=task")}
      >
        <Plus width={19} height={19} />
        Nueva tarea
      </Button>

      <nav className="sidebar__navigation" aria-label="Navegación principal">
        <Typography color="muted" type="body-xs" weight="medium" className="sidebar__section-label">
          Espacio académico
        </Typography>
        {navigationItems.map(({ icon: Icon, label, path }) => {
          const isActive = path === "/" ? location.pathname === path : location.pathname.startsWith(path);

          return (
            <Button
              key={path}
              fullWidth
              {...closeSlot}
              {...(isActive ? { "aria-current": "page" as const } : {})}
              className="sidebar__nav-button"
              variant={isActive ? "secondary" : "ghost"}
              onPress={() => navigate(path)}
            >
              <Icon width={19} height={19} aria-hidden="true" />
              <span>{label}</span>
            </Button>
          );
        })}
      </nav>

      <div className="sidebar__footer">
        <Separator />
        <Button
          fullWidth
          {...closeSlot}
          className="sidebar__nav-button"
          variant={location.pathname === "/settings" ? "secondary" : "ghost"}
          onPress={() => navigate("/settings")}
        >
          <Gear width={19} height={19} aria-hidden="true" />
          <span>Configuración</span>
        </Button>
        <Typography color="muted" type="body-xs" className="sidebar__version">
          Datos protegidos por cuenta
        </Typography>
      </div>
    </div>
  );
}
