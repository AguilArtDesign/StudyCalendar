import { CircleCheck, Envelope } from "@gravity-ui/icons";
import { Button, Card, Chip, toast, Typography } from "@heroui/react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { resendVerification } from "../services/auth.service";
import { requestErrorMessage } from "../utils/request-error";

export function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const [isPending, setIsPending] = useState(false);

  const handleResend = async () => {
    setIsPending(true);
    try {
      const result = await resendVerification();
      if (result.alreadyVerified) await refreshUser();
      toast.success(result.alreadyVerified ? "Correo verificado" : "Verificación enviada", {
        description: result.alreadyVerified ? "Tu dirección ya estaba confirmada." : "Revisa tu bandeja de entrada y la carpeta de spam.",
      });
    } catch (requestError: unknown) {
      toast.danger("No pudimos enviar el correo", {
        description: requestErrorMessage(requestError, "Inténtalo nuevamente en unos minutos."),
      });
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="settings-grid">
      <Card>
        <Card.Header className="settings-card__header">
          <span className="settings-card__icon" aria-hidden="true"><Envelope width={22} height={22} /></span>
          <div>
            <Typography.Heading level={2}>Correo electrónico</Typography.Heading>
            <Typography color="muted" type="body-sm">Protege la cuenta y habilita los recordatorios por email.</Typography>
          </div>
        </Card.Header>
        <Card.Content className="settings-card__content">
          <div className="settings-email-row">
            <div>
              <Typography weight="medium">{user?.email}</Typography>
              <Typography color="muted" type="body-xs">Dirección asociada a tu cuenta</Typography>
            </div>
            <Chip color={user?.emailVerified ? "success" : "warning"} variant="soft">
              {user?.emailVerified ? "Verificado" : "Pendiente de verificar"}
            </Chip>
          </div>

          {!user?.emailVerified ? (
            <Button variant="primary" isPending={isPending} onPress={() => void handleResend()}>
              {isPending ? "Enviando…" : "Reenviar verificación"}
            </Button>
          ) : (
            <div className="settings-verified-copy">
              <CircleCheck width={18} height={18} aria-hidden="true" />
              <Typography color="muted" type="body-sm">Recibirás por correo los recordatorios configurados en tus tareas.</Typography>
            </div>
          )}
        </Card.Content>
      </Card>

      <Card>
        <Card.Header><Typography.Heading level={2}>Apariencia</Typography.Heading></Card.Header>
        <Card.Content className="settings-card__content">
          <Typography color="muted" type="body-sm">El selector del encabezado permite cambiar entre tema claro y oscuro.</Typography>
          <Chip color="success" variant="soft">Tema claro y oscuro disponible</Chip>
        </Card.Content>
      </Card>
    </div>
  );
}
