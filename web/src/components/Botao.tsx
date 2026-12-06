import type { ButtonHTMLAttributes } from "react";

interface BotaoProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: "primario" | "secundario" | "perigo";
  pequeno?: boolean;
  /** Mostra o spinner e bloqueia cliques repetidos enquanto a operação roda. */
  carregando?: boolean;
}

// Componente de apresentação reutilizado em todas as telas: recebe tudo por props.
export function Botao({
  variante = "secundario",
  pequeno = false,
  carregando = false,
  disabled,
  children,
  className = "",
  type = "button",
  ...resto
}: BotaoProps) {
  return (
    <button
      type={type}
      className={`btn btn--${variante}${pequeno ? " btn--sm" : ""} ${className}`.trim()}
      disabled={disabled || carregando}
      aria-busy={carregando}
      {...resto}
    >
      {carregando && <span className="spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}
