import { useState } from "react";
import { Link } from "react-router-dom";
import { TipoBadge } from "../components/Badge";
import { Botao } from "../components/Botao";
import { Cartao } from "../components/Cartao";
import { Carregando, EstadoVazio, MensagemErro } from "../components/Estados";
import { Feedback, type MensagemFeedback } from "../components/Feedback";
import { useAgora } from "../hooks/useAgora";
import { usePainel } from "../hooks/usePainel";
import { ApiError } from "../services/http";
import { chamarProxima } from "../services/senhasService";
import type { Senha } from "../types";
import { capitalizar, formatarDuracao, minutosDesde } from "../utils/formatar";

const rotulo = (s: Senha | null) => (s ? `${s.codigo} — ${capitalizar(s.nome)}` : "—");

// Painel do atendente: fila ordenada pela regra 2:1, chamada da próxima senha e resumo.
export function PainelAtendentePage() {
  const { estado, dados: painel, recarregar } = usePainel(200, 5000);
  const agora = useAgora(30_000); // tempos em minutos: recalculados a cada 30 s, como no original
  const [chamando, setChamando] = useState(false);
  const [mensagem, setMensagem] = useState<MensagemFeedback | null>(null);

  async function chamar() {
    setChamando(true);
    setMensagem({ tipo: "carregando", texto: "Chamando próxima senha…" });
    try {
      const { senha } = await chamarProxima();
      setMensagem(
        senha
          ? { tipo: "sucesso", texto: `Chamando ${senha.codigo} — ${senha.nome}.` }
          : { tipo: "sucesso", texto: "Nenhuma senha disponível na fila." },
      );
      recarregar();
    } catch (e) {
      setMensagem({ tipo: "erro", texto: e instanceof ApiError ? e.message : "Erro inesperado." });
    } finally {
      setChamando(false);
    }
  }

  return (
    <>
      <div className="pagina-titulo">
        <h1>Painel do Atendente</h1>
      </div>

      {!painel && estado.status === "carregando" && <Carregando texto="Carregando fila…" />}
      {!painel && estado.status === "erro" && <MensagemErro erro={estado.erro} onTentarNovamente={recarregar} />}

      {painel && (
        <div className="painel-atendente">
          {estado.status === "erro" && (
            <Feedback mensagem={{ tipo: "erro", texto: `Sem atualização: ${estado.erro.message}` }} />
          )}

          <section className="card rule-banner" aria-label="Chamada atual">
            <h2>Regra: 2 preferenciais para 1 normal</h2>
            <p>
              Chamando: <strong id="calling-ticket">{rotulo(painel.atual)}</strong>
            </p>
            <p>
              Próximo: <strong className="next-ticket">{rotulo(painel.proxima)}</strong>
            </p>
          </section>

          <div className="action-bar">
            <Botao variante="primario" className="btn--lg" onClick={() => void chamar()} carregando={chamando}>
              Chamar Próximo
            </Botao>
            <Link className="btn btn--secundario" to="/relatorios">
              Relatórios
            </Link>
          </div>
          <Feedback mensagem={mensagem} />

          <div className="queue-layout">
            <Cartao titulo="Fila de Atendimento">
              {painel.fila.length === 0 ? (
                <EstadoVazio titulo="Fila vazia">
                  <p>Nenhuma senha aguardando.</p>
                </EstadoVazio>
              ) : (
                <div className="table-wrap">
                  <table className="tabela queue-table">
                    <thead>
                      <tr>
                        <th scope="col">Senha</th>
                        <th scope="col">Cliente</th>
                        <th scope="col">Tipo</th>
                        <th scope="col">Tempo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {painel.fila.map((s) => (
                        <tr key={s.id}>
                          <td className="codigo">{s.codigo}</td>
                          <td>{capitalizar(s.nome)}</td>
                          <td>
                            <TipoBadge tipo={s.tipo} />
                          </td>
                          <td>{minutosDesde(s.criada_em, agora)} min</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Cartao>

            <aside className="card queue-summary">
              <h3>Resumo</h3>
              <ul>
                <li>
                  <span>Aguardando</span>
                  <strong>{painel.total}</strong>
                </li>
                <li>
                  <span>Preferenciais</span>
                  <strong>{painel.preferenciais}</strong>
                </li>
                <li>
                  <span>Tempo Médio de Espera</span>
                  <strong>{formatarDuracao(painel.esperaMediaMs)}</strong>
                </li>
              </ul>
            </aside>
          </div>
        </div>
      )}
    </>
  );
}
