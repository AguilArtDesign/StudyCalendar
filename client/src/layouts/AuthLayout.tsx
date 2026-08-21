import { Calendar, CircleCheck, ShieldCheck } from "@gravity-ui/icons";
import { Card, Chip, Typography } from "@heroui/react";
import { Outlet } from "react-router-dom";
import { Brand } from "../components/Brand";
import { ThemeSwitcher } from "../components/ThemeSwitcher";

const benefits = [
  { icon: Calendar, text: "Tus entregas y parciales en un solo calendario" },
  { icon: CircleCheck, text: "Seguimiento claro de cada tarea académica" },
  { icon: ShieldCheck, text: "Tu información permanece asociada a tu cuenta" },
];

export function AuthLayout() {
  return (
    <main className="auth-shell">
      <header className="auth-shell__header">
        <Brand />
        <ThemeSwitcher />
      </header>

      <section className="auth-showcase" aria-labelledby="auth-showcase-title">
        <Chip color="accent" variant="soft">Organización universitaria</Chip>
        <Typography.Heading id="auth-showcase-title" level={1}>
          Más claridad para estudiar. Menos cosas por recordar.
        </Typography.Heading>
        <Typography.Paragraph color="muted">
          Construye una vista confiable de tu semestre y enfócate en completar lo siguiente.
        </Typography.Paragraph>
        <ul className="auth-benefits">
          {benefits.map(({ icon: Icon, text }) => (
            <li key={text}>
              <span aria-hidden="true"><Icon width={19} height={19} /></span>
              <Typography type="body-sm">{text}</Typography>
            </li>
          ))}
        </ul>
      </section>

      <Card className="auth-card">
        <Card.Content>
          <Outlet />
        </Card.Content>
      </Card>
    </main>
  );
}
