import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Botao } from "../components/Botao";
import { Feedback, type MensagemFeedback } from "../components/Feedback";
import { GraficoLinhas, LegendaGrafico, type Ponto, type Serie } from "../components/GraficoLinhas";
import { DistribuicaoRelatorio, ListaHoras, ResumoRelatorio, TabelaDias } from "../components/RelatorioPartes";
import { useRequisicao } from "../hooks/useRequisicao";
import { ApiError, definirFalhaSimulada, falhaSimulada } from "../services/http";
import { consultarRelatorio, importarDadosExemplo, removerDadosExemplo } from "../services/relatorioService";
import { chaveDoDia, deslocarDia, formatarDataBR, horaAtual } from "../utils/formatar";

const DIAS_PADRAO = 30;
type Metrica = "emitidas" | "atendidas";

// As cores são variáveis CSS (.chart-block) validadas para daltonismo.
const SERIES: Serie[] = [
  { chave: "normal", nome: "Normais", cor: "var(--series-normal)" },
  { chave: "preferencial", nome: "Preferenciais", cor: "var(--series-preferencial)" },
  { chave: "total", nome: "Total", cor: "var(--series-total)" },
];

interface Periodo {
  de: string;
  ate: string;
}

function periodoPadrao(): Periodo {
  const hoje = chaveDoDia();
  return { de: deslocarDia(hoje, -(DIAS_PADRAO - 1)), ate: hoje };
}

const mensagemErro = (e: unknown) => (e instanceof ApiError ? e.message : "Erro inesperado.");

