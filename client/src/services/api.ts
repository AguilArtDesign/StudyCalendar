interface ApiErrorBody {
  message?: string;
  details?: unknown;
}

interface ApiSuccess<T> {
  success: true;
  data: T;
}

export const AUTH_UNAUTHORIZED_EVENT = "study-organizer:unauthorized";

export class ApiError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`/api${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  const payload = (await response.json().catch(() => ({}))) as ApiErrorBody | ApiSuccess<T>;

  if (!response.ok) {
    const errorBody = payload as ApiErrorBody;
    if (response.status === 401 && path !== "/auth/login" && path !== "/auth/me") {
      window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
    }
    throw new ApiError(errorBody.message ?? "No fue posible completar la solicitud", response.status, errorBody.details);
  }

  return (payload as ApiSuccess<T>).data;
}
