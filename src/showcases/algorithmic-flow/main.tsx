import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import AlgorithmicFlowApp from "./AlgorithmicFlowApp";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <AlgorithmicFlowApp />
    </MotionConfig>
  </StrictMode>,
);
