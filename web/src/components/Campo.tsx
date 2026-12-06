import type { ReactNode } from "react";

interface CampoProps {
  id: string;
  rotulo: string;
  erro?: string | null;
  dica?: string;
  /** O controle (input/select) em si: assim o mesmo Campo serve para qualquer tipo. */
  children: ReactNode;
}

export function Campo({ id, rotulo, erro, dica, children }: CampoProps) {
  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      {children}
      {dica && !erro && (
        <p id={`${id}-dica`} className="campo__dica">
          {dica}
        </p>
      )}
      {erro && (
        <p id={`${id}-erro`} className="campo__erro" role="alert">
          {erro}
        </p>
      )}
    </div>
  );
}
