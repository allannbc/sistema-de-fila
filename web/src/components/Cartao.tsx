import type { ReactNode } from "react";

interface CartaoProps {
  titulo?: string;
  /** Slot para botões no cabeçalho do cartão. */
  acoes?: ReactNode;
  children: ReactNode;
}

// Contêiner reutilizado por todas as páginas; o conteúdo chega por `children`.
export function Cartao({ titulo, acoes, children }: CartaoProps) {
  return (
    <section className="card">
      {(titulo || acoes) && (
        <header className="card__cabecalho">
          {titulo && <h2>{titulo}</h2>}
          {acoes && <div className="card__acoes">{acoes}</div>}
        </header>
      )}
      {children}
    </section>
  );
}
