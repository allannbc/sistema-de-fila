import { useState } from "react";
import { Link } from "react-router-dom";
import { Botao } from "../components/Botao";
import { Cartao } from "../components/Cartao";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { Carregando, EstadoVazio, MensagemErro } from "../components/Estados";
import { FiltrosSenhas } from "../components/FiltrosSenhas";
import { TabelaSenhas } from "../components/TabelaSenhas";
import { useAvisos } from "../context/ToastContext";
import { useDebounce } from "../hooks/useDebounce";
import { useSenhas } from "../hooks/useSenhas";
import { ApiError } from "../services/http";
import { chamarProxima, removerSenha } from "../services/senhasService";
import { FILTROS_VAZIOS, type Senha } from "../types";

// CONSULTAR + EXCLUIR + CHAMAR PRÓXIMA. Esta página é a "dona" do estado da lista:
//  - filtros (estado local, elevado aqui para ser compartilhado com o hook e com <FiltrosSenhas>)
//  - senha escolhida para exclusão (controla o diálogo de confirmação)
export function ListaSenhasPage() {
  const avisos = useAvisos();
  const [filtros, setFiltros] = useState(FILTROS_VAZIOS);
  const nomeComAtraso = useDebounce(filtros.nome, 300);
  const { estado, recarregar } = useSenhas({ ...filtros, nome: nomeComAtraso });

  const [paraExcluir, setParaExcluir] = useState<Senha | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  const [chamando, setChamando] = useState(false);

  async function confirmarExclusao() {
    if (!paraExcluir) return;
    setExcluindo(true);
    try {
      await removerSenha(paraExcluir.id);
      avisos.sucesso(`Senha ${paraExcluir.codigo} excluída.`);
    } catch (e) {
      avisos.erro(e instanceof ApiError ? e.message : "Não foi possível excluir a senha.");
    } finally {
      setExcluindo(false);
      setParaExcluir(null);
      recarregar(); // atualiza a lista com o que o servidor tem agora (sucesso ou não)
    }
  }

  async function chamar() {
    setChamando(true);
    try {
      const { senha } = await chamarProxima();
      if (senha) avisos.sucesso(`Chamando ${senha.codigo} — ${senha.nome}.`);
      else avisos.info("Não há senhas aguardando na fila.");
      recarregar();
    } catch (e) {
      avisos.erro(e instanceof ApiError ? e.message : "Não foi possível chamar a próxima senha.");
    } finally {
      setChamando(false);
    }
  }

  const dados = estado.status === "erro" ? undefined : estado.dados;
  const recarregando = estado.status === "carregando" && dados !== undefined;
  const temFiltro = filtros.nome !== "" || filtros.tipo !== "" || filtros.situacao !== "";

  return (
    <>
      <div className="pagina-titulo">
        <h1>Senhas</h1>
        <div className="pagina-titulo__acoes">
          <Botao onClick={chamar} carregando={chamando}>
            Chamar próxima senha
          </Botao>
          <Link className="btn btn--primario" to="/senhas/nova">
            Nova senha
          </Link>
        </div>
      </div>

      <Cartao>
        <FiltrosSenhas filtros={filtros} onChange={setFiltros} />

        {estado.status === "carregando" && dados === undefined && <Carregando texto="Carregando senhas…" />}
        {estado.status === "erro" && <MensagemErro erro={estado.erro} onTentarNovamente={recarregar} />}

        {dados && dados.dados.length === 0 && (
          <EstadoVazio titulo={temFiltro ? "Nenhuma senha encontrada com esses filtros." : "Nenhuma senha emitida ainda."}>
            {!temFiltro && (
              <Link className="btn btn--primario" to="/senhas/nova">
                Emitir a primeira senha
              </Link>
            )}
          </EstadoVazio>
        )}

        {dados && dados.dados.length > 0 && (
          <div className={recarregando ? "recarregando" : undefined} aria-busy={recarregando}>
            <p className="contagem" aria-live="polite">
              {dados.total} {dados.total === 1 ? "senha" : "senhas"}
            </p>
            <TabelaSenhas senhas={dados.dados} onExcluir={setParaExcluir} />
          </div>
        )}
      </Cartao>

      <ConfirmDialog
        aberto={paraExcluir !== null}
        titulo="Excluir senha?"
        mensagem={paraExcluir ? `A senha ${paraExcluir.codigo} (${paraExcluir.nome}) será removida. Essa ação não pode ser desfeita.` : ""}
        textoConfirmar="Excluir"
        carregando={excluindo}
        onConfirmar={confirmarExclusao}
        onCancelar={() => setParaExcluir(null)}
      />
    </>
  );
}
