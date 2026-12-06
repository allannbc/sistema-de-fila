import type { ReactNode } from "react";

export type TipoFeedback = "carregando" | "sucesso" | "erro";
export interface MensagemFeedback {
  tipo: TipoFeedback;
  texto: string;
}

interface FeedbackProps {
  mensagem: MensagemFeedback | null;
  /** Ação opcional dentro da mensagem (ex.: "Tentar novamente"). */
  acao?: ReactNode;
}

// Faixa de estado reutilizada por quiosque, painel e relatórios (carregando / sucesso / erro).
export function Feedback({ mensagem, acao }: FeedbackProps) {
  if (!mensagem) return null;
  return (
    <p className={`feedback feedback--${mensagem.tipo === "carregando" ? "loading" : mensagem.tipo === "sucesso" ? "success" : "error"}`} role="status" aria-live="polite">
      {mensagem.tipo === "carregando" && <span className="spinner" aria-hidden="true" />}
      <span>{mensagem.texto}</span>
      {acao}
    </p>
  );
}
