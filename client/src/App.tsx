import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./layouts/AppLayout";
import { AuthLayout } from "./layouts/AuthLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { PublicOnlyRoute } from "./components/PublicOnlyRoute";
import { AuthRouteLoading, PageLoadingSkeleton } from "./components/PageLoadingSkeleton";

const CalendarPage = lazy(() =>
  import("./pages/CalendarPage").then((module) => ({ default: module.CalendarPage })),
);
const DashboardPage = lazy(() =>
  import("./pages/DashboardPage").then((module) => ({ default: module.DashboardPage })),
);
const LoginPage = lazy(() =>
  import("./pages/LoginPage").then((module) => ({ default: module.LoginPage })),
);
const RegisterPage = lazy(() =>
  import("./pages/RegisterPage").then((module) => ({ default: module.RegisterPage })),
);
const ForgotPasswordPage = lazy(() =>
  import("./pages/ForgotPasswordPage").then((module) => ({ default: module.ForgotPasswordPage })),
);
const ResetPasswordPage = lazy(() =>
  import("./pages/ResetPasswordPage").then((module) => ({ default: module.ResetPasswordPage })),
);
const VerifyEmailPage = lazy(() =>
  import("./pages/VerifyEmailPage").then((module) => ({ default: module.VerifyEmailPage })),
);
const SettingsPage = lazy(() =>
  import("./pages/SettingsPage").then((module) => ({ default: module.SettingsPage })),
);
const SubjectsPage = lazy(() =>
  import("./pages/SubjectsPage").then((module) => ({ default: module.SubjectsPage })),
);

export function App() {
  return (
    <Routes>
        <Route element={<AuthLayout />}>
          <Route element={<PublicOnlyRoute />}>
            <Route path="login" element={<Suspense fallback={<AuthRouteLoading />}><LoginPage /></Suspense>} />
            <Route path="register" element={<Suspense fallback={<AuthRouteLoading />}><RegisterPage /></Suspense>} />
            <Route path="forgot-password" element={<Suspense fallback={<AuthRouteLoading />}><ForgotPasswordPage /></Suspense>} />
            <Route path="reset-password" element={<Suspense fallback={<AuthRouteLoading />}><ResetPasswordPage /></Suspense>} />
          </Route>
          <Route path="verify-email" element={<Suspense fallback={<AuthRouteLoading />}><VerifyEmailPage /></Suspense>} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<Suspense fallback={<PageLoadingSkeleton />}><DashboardPage /></Suspense>} />
            <Route path="calendar" element={<Suspense fallback={<PageLoadingSkeleton />}><CalendarPage /></Suspense>} />
            <Route path="subjects" element={<Suspense fallback={<PageLoadingSkeleton />}><SubjectsPage /></Suspense>} />
            <Route path="settings" element={<Suspense fallback={<PageLoadingSkeleton />}><SettingsPage /></Suspense>} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate replace to="/" />} />
    </Routes>
  );
}
