import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { GlobalContextProviders } from "./components/_globalContextProviders";
import HomePage from "./pages/_index";
import CalendarioPage from "./pages/calendario";
import CategoriasPage from "./pages/categorias";
import ObjetivosPage from "./pages/objetivos";
import ConfiguracoesPage from "./pages/configuracoes";
import AjudaPage from "./pages/ajuda";
import SobrePage from "./pages/sobre";
import MissaoPage from "./pages/missao";
import { UpdateNotice } from "./components/UpdateNotice";
import AniversariosPage from "./pages/aniversarios";
import HorasUteisPage from "./pages/horas-uteis";
import TarefaPage from "./pages/tarefa";
import "./base.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <GlobalContextProviders>
        <div className="ct-shell">
        <UpdateNotice />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/calendario" element={<CalendarioPage />} />
          <Route path="/categorias" element={<CategoriasPage />} />
          {/* Hábitos trancados por enquanto (os dados continuam guardados no celular). */}
          <Route path="/habitos/*" element={<Navigate to="/" replace />} />
          <Route path="/objetivos" element={<ObjetivosPage />} />
          <Route path="/configuracoes" element={<ConfiguracoesPage />} />
          <Route path="/tema" element={<Navigate to="/configuracoes" replace />} />
          <Route path="/ajuda" element={<AjudaPage />} />
          <Route path="/sobre" element={<SobrePage />} />
          <Route path="/missao" element={<MissaoPage />} />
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
