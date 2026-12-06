import type { ReactNode } from "react";
import type { ApiError } from "../services/http";
import { Botao } from "./Botao";

/** Estado de carregamento. */
export function Carregando({ texto = "Carregando…" }: { texto?: string }) {
  return (
    <div className="estado" role="status">
      <span className="spinner spinner--grande" aria-hidden="true" />
      <p>{texto}</p>
    </div>
  );
}

/** Estado de erro, com "Tentar novamente" quando faz sentido repetir a chamada. */
export function MensagemErro({ erro, onTentarNovamente }: { erro: ApiError; onTentarNovamente?: () => void }) {
  return (
    <div className="estado estado--erro" role="alert">
      <p className="estado__titulo">
        {erro.status === 0 ? "Sem conexão com o servidor" : erro.status === 404 ? "Não encontrado" : "Algo deu errado"}
      </p>
      <p>{erro.message}</p>
      {/* repetir a chamada só adianta se o problema pode passar (não em 404) */}
      {onTentarNovamente && erro.status !== 404 && <Botao onClick={onTentarNovamente}>Tentar novamente</Botao>}
    </div>
  );
}

/** Estado vazio (consulta sem resultados). */
export function EstadoVazio({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className="estado">
      <p className="estado__titulo">{titulo}</p>
      {children}
    </div>
  );
}
