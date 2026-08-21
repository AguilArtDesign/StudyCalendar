import { Spinner, Typography } from "@heroui/react";
import { Brand } from "./Brand";

export function AuthLoadingScreen() {
  return (
    <main className="session-loading" aria-live="polite">
      <Brand />
      <Spinner size="lg" />
      <Typography color="muted" type="body-sm">
        Verificando tu sesión…
      </Typography>
    </main>
  );
}
