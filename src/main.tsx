import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./app/App";

const container = document.getElementById("app");
if (!container) throw new Error("The app root is missing.");

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
