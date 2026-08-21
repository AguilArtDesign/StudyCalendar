import { useState } from "react";
import type { FormEvent } from "react";
import { Alert, Button, Form, Input, Label, TextField, Typography } from "@heroui/react";
import { useNavigate } from "react-router-dom";
import { forgotPassword } from "../services/auth.service";
import { requestErrorMessage } from "../utils/request-error";

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [isPending, setIsPending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsPending(true);
    const formData = new FormData(event.currentTarget);

    try {
      await forgotPassword(String(formData.get("email") ?? ""));
      setIsSent(true);
    } catch (requestError: unknown) {
      setError(requestErrorMessage(requestError, "No pudimos procesar la solicitud"));
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="auth-form-wrapper">
      <div className="auth-form-heading">
        <Typography.Heading level={2}>Recupera tu contraseña</Typography.Heading>
        <Typography.Paragraph color="muted" size="sm">
          Te enviaremos un enlace seguro si el correo pertenece a una cuenta.
        </Typography.Paragraph>
      </div>

      {isSent ? (
        <Alert status="success">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Revisa tu correo</Alert.Title>
            <Alert.Description>Si existe una cuenta asociada, recibirás un enlace válido durante 30 minutos.</Alert.Description>
          </Alert.Content>
        </Alert>
      ) : null}
      {error ? <Alert status="danger"><Alert.Indicator /><Alert.Content><Alert.Description>{error}</Alert.Description></Alert.Content></Alert> : null}

      {!isSent ? (
        <Form className="auth-form" onSubmit={handleSubmit}>
          <TextField fullWidth isRequired name="email" type="email">
            <Label>Correo electrónico</Label>
            <Input autoComplete="email" maxLength={191} placeholder="nombre@universidad.edu" />
          </TextField>
          <Button fullWidth type="submit" variant="primary" isPending={isPending}>
            {isPending ? "Enviando…" : "Enviar enlace"}
          </Button>
        </Form>
      ) : null}

      <div className="auth-form-switch">
        <Button size="sm" variant="ghost" onPress={() => navigate("/login")}>Volver al inicio de sesión</Button>
      </div>
    </div>
  );
}
