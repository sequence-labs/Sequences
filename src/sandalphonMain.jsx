import React from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import SandalphonPage from "./Sandalphon.jsx";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <SandalphonPage />
  </React.StrictMode>,
);
