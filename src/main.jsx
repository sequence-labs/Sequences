import React, { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const page = document.body.dataset.page || "home";
const Company = lazy(() =>
  import("./Company.jsx").then((module) => ({
    default: page === "product" ? module.ProductPage : module.CompanyHome,
  })),
);
const App = lazy(() => import("./App.jsx"));
const isCompany = page === "home" || page === "product";
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Suspense
      fallback={
        <div role="status" style={{ padding: 32 }}>
          Loading Eclipse Studios…
        </div>
      }
    >
      {isCompany ? (
        <Company productId={document.body.dataset.product} />
      ) : (
        <App page={page} docId={document.body.dataset.docId} />
      )}
    </Suspense>
  </React.StrictMode>,
);
