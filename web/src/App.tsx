import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { LayoutPublico } from "./components/LayoutPublico";
import { ToastProvider } from "./context/ToastContext";
import { DetalheSenhaPage } from "./pages/DetalheSenhaPage";
import { EditarSenhaPage } from "./pages/EditarSenhaPage";
import { ListaSenhasPage } from "./pages/ListaSenhasPage";
import { NaoEncontradaPage } from "./pages/NaoEncontradaPage";
import { NovaSenhaPage } from "./pages/NovaSenhaPage";
import { PainelAtendentePage } from "./pages/PainelAtendentePage";
import { QuiosquePage } from "./pages/QuiosquePage";
import { RelatoriosPage } from "./pages/RelatoriosPage";
import { TvPage } from "./pages/TvPage";

// Raiz da árvore de componentes: provedores globais (avisos) + rotas.
export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          {/* telas públicas: sem menu */}
          <Route element={<LayoutPublico tela="quiosque" />}>
            <Route path="quiosque" element={<QuiosquePage />} />
          </Route>
          <Route element={<LayoutPublico tela="tv" />}>
            <Route path="tv" element={<TvPage />} />
          </Route>

          {/* telas do atendente/gestor */}
          <Route element={<Layout />}>
            <Route index element={<Navigate to="/painel" replace />} />
            <Route path="painel" element={<PainelAtendentePage />} />
            <Route path="relatorios" element={<RelatoriosPage />} />
            <Route path="senhas" element={<ListaSenhasPage />} />
            <Route path="senhas/nova" element={<NovaSenhaPage />} />
            <Route path="senhas/:id" element={<DetalheSenhaPage />} />
            <Route path="senhas/:id/editar" element={<EditarSenhaPage />} />
            <Route path="*" element={<NaoEncontradaPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
