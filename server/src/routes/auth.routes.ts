import { Router } from "express";
import {
  forgotPassword,
  login,
  logout,
  me,
  register,
  resendVerification,
  resetUserPassword,
  verifyEmail,
} from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { emailActionRateLimit, loginRateLimit, registerRateLimit } from "../middleware/auth-rate-limit.js";
import { validateBody } from "../middleware/validate.js";
import {
  emailRequestSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  tokenSchema,
} from "../validators/auth.validators.js";

export const authRoutes = Router();

authRoutes.post("/register", registerRateLimit, validateBody(registerSchema), register);
authRoutes.post("/login", loginRateLimit, validateBody(loginSchema), login);
authRoutes.post("/logout", logout);
authRoutes.get("/me", authenticate, me);
authRoutes.post("/verify-email", emailActionRateLimit, validateBody(tokenSchema), verifyEmail);
authRoutes.post("/resend-verification", emailActionRateLimit, authenticate, resendVerification);
authRoutes.post("/forgot-password", emailActionRateLimit, validateBody(emailRequestSchema), forgotPassword);
authRoutes.post("/reset-password", emailActionRateLimit, validateBody(resetPasswordSchema), resetUserPassword);