export function RelatoriosPage() {
  const [rascunho, setRascunho] = useState<Periodo>(periodoPadrao); // o que está nos campos
  const [periodo, setPeriodo] = useState<Periodo>(rascunho); // o que foi consultado
  const [metrica, setMetrica] = useState<Metrica>("emitidas");
  const [aviso, setAviso] = useState<MensagemFeedback | null>(null); // erros de validação/operação
  const [operacao, setOperacao] = useState<{ carregando?: string; sucesso?: string } | null>(null);
  const [falha, setFalha] = useState(falhaSimulada);
  const [atualizadoEm, setAtualizadoEm] = useState("");

  const { estado, recarregar } = useRequisicao(
    (signal) => consultarRelatorio(periodo.de, periodo.ate, signal),
    [periodo.de, periodo.ate],
  );
  const dados = estado.status === "erro" ? undefined : estado.dados;
  const carregando = estado.status === "carregando" || !!operacao?.carregando;

  useEffect(() => {
    if (estado.status === "sucesso") setAtualizadoEm(horaAtual(Date.now()));
  }, [estado]);

  function aplicar(novo: Periodo) {
    setRascunho(novo);
    if (novo.de === periodo.de && novo.ate === periodo.ate) recarregar();
    else setPeriodo(novo);
  }

  function aoGerar(e: FormEvent) {
    e.preventDefault();
    setOperacao(null);
    if (!rascunho.de || !rascunho.ate) return setAviso({ tipo: "erro", texto: "Informe a data inicial e a data final." });
    if (rascunho.de > rascunho.ate)
      return setAviso({ tipo: "erro", texto: "A data inicial não pode ser maior que a data final." });
    setAviso(null);
    aplicar(rascunho);
  }

  function aoLimpar() {
    setAviso(null);
    setOperacao(null);
    aplicar(periodoPadrao());
  }

  async function executar<T>(texto: string, acao: () => Promise<T>, sucesso: (r: T) => string, depois?: (r: T) => void) {
    setAviso(null);
    setOperacao({ carregando: texto });
    try {
      const r = await acao();
      setOperacao({ sucesso: sucesso(r) });
      if (depois) depois(r);
      else recarregar();
    } catch (e) {
      setOperacao(null);
      setAviso({ tipo: "erro", texto: mensagemErro(e) });
    }
  }

  const importar = () =>
    executar(
      "Importando dados de exemplo…",
      importarDadosExemplo,
      (r) => `${r.importados} dia(s) de exemplo importado(s). Dias com dados reais foram preservados.`,
      (r) => {
        // os dias de exemplo podem estar fora do período em tela: amplia o filtro para mostrá-los
        const primeiro = r.datas[0] ?? periodo.de;
        const ultimo = r.datas[r.datas.length - 1] ?? periodo.ate;
        aplicar({ de: primeiro < periodo.de ? primeiro : periodo.de, ate: ultimo > periodo.ate ? ultimo : periodo.ate });
      },
    );

  const remover = () =>
    executar("Removendo dados de exemplo…", removerDadosExemplo, (r) => `${r.removidos} dia(s) de exemplo removido(s).`);

  function alternarFalha(ligada: boolean) {
    setFalha(ligada);
    definirFalhaSimulada(ligada);
    setOperacao(null);
    setAviso(ligada ? { tipo: "erro", texto: "Simulação de falha ativada: as próximas requisições vão falhar." } : null);
  }

  // Mensagem única de estado (mesma prioridade do original: aviso > carregando > erro > sucesso)
  let mensagem: MensagemFeedback | null = aviso;
  if (!mensagem) {
    if (operacao?.carregando) mensagem = { tipo: "carregando", texto: operacao.carregando };
    else if (estado.status === "carregando") mensagem = { tipo: "carregando", texto: "Carregando relatório…" };
    else if (estado.status === "erro") mensagem = { tipo: "erro", texto: estado.erro.message };
    else if (operacao?.sucesso) mensagem = { tipo: "sucesso", texto: operacao.sucesso };
    else if (dados)
      mensagem = {
        tipo: "sucesso",
        texto:
          dados.resumo.dias === 0
            ? "Consulta concluída, mas não há registros no período. Emita e chame senhas ou importe dados de exemplo."
            : `Relatório atualizado às ${atualizadoEm}.`,
      };
  }

  const pontos: Ponto[] = useMemo(
    () =>
      (dados?.dias ?? []).map((d) => ({
        data: d.date,
        exemplo: d.exemplo,
        valores: { normal: d[metrica].A, preferencial: d[metrica].P, total: d[metrica].A + d[metrica].P },
      })),
    [dados, metrica],
  );

  return (
    <>
      <div className="pagina-titulo">
        <h1>Relatórios Gerenciais</h1>
      </div>

      <section className="toolbar card">
        <form className="toolbar-form" onSubmit={aoGerar} onReset={(e) => { e.preventDefault(); aoLimpar(); }}>
          <div className="toolbar-fields">
            <div>
              <label htmlFor="data-de">Data inicial</label>
              <input type="date" id="data-de" value={rascunho.de} onChange={(e) => setRascunho({ ...rascunho, de: e.target.value })} required />
            </div>
            <div>
              <label htmlFor="data-ate">Data final</label>
              <input type="date" id="data-ate" value={rascunho.ate} onChange={(e) => setRascunho({ ...rascunho, ate: e.target.value })} required />
            </div>
          </div>
          <div className="toolbar-actions">
            <Botao variante="primario" type="submit" disabled={carregando}>
              Gerar Relatório
            </Botao>
            <Botao type="reset">Limpar</Botao>
            <Botao onClick={() => window.print()}>Exportar PDF</Botao>
          </div>
        </form>

        <div className="toolbar-extra">
          <Botao pequeno onClick={() => void importar()} disabled={carregando}>
            Importar dados de exemplo
          </Botao>
          <Botao pequeno onClick={() => void remover()} disabled={carregando}>
            Remover dados de exemplo
          </Botao>
          <label className="check" htmlFor="simular-falha">
            <input type="checkbox" id="simular-falha" checked={falha} onChange={(e) => alternarFalha(e.target.checked)} />
            Simular falha de comunicação (teste)
          </label>
        </div>
      </section>

      <Feedback
        mensagem={mensagem}
        acao={
          mensagem?.tipo === "erro" && estado.status === "erro" && !aviso ? (
            <Botao pequeno onClick={recarregar}>
              Tentar novamente
            </Botao>
          ) : undefined
        }
      />

      <section className="report card" aria-busy={carregando}>
        <h2>Relatório Gerencial</h2>
        <p className="report-meta">
          {dados
            ? `Período: ${formatarDataBR(dados.periodo.de)} a ${formatarDataBR(dados.periodo.ate)}${
                dados.resumo.diasExemplo > 0 ? ` — inclui ${dados.resumo.diasExemplo} dia(s) de dados de exemplo` : ""
              }`
            : "Período: —"}
        </p>

        {dados && (
          <>
            <section>
              <h3>Resumo</h3>
              <ResumoRelatorio resumo={dados.resumo} />
            </section>

            <section>
              <h3>Distribuição por Prioridade</h3>
              <DistribuicaoRelatorio resumo={dados.resumo} />
            </section>

            <section className="chart-block">
              <h3>Senhas por Dia</h3>
              <div className="chart-head">
                <div className="segmented" role="radiogroup" aria-label="Tipo de contagem">
                  {(["emitidas", "atendidas"] as const).map((m) => (
                    <label key={m}>
                      <input type="radio" name="metrica" value={m} checked={metrica === m} onChange={() => setMetrica(m)} />
                      <span>{m === "emitidas" ? "Emitidas" : "Atendidas"}</span>
                    </label>
                  ))}
                </div>
                <LegendaGrafico series={SERIES} />
              </div>
              <GraficoLinhas
                pontos={pontos}
                series={SERIES}
                rotuloAria={`Gráfico de linhas: senhas ${metrica} por dia, normais, preferenciais e total.`}
                textoVazio="Sem registros diários no período para montar o gráfico."
              />
              <p className="report-meta">
                Passe o mouse (ou use as setas do teclado) sobre o gráfico para ver os valores de cada dia. Os mesmos números estão na tabela abaixo.
              </p>
            </section>

            <section>
              <h3>Atendimentos por Dia</h3>
              <TabelaDias dias={dados.dias} resumo={dados.resumo} />
            </section>

            <section>
              <h3>Atendimentos por Horário</h3>
              <ListaHoras horas={dados.porHora} />
            </section>
          </>
        )}
      </section>
    </>
  );
}
