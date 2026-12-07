import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { GlobalContextProviders } from "./components/_globalContextProviders";
import HomePage from "./pages/_index";
import CalendarioPage from "./pages/calendario";
import CategoriasPage from "./pages/categorias";
import HabitosPage from "./pages/habitos";
import SkincarePage from "./pages/habitos.skincare";
import ObjetivosPage from "./pages/objetivos";
import TemaPage from "./pages/tema";
import AniversariosPage from "./pages/aniversarios";
import HorasUteisPage from "./pages/horas-uteis";
import TarefaPage from "./pages/tarefa";
import "./base.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <GlobalContextProviders>
        <div className="ct-shell">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/calendario" element={<CalendarioPage />} />
          <Route path="/categorias" element={<CategoriasPage />} />
          <Route path="/habitos" element={<HabitosPage />} />
          <Route path="/habitos/skincare" element={<SkincarePage />} />
          <Route path="/objetivos" element={<ObjetivosPage />} />
          <Route path="/tema" element={<TemaPage />} />
          <Route path="/aniversarios" element={<AniversariosPage />} />
          <Route path="/horas-uteis" element={<HorasUteisPage />} />
          <Route path="/tarefa" element={<TarefaPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </div>
      </GlobalContextProviders>
    </BrowserRouter>
  </StrictMode>
);
