import cors from "cors";
import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/error-handler.js";
import { authRoutes } from "./routes/auth.routes.js";
import { dashboardRoutes } from "./routes/dashboard.routes.js";
import { notificationRoutes } from "./routes/notification.routes.js";
import { subjectRoutes } from "./routes/subject.routes.js";
import { taskRoutes } from "./routes/task.routes.js";
import { healthRoutes } from "./routes/health.routes.js";

export const app = express();

app.disable("x-powered-by");
app.set("trust proxy", env.isProduction ? env.trustProxyHops : false);
app.use(helmet({
  crossOriginResourcePolicy: { policy: "same-site" },
}));
app.use(
  cors({
    origin: env.frontendUrl,
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.use("/api", (_request, response, next) => {
  response.setHeader("Cache-Control", "no-store");
  next();
});

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/tasks", taskRoutes);

app.use((_request, response) => {
  response.status(404).json({
    success: false,
    message: "Ruta no encontrada",
  });
});

app.use(errorHandler);
