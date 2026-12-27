import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { switchToNewVersion } from "./update";
import "./styles.css";

switchToNewVersion();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
