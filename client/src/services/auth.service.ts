import type { LoginCredentials, RegisterData, ResetPasswordData, User } from "../types/auth";
import { apiRequest } from "./api";

interface UserResponse {
  user: User;
}

export async function getCurrentUser(): Promise<User> {
  const { user } = await apiRequest<UserResponse>("/auth/me");
  return user;
}

export async function login(credentials: LoginCredentials): Promise<User> {
  const { user } = await apiRequest<UserResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
  return user;
}

export async function register(data: RegisterData): Promise<User> {
  const { user } = await apiRequest<UserResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return user;
}

export async function logout(): Promise<void> {
  await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "include",
  }).then((response) => {
    if (!response.ok) throw new Error("No fue posible cerrar la sesión");
  });
}

export async function verifyEmail(token: string): Promise<User> {
  const { user } = await apiRequest<UserResponse>("/auth/verify-email", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
  return user;
}

export async function resendVerification(): Promise<{ alreadyVerified: boolean }> {
  return apiRequest<{ alreadyVerified: boolean }>("/auth/resend-verification", { method: "POST" });
}

export async function forgotPassword(email: string): Promise<void> {
  await apiRequest<Record<string, never>>("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(data: ResetPasswordData): Promise<void> {
  await apiRequest<Record<string, never>>("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(data),
  });
}
