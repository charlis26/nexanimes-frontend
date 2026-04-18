// Importa o React
import React from "react";

// Importa o ReactDOM
import ReactDOM from "react-dom/client";

// Importa o BrowserRouter
import { BrowserRouter } from "react-router-dom";

// Importa o App
import App from "./App.jsx";

// Importa os estilos globais
import "./styles/global.css";

// Cria a raiz da aplicação
ReactDOM.createRoot(document.getElementById("root")).render(
  // Modo estrito do React
  <React.StrictMode>
    {/* Envolve a aplicação com o sistema de rotas */}
    <BrowserRouter>
      {/* Renderiza o App */}
      <App />
    </BrowserRouter>
  </React.StrictMode>
);