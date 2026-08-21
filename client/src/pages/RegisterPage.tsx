import { useState } from "react";
import type { FormEvent } from "react";
import { Alert, Button, Description, Form, Input, Label, TextField, Typography } from "@heroui/react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { requestErrorMessage } from "../utils/request-error";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      await register({
        firstName: String(formData.get("firstName") ?? ""),
        lastName: String(formData.get("lastName") ?? ""),
        email: String(formData.get("email") ?? ""),
        password,
        confirmPassword,
      });
      navigate("/", { replace: true });
    } catch (requestError: unknown) {
      setError(requestErrorMessage(requestError, "No pudimos crear tu cuenta"));
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="auth-form-wrapper">
      <div className="auth-form-heading">
        <Typography.Heading level={2}>Crea tu cuenta</Typography.Heading>
        <Typography.Paragraph color="muted" size="sm">
          Empieza a construir un semestre más organizado.
        </Typography.Paragraph>
      </div>

      {error ? (
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content><Alert.Description>{error}</Alert.Description></Alert.Content>
        </Alert>
      ) : null}

      <Form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-form__row">
          <TextField fullWidth isRequired name="firstName">
            <Label>Nombres</Label>
            <Input autoComplete="given-name" minLength={2} maxLength={100} placeholder="Tus nombres" />
          </TextField>
          <TextField fullWidth isRequired name="lastName">
            <Label>Apellidos</Label>
            <Input autoComplete="family-name" minLength={2} maxLength={100} placeholder="Tus apellidos" />
          </TextField>
        </div>
        <TextField fullWidth isRequired name="email" type="email">
          <Label>Correo electrónico</Label>
          <Input autoComplete="email" maxLength={191} placeholder="nombre@universidad.edu" />
        </TextField>
        <TextField fullWidth isRequired name="password" type="password">
          <Label>Contraseña</Label>
          <Input autoComplete="new-password" minLength={8} maxLength={64} placeholder="Crea una contraseña segura" />
          <Description>8 caracteres, con mayúscula, minúscula y número.</Description>
        </TextField>
        <TextField fullWidth isRequired name="confirmPassword" type="password">
          <Label>Confirma tu contraseña</Label>
          <Input autoComplete="new-password" minLength={8} maxLength={64} placeholder="Repite tu contraseña" />
        </TextField>
        <Button fullWidth type="submit" variant="primary" isPending={isPending}>
          {isPending ? "Creando cuenta…" : "Crear cuenta"}
        </Button>
      </Form>

      <div className="auth-form-switch">
        <Typography color="muted" type="body-sm">¿Ya tienes una cuenta?</Typography>
        <Button size="sm" variant="ghost" onPress={() => navigate("/login")}>Iniciar sesión</Button>
      </div>
    </div>
  );
}
