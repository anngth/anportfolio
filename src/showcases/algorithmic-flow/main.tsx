import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import AlgorithmicFlowApp from "./AlgorithmicFlowApp";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AlgorithmicFlowApp />
  </StrictMode>,
);
