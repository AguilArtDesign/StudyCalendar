import { Moon, Sun } from "@gravity-ui/icons";
import { Button, Tooltip, useTheme } from "@heroui/react";

export function ThemeSwitcher() {
  const { resolvedTheme, setTheme } = useTheme("system");
  const isDark = resolvedTheme === "dark";
  const label = isDark ? "Usar tema claro" : "Usar tema oscuro";

  return (
    <Tooltip>
      <Tooltip.Trigger>
        <Button
          aria-label={label}
          isIconOnly
          variant="ghost"
          className="app-header__icon-button"
          onPress={() => setTheme(isDark ? "light" : "dark")}
        >
          {isDark ? <Sun width={19} height={19} /> : <Moon width={19} height={19} />}
        </Button>
      </Tooltip.Trigger>
      <Tooltip.Content placement="bottom" showArrow>
        {label}
      </Tooltip.Content>
    </Tooltip>
  );
}
