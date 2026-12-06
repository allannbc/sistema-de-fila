import { Link } from "react-router-dom";
import type { Senha } from "../types";
import { formatarDataHora, formatarDuracao } from "../utils/formatar";
import { Botao } from "./Botao";
import { SituacaoBadge, TipoBadge } from "./Badge";

interface Props {
  senhas: Senha[];
  /** Comunicação filho → pai: a página decide o que fazer ao pedir exclusão. */
  onExcluir: (senha: Senha) => void;
}

export function TabelaSenhas({ senhas, onExcluir }: Props) {
  return (
    <div className="table-wrap">
      <table className="tabela">
        <caption className="visually-hidden">Senhas emitidas</caption>
        <thead>
          <tr>
            <th scope="col">Senha</th>
            <th scope="col">Nome</th>
            <th scope="col">Tipo</th>
            <th scope="col">Situação</th>
            <th scope="col">Emitida em</th>
            <th scope="col">Espera</th>
            <th scope="col">
              <span className="visually-hidden">Ações</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {senhas.map((s) => (
            <tr key={s.id}>
              <th scope="row" className="codigo">
                {s.codigo}
              </th>
              <td>{s.nome}</td>
              <td>
                <TipoBadge tipo={s.tipo} />
              </td>
              <td>
                <SituacaoBadge atendida={s.atendida} />
              </td>
              <td>{formatarDataHora(s.criada_em)}</td>
              <td>{formatarDuracao(s.espera_ms)}</td>
              <td>
                <div className="acoes-linha">
                  <Link className="btn btn--secondary btn--sm" to={`/senhas/${s.id}`} aria-label={`Ver senha ${s.codigo}`}>
                    Ver
                  </Link>
                  {s.atendida ? (
                    <span className="btn btn--secondary btn--sm btn--inativo" title="Senha já atendida não pode ser editada">
                      Editar
                    </span>
                  ) : (
                    <Link
                      className="btn btn--secondary btn--sm"
                      to={`/senhas/${s.id}/editar`}
                      aria-label={`Editar senha ${s.codigo}`}
                    >
                      Editar
                    </Link>
                  )}
                  <Botao pequeno variante="perigo" onClick={() => onExcluir(s)} aria-label={`Excluir senha ${s.codigo}`}>
                    Excluir
                  </Botao>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
