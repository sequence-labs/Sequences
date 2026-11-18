import React from "react";
import { createRoot } from "react-dom/client";
import "./console.css";
import OutbreakConsole from "./OutbreakConsole.jsx";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <OutbreakConsole />
  </React.StrictMode>,
);
