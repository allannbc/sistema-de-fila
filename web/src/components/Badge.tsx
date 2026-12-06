import type { TipoSenha } from "../types";

export function TipoBadge({ tipo }: { tipo: TipoSenha }) {
  return tipo === "P" ? (
    <span className="badge badge--preferencial">Preferencial</span>
  ) : (
    <span className="badge badge--normal">Normal</span>
  );
}

export function SituacaoBadge({ atendida }: { atendida: boolean }) {
  return atendida ? (
    <span className="badge badge--atendida">Atendida</span>
  ) : (
    <span className="badge badge--aguardando">Aguardando</span>
  );
}
