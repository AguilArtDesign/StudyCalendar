import { Camera, CircleCheck, Envelope, Moon, TrashBin } from "@gravity-ui/icons";
import { Avatar, Button, Card, Chip, toast, Typography } from "@heroui/react";
import { useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useUserAvatar } from "../hooks/useUserAvatar";
import { resendVerification } from "../services/auth.service";
import { requestErrorMessage } from "../utils/request-error";

export function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const [isPending, setIsPending] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const { avatarUrl, updateAvatar } = useUserAvatar(user?.id);
  const initials = `${user?.firstName.at(0) ?? "E"}${user?.lastName.at(0) ?? "S"}`.toUpperCase();

  const handleAvatarChange = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.danger("Archivo no compatible", { description: "Selecciona una imagen JPG, PNG o WebP." });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.warning("La imagen es muy pesada", { description: "Elige una foto menor a 5 MB." });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement("canvas");
        const size = 320;
        const sourceSize = Math.min(image.naturalWidth, image.naturalHeight);
        canvas.width = size;
        canvas.height = size;
        canvas.getContext("2d")?.drawImage(
          image,
          (image.naturalWidth - sourceSize) / 2,
          (image.naturalHeight - sourceSize) / 2,
          sourceSize,
          sourceSize,
          0,
          0,
          size,
          size,
        );

        try {
          updateAvatar(canvas.toDataURL("image/webp", 0.86));
          toast.success("Foto actualizada", { description: "Tu nuevo avatar ya aparece en la barra lateral." });
        } catch {
          toast.danger("No pudimos guardar la foto", { description: "Intenta con una imagen más pequeña." });
        }
      };
      image.onerror = () => toast.danger("No pudimos leer la imagen", { description: "Selecciona otro archivo." });
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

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
      <Card className="settings-profile-card">
        <Card.Header className="settings-card__header">
          <span className="settings-card__icon" aria-hidden="true"><Camera width={22} height={22} /></span>
          <div>
            <Typography.Heading level={2}>Perfil y avatar</Typography.Heading>
            <Typography color="muted" type="body-sm">Personaliza la imagen que identifica tu cuenta.</Typography>
          </div>
        </Card.Header>
        <Card.Content className="settings-profile-card__content">
          <Avatar className="settings-profile-card__avatar" size="lg" color="accent">
            {avatarUrl ? <Avatar.Image src={avatarUrl} alt={`Foto de ${user?.firstName ?? "usuario"}`} /> : null}
            <Avatar.Fallback>{initials}</Avatar.Fallback>
          </Avatar>
          <div className="settings-profile-card__identity">
            <Typography weight="semibold">{user ? `${user.firstName} ${user.lastName}` : "Estudiante"}</Typography>
            <Typography color="muted" type="body-sm">{user?.email}</Typography>
            <Typography color="muted" type="body-xs">JPG, PNG o WebP · máximo 5 MB</Typography>
          </div>
          <div className="settings-profile-card__actions">
            <input
              ref={avatarInputRef}
              className="visually-hidden"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                handleAvatarChange(event.currentTarget.files?.[0]);
                event.currentTarget.value = "";
              }}
            />
            <Button variant="secondary" onPress={() => avatarInputRef.current?.click()}>
              <Camera width={17} height={17} /> {avatarUrl ? "Cambiar foto" : "Agregar foto"}
            </Button>
            {avatarUrl ? (
              <Button className="settings-profile-card__remove" variant="ghost" onPress={() => updateAvatar(null)}>
                <TrashBin width={17} height={17} /> Quitar
              </Button>
            ) : null}
          </div>
        </Card.Content>
      </Card>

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
        <Card.Header className="settings-card__header">
          <span className="settings-card__icon" aria-hidden="true"><Moon width={22} height={22} /></span>
          <div>
            <Typography.Heading level={2}>Apariencia</Typography.Heading>
            <Typography color="muted" type="body-sm">Adapta la interfaz a tu entorno.</Typography>
          </div>
        </Card.Header>
        <Card.Content className="settings-card__content">
          <Typography color="muted" type="body-sm">El selector del encabezado permite cambiar entre tema claro y oscuro.</Typography>
          <Chip color="success" variant="soft">Tema claro y oscuro disponible</Chip>
        </Card.Content>
      </Card>
    </div>
  );
}
