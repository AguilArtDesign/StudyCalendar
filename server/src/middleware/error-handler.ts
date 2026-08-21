import type { ErrorRequestHandler } from "express";
import { env } from "../config/env.js";
import { AppError } from "../utils/app-error.js";

function isPrismaUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

export const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      success: false,
      message: error.message,
      ...(error.details === undefined ? {} : { details: error.details }),
    });
    return;
  }

  if (isPrismaUniqueConstraintError(error)) {
    response.status(409).json({
      success: false,
      message: "Ya existe un registro con esos datos",
    });
    return;
  }

  if (!env.isProduction) {
    process.stderr.write(`${error instanceof Error ? error.stack : "Error desconocido"}\n`);
  } else {
    process.stderr.write("Error interno no controlado\n");
  }

  response.status(500).json({
    success: false,
    message: "Internal server error",
  });
};
