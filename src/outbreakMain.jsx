import React from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import OutbreakPage from "./Outbreak.jsx";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <OutbreakPage />
  </React.StrictMode>,
);
