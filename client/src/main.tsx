import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toast } from "@heroui/react";
import { App } from "./App";
import { AuthProvider } from "./context/AuthContext";
import "./styles/global.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("No se encontró el elemento raíz de la aplicación");
}

createRoot(rootElement).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
        <Toast.Provider placement="bottom end" maxVisibleToasts={3} width="min(26rem, calc(100vw - 1.5rem))" />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
