import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import MagneticGridApp from "./MagneticGridApp";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MagneticGridApp />
  </StrictMode>,
);
