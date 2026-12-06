import type { FiltrosSenhas as Filtros } from "../types";
import { FILTROS_VAZIOS } from "../types";
import { Botao } from "./Botao";
import { Campo } from "./Campo";

interface Props {
  filtros: Filtros;
  /** Comunicação filho → pai: avisa a página que um filtro mudou. */
  onChange: (novos: Filtros) => void;
}

// Componente "controlado": não guarda estado próprio; exibe `filtros` e devolve mudanças.
export function FiltrosSenhas({ filtros, onChange }: Props) {
  const mudou = filtros.nome !== "" || filtros.tipo !== "" || filtros.situacao !== "";

  return (
    <form className="filtros" role="search" aria-label="Filtrar senhas" onSubmit={(e) => e.preventDefault()}>
      <Campo id="f-nome" rotulo="Nome">
        <input
          id="f-nome"
          type="search"
          placeholder="Buscar por nome"
          value={filtros.nome}
          onChange={(e) => onChange({ ...filtros, nome: e.target.value })}
        />
      </Campo>
      <Campo id="f-tipo" rotulo="Tipo">
        <select
          id="f-tipo"
          value={filtros.tipo}
          onChange={(e) => onChange({ ...filtros, tipo: e.target.value as Filtros["tipo"] })}
        >
          <option value="">Todos</option>
          <option value="A">Normal</option>
          <option value="P">Preferencial</option>
        </select>
      </Campo>
      <Campo id="f-situacao" rotulo="Situação">
        <select
          id="f-situacao"
          value={filtros.situacao}
          onChange={(e) => onChange({ ...filtros, situacao: e.target.value as Filtros["situacao"] })}
        >
          <option value="">Todas</option>
          <option value="aguardando">Aguardando</option>
          <option value="atendida">Atendida</option>
        </select>
      </Campo>
      {mudou && (
        <Botao pequeno onClick={() => onChange(FILTROS_VAZIOS)}>
          Limpar filtros
        </Botao>
      )}
    </form>
  );
}
