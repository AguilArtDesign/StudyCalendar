import type { ComponentType, SVGProps } from "react";
import { ArrowRightFromSquare, BookOpen, Calendar, Gear, House } from "@gravity-ui/icons";
import { Avatar, Button, Tooltip, Typography } from "@heroui/react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useUserAvatar } from "../hooks/useUserAvatar";

interface SidebarProps {
  closeOnNavigate?: boolean;
}

interface NavigationItem {
  label: string;
  path: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const navigationItems: NavigationItem[] = [
  { label: "Dashboard", path: "/", icon: House },
  { label: "Calendario", path: "/calendar", icon: Calendar },
  { label: "Materias", path: "/subjects", icon: BookOpen },
];

export function Sidebar({ closeOnNavigate = false }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutFailed, setLogoutFailed] = useState(false);
  const closeSlot = closeOnNavigate ? { slot: "close" as const } : {};
  const initials = `${user?.firstName.at(0) ?? "E"}${user?.lastName.at(0) ?? "S"}`.toUpperCase();
  const { avatarUrl } = useUserAvatar(user?.id);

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
    <div className="sidebar__content">
      <div className="sidebar__profile">
        <Avatar className="sidebar__avatar" size="md" color="accent">
          {avatarUrl ? <Avatar.Image src={avatarUrl} alt={`Foto de ${user?.firstName ?? "usuario"}`} /> : null}
          <Avatar.Fallback>{initials}</Avatar.Fallback>
        </Avatar>
        <span className="sidebar__profile-copy">
          <Typography weight="semibold" type="body-sm">
            {user ? `${user.firstName} ${user.lastName}` : "Estudiante"}
          </Typography>
          <Tooltip>
            <Tooltip.Trigger>
              <Button className="sidebar__profile-email-trigger" size="sm" variant="ghost">
                <Typography className="sidebar__profile-email" color="muted" type="body-xs">
                  {user?.email ?? "Cuenta personal"}
                </Typography>
              </Button>
            </Tooltip.Trigger>
            <Tooltip.Content placement="bottom start" showArrow>
              {user?.email ?? "Cuenta personal"}
            </Tooltip.Content>
          </Tooltip>
        </span>
      </div>

      <nav className="sidebar__navigation" aria-label="Navegación principal">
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
        <Button
          fullWidth
          {...closeSlot}
          className="sidebar__nav-button"
          variant="ghost"
          isPending={isLoggingOut}
          onPress={() => void handleLogout()}
        >
          <ArrowRightFromSquare width={19} height={19} aria-hidden="true" />
          <span>{logoutFailed ? "Reintentar cerrar sesión" : "Cerrar sesión"}</span>
        </Button>
      </div>
    </div>
  );
}
