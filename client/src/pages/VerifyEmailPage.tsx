import { useEffect, useRef, useState } from "react";
import { Alert, Button, Spinner, Typography } from "@heroui/react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { verifyEmail } from "../services/auth.service";
import { requestErrorMessage } from "../utils/request-error";

type VerificationState = "loading" | "success" | "error";

export function VerifyEmailPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, refreshUser } = useAuth();
  const token = searchParams.get("token") ?? "";
  const started = useRef(false);
  const [state, setState] = useState<VerificationState>(token ? "loading" : "error");
  const [message, setMessage] = useState(token ? "Verificando tu correo…" : "El enlace de verificación está incompleto");

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;

    void verifyEmail(token)
      .then(async () => {
        if (user) await refreshUser();
        setState("success");
        setMessage("Tu correo quedó verificado correctamente.");
      })
      .catch((requestError: unknown) => {
        setState("error");
        setMessage(requestErrorMessage(requestError, "No pudimos verificar el correo"));
      });
  }, [refreshUser, token, user]);

  return (
    <div className="auth-form-wrapper auth-result">
      {state === "loading" ? <Spinner size="lg" aria-label="Verificando correo" /> : null}
      <Typography.Heading level={2}>{state === "success" ? "Correo verificado" : state === "error" ? "No fue posible verificar" : "Un momento"}</Typography.Heading>
      <Alert status={state === "success" ? "success" : state === "error" ? "danger" : "default"}>
        <Alert.Indicator />
        <Alert.Content><Alert.Description>{message}</Alert.Description></Alert.Content>
      </Alert>
      {state !== "loading" ? (
        <Button variant="primary" onPress={() => navigate(user ? "/settings" : "/login", { replace: true })}>
          {user ? "Volver a configuración" : "Ir al inicio de sesión"}
        </Button>
      ) : null}
    </div>
  );
}
