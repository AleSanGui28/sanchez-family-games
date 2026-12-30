import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router";
import { App } from "./app/App";
import { showValidationNotice } from "./shared/dialogs";
import { initializeLegacyAuth } from "./legacy/app.js";
import "./app/styles/legacy.css";

const container = document.getElementById("root");
if (!container) throw new Error("Application root was not found.");
container.addEventListener("invalid", showValidationNotice, true);

// Consume the legacy Auth fragment before the router reads the URL.
const authReady = initializeLegacyAuth();

createRoot(container).render(
  <StrictMode>
    <HashRouter>
      <App authReady={authReady} />
    </HashRouter>
  </StrictMode>,
);
