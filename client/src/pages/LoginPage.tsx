import { useState } from "react";
import type { FormEvent } from "react";
import { Alert, Button, Form, Input, Label, TextField, Typography } from "@heroui/react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { requestErrorMessage } from "../utils/request-error";
import { getSafeReturnPath } from "../utils/navigation";

export function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsPending(true);

    const formData = new FormData(event.currentTarget);

    try {
      await login({
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
      });
      navigate(getSafeReturnPath(location.state), { replace: true });
    } catch (requestError: unknown) {
      setError(requestErrorMessage(requestError, "No pudimos iniciar la sesión"));
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="auth-form-wrapper">
      <div className="auth-form-heading">
        <Typography.Heading level={2}>Bienvenido de nuevo</Typography.Heading>
        <Typography.Paragraph color="muted" size="sm">
          Ingresa para continuar organizando tu semestre.
        </Typography.Paragraph>
      </div>

      {error ? (
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content><Alert.Description>{error}</Alert.Description></Alert.Content>
        </Alert>
      ) : null}

      <Form className="auth-form" onSubmit={handleSubmit}>
        <TextField fullWidth isRequired name="email" type="email">
          <Label>Correo electrónico</Label>
          <Input autoComplete="email" placeholder="nombre@universidad.edu" />
        </TextField>
        <TextField fullWidth isRequired name="password" type="password">
          <Label>Contraseña</Label>
          <Input autoComplete="current-password" placeholder="Ingresa tu contraseña" />
        </TextField>
        <Button className="auth-inline-link" size="sm" variant="ghost" onPress={() => navigate("/forgot-password")}>
          ¿Olvidaste tu contraseña?
        </Button>
        <Button fullWidth type="submit" variant="primary" isPending={isPending}>
          {isPending ? "Ingresando…" : "Iniciar sesión"}
        </Button>
      </Form>

      <div className="auth-form-switch">
        <Typography color="muted" type="body-sm">¿Aún no tienes una cuenta?</Typography>
        <Button size="sm" variant="ghost" onPress={() => navigate("/register")}>Crear cuenta</Button>
      </div>
    </div>
  );
}
