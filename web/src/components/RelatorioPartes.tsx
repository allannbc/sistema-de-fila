import type { DiaRelatorio, HoraRelatorio, Relatorio } from "../types";
import { formatarDataBR, formatarDuracao, numero, percentual } from "../utils/formatar";

type Resumo = Relatorio["resumo"];

function CartaoIndicador({ valor, rotulo }: { valor: string; rotulo: string }) {
  return (
    <li className="stat-card">
      <span className="stat-value">{valor}</span>
      <span className="stat-label">{rotulo}</span>
    </li>
  );
}

function Linha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <li>
      <span>{rotulo}</span>
      <span>{valor}</span>
    </li>
  );
}

export function ResumoRelatorio({ resumo }: { resumo: Resumo }) {
  const { atendidas, esperaMediaMs: espera } = resumo;
  return (
    <ul className="stat-grid">
      <CartaoIndicador valor={numero(atendidas.total)} rotulo="Total de Atendimentos" />
      <CartaoIndicador valor={numero(atendidas.A)} rotulo="Normais" />
      <CartaoIndicador valor={numero(atendidas.P)} rotulo="Preferenciais" />
      <CartaoIndicador valor={formatarDuracao(espera.geral)} rotulo="Tempo Médio de Espera" />
      <CartaoIndicador valor={formatarDuracao(espera.A)} rotulo="Espera Média — Normal" />
      <CartaoIndicador valor={formatarDuracao(espera.P)} rotulo="Espera Média — Preferencial" />
    </ul>
  );
}

export function DistribuicaoRelatorio({ resumo }: { resumo: Resumo }) {
  const { atendidas, emitidas } = resumo;
  return (
    <ul>
      <Linha rotulo="Atendimentos normais" valor={`${numero(atendidas.A)} (${percentual(atendidas.A, atendidas.total)}%)`} />
      <Linha rotulo="Atendimentos preferenciais" valor={`${numero(atendidas.P)} (${percentual(atendidas.P, atendidas.total)}%)`} />
      <Linha rotulo="Senhas emitidas (normal / preferencial)" valor={`${numero(emitidas.A)} / ${numero(emitidas.P)}`} />
    </ul>
  );
}

const CABECALHOS_DIA = [
  "Data", "Emitidas (N)", "Emitidas (P)", "Atendidas (N)", "Atendidas (P)",
  "Espera média (N)", "Espera média (P)", "Espera média geral",
];

export function TabelaDias({ dias, resumo }: { dias: DiaRelatorio[]; resumo: Resumo }) {
  if (dias.length === 0) return <p className="report-meta">Sem registros diários no período.</p>;
  return (
    <div className="table-wrap">
      <table className="report-table">
        <thead>
          <tr>
            {CABECALHOS_DIA.map((t) => (
              <th key={t} scope="col">{t}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dias.map((d) => (
            <tr key={d.date}>
              <td>
                {formatarDataBR(d.date)}
                {d.exemplo && <> <span className="badge badge--normal">exemplo</span></>}
              </td>
              <td>{numero(d.emitidas.A)}</td>
              <td>{numero(d.emitidas.P)}</td>
              <td>{numero(d.atendidas.A)}</td>
              <td>{numero(d.atendidas.P)}</td>
              <td>{formatarDuracao(d.esperaMediaMs.A)}</td>
              <td>{formatarDuracao(d.esperaMediaMs.P)}</td>
              <td>{formatarDuracao(d.esperaMediaMs.geral)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            <th>{numero(resumo.emitidas.A)}</th>
            <th>{numero(resumo.emitidas.P)}</th>
            <th>{numero(resumo.atendidas.A)}</th>
            <th>{numero(resumo.atendidas.P)}</th>
            <th>{formatarDuracao(resumo.esperaMediaMs.A)}</th>
            <th>{formatarDuracao(resumo.esperaMediaMs.P)}</th>
            <th>{formatarDuracao(resumo.esperaMediaMs.geral)}</th>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export function ListaHoras({ horas }: { horas: HoraRelatorio[] }) {
  if (horas.length === 0) return <p className="report-meta">Nenhum atendimento registrado no período.</p>;
  return (
    <ul>
      {horas.map((h) => {
        const proxima = String((Number(h.hora) + 1) % 24).padStart(2, "0");
        return (
          <Linha
            key={h.hora}
            rotulo={`${h.hora}:00 - ${proxima}:00`}
            valor={`${numero(h.total)} atendimentos (${numero(h.A)} normais, ${numero(h.P)} preferenciais)`}
          />
        );
      })}
    </ul>
  );
}
