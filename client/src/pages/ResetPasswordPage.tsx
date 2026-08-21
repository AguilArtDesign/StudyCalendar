import { useState } from "react";
import type { FormEvent } from "react";
import { Alert, Button, Description, Form, Input, Label, TextField, Typography } from "@heroui/react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { resetPassword } from "../services/auth.service";
import { requestErrorMessage } from "../utils/request-error";

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [isPending, setIsPending] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [error, setError] = useState<string | null>(token ? null : "El enlace de recuperación está incompleto");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    setIsPending(true);
    try {
      await resetPassword({ token, password, confirmPassword });
      setIsComplete(true);
    } catch (requestError: unknown) {
      setError(requestErrorMessage(requestError, "No pudimos actualizar la contraseña"));
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="auth-form-wrapper">
      <div className="auth-form-heading">
        <Typography.Heading level={2}>Crea una nueva contraseña</Typography.Heading>
        <Typography.Paragraph color="muted" size="sm">Elige una contraseña diferente y segura.</Typography.Paragraph>
      </div>

      {isComplete ? (
        <Alert status="success"><Alert.Indicator /><Alert.Content><Alert.Title>Contraseña actualizada</Alert.Title><Alert.Description>Ya puedes iniciar sesión con tu nueva contraseña.</Alert.Description></Alert.Content></Alert>
      ) : null}
      {error ? <Alert status="danger"><Alert.Indicator /><Alert.Content><Alert.Description>{error}</Alert.Description></Alert.Content></Alert> : null}

      {!isComplete && token ? (
        <Form className="auth-form" onSubmit={handleSubmit}>
          <TextField fullWidth isRequired name="password" type="password">
            <Label>Nueva contraseña</Label>
            <Input autoComplete="new-password" minLength={8} maxLength={64} />
            <Description>8 caracteres, con mayúscula, minúscula y número.</Description>
          </TextField>
          <TextField fullWidth isRequired name="confirmPassword" type="password">
            <Label>Confirma la contraseña</Label>
            <Input autoComplete="new-password" minLength={8} maxLength={64} />
          </TextField>
          <Button fullWidth type="submit" variant="primary" isPending={isPending}>{isPending ? "Actualizando…" : "Actualizar contraseña"}</Button>
        </Form>
      ) : null}

      <div className="auth-form-switch">
        <Button size="sm" variant="ghost" onPress={() => navigate("/login")}>Ir al inicio de sesión</Button>
      </div>
    </div>
  );
}
