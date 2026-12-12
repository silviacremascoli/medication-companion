import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Importing the React entry of core-ui also loads the library's global styles.
import "@silviacremascoli/core-ui/react";
import App from "./App";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
