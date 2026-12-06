import type { Senha } from "../types";
import { formatarDataHora, formatarDuracao } from "../utils/formatar";
import { SituacaoBadge, TipoBadge } from "./Badge";

export function DetalhesSenha({ senha }: { senha: Senha }) {
  return (
    <>
      <p className="senha-grande" aria-label={`Senha ${senha.codigo}`}>
        {senha.codigo}
      </p>
      <dl className="detalhes">
        <div>
          <dt>Nome</dt>
          <dd>{senha.nome}</dd>
        </div>
        <div>
          <dt>Tipo</dt>
          <dd>
            <TipoBadge tipo={senha.tipo} />
          </dd>
        </div>
        <div>
          <dt>Situação</dt>
          <dd>
            <SituacaoBadge atendida={senha.atendida} />
          </dd>
        </div>
        <div>
          <dt>Emitida em</dt>
          <dd>{formatarDataHora(senha.criada_em)}</dd>
        </div>
        <div>
          <dt>Atendida em</dt>
          <dd>{formatarDataHora(senha.atendida_em)}</dd>
        </div>
        <div>
          <dt>Tempo de espera</dt>
          <dd>{formatarDuracao(senha.espera_ms)}</dd>
        </div>
      </dl>
    </>
  );
}
