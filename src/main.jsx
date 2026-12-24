import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./premium.css";
// import "./theme.css"; // DISABLED

const saved = localStorage.getItem("theme") || "dark";
document.documentElement.setAttribute("data-theme", saved);
document.body.setAttribute("data-theme", saved);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
