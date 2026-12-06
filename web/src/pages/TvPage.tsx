import { useAgora } from "../hooks/useAgora";
import { usePainel } from "../hooks/usePainel";
import { capitalizar, dataAtual, horaAtual, formatarDuracao } from "../utils/formatar";

// TV de monitoramento: relógio, senha chamada, próxima, fila e avisos. Atualiza sozinha (polling de 3 s).
export function TvPage() {
  const agora = useAgora(1000);
  const { estado, dados: painel } = usePainel(8, 3000);

  const atual = painel?.atual;
  const proxima = painel?.proxima;

  return (
    <>
      <header className="tv-header">
        <div className="brand">
          <h1>🎫 Sistema de Fila</h1>
          <p>Agência 001</p>
        </div>
        <div className="tv-clock">
          <p>
            <time>{horaAtual(agora)}</time>
          </p>
          <p>{dataAtual(agora)}</p>
        </div>
      </header>

      <main>
        <section className="tv-now-serving" aria-live="polite">
          <h2>Chamando Agora</h2>
          <p className="ticket-code">{atual ? `${atual.codigo} - ${capitalizar(atual.nome)}` : "-"}</p>
          {proxima && (
            <p className="next-up">
              Próximo: <strong>{proxima.codigo}</strong>{" "}
              {proxima.tipo === "P" && <span className="badge badge--preferencial">Preferencial</span>}
            </p>
          )}
          <p className="counter">Prioridade: 2 preferenciais para 1 normal</p>
          {estado.status === "erro" && (
            <p className="tv-aviso-conexao" role="alert">
              Sem conexão com o servidor — tentando novamente…
            </p>
          )}
        </section>
      </main>

      <footer className="tv-grid">
        <section className="tv-panel tv-panel--queue">
          <h3>Próximos da Fila</h3>
          <ul className="queue-chips">
            {painel?.fila.map((s) => (
              <li key={s.id}>
                {s.codigo} {s.tipo === "P" && <span className="badge badge--preferencial">Pref.</span>}
              </li>
            ))}
          </ul>
          <p className="queue-total">{painel ? `Total: ${painel.total} aguardando` : "Carregando…"}</p>
        </section>

        <section className="tv-panel tv-panel--stats">
          <h3>Tempo médio de espera</h3>
          <p className="stat-value">{painel ? formatarDuracao(painel.esperaMediaMs) : "-"}</p>
        </section>

        <section className="tv-panel tv-panel--alerts">
          <h3>Avisos</h3>
          {painel?.ultimasChamadas.map((s) => (
            <p key={s.id}>Senha {s.codigo} chamada</p>
          ))}
          <p>Mantenha distanciamento social</p>
          <p>Preferenciais têm prioridade</p>
        </section>
      </footer>
    </>
  );
}
