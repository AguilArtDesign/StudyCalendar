import { Skeleton, Spinner, Typography } from "@heroui/react";

export function AuthRouteLoading() {
  return (
    <div className="auth-route-loading" role="status">
      <Spinner size="lg" />
      <Typography color="muted" type="body-sm">Preparando esta pantalla…</Typography>
    </div>
  );
}

export function PageLoadingSkeleton() {
  return (
    <div className="page-loading-skeleton" role="status" aria-label="Cargando página">
      <Skeleton className="page-loading-skeleton__hero" />
      <div className="page-loading-skeleton__cards">
        {[0, 1, 2, 3].map((item) => <Skeleton key={item} />)}
      </div>
      <Skeleton className="page-loading-skeleton__content" />
    </div>
  );
}
