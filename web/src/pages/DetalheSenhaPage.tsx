import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Botao } from "../components/Botao";
import { Cartao } from "../components/Cartao";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { DetalhesSenha } from "../components/DetalhesSenha";
import { Carregando, MensagemErro } from "../components/Estados";
import { useAvisos } from "../context/ToastContext";
import { useSenha } from "../hooks/useSenhas";
import { ApiError } from "../services/http";
import { removerSenha } from "../services/senhasService";
import { NaoEncontradaPage } from "./NaoEncontradaPage";

export function idDaRota(param: string | undefined): number | null {
  const n = Number(param);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export function DetalheSenhaPage() {
  const id = idDaRota(useParams().id);
  return id === null ? <NaoEncontradaPage /> : <Detalhe id={id} />;
}

// VISUALIZAR (+ ir para editar / excluir)
function Detalhe({ id }: { id: number }) {
  const navigate = useNavigate();
  const avisos = useAvisos();
  const { estado, recarregar } = useSenha(id);
  const [confirmando, setConfirmando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);

  async function excluir() {
    setExcluindo(true);
    try {
      await removerSenha(id);
      avisos.sucesso("Senha excluída.");
      navigate("/senhas");
    } catch (e) {
      avisos.erro(e instanceof ApiError ? e.message : "Não foi possível excluir a senha.");
      setExcluindo(false);
      setConfirmando(false);
    }
  }

  return (
    <>
      <div className="pagina-titulo">
        <h1>Detalhes da senha</h1>
        <Link className="btn btn--secondary" to="/senhas">
          ← Voltar para a lista
        </Link>
      </div>

      {estado.status === "carregando" && !estado.dados && (
        <Cartao>
          <Carregando texto="Carregando senha…" />
        </Cartao>
      )}
      {estado.status === "erro" && (
        <Cartao>
          <MensagemErro erro={estado.erro} onTentarNovamente={recarregar} />
        </Cartao>
      )}
      {estado.status !== "erro" && estado.dados && (
        <Cartao
          acoes={
            <>
              {estado.dados.atendida ? (
                <span className="btn btn--secondary btn--inativo" title="Senha já atendida não pode ser editada">
                  Editar
                </span>
              ) : (
                <Link className="btn btn--secondary" to={`/senhas/${id}/editar`}>
                  Editar
                </Link>
              )}
              <Botao variante="perigo" onClick={() => setConfirmando(true)}>
                Excluir
              </Botao>
            </>
          }
        >
          <DetalhesSenha senha={estado.dados} />
        </Cartao>
      )}

      <ConfirmDialog
        aberto={confirmando}
        titulo="Excluir senha?"
        mensagem="A senha será removida. Essa ação não pode ser desfeita."
        textoConfirmar="Excluir"
        carregando={excluindo}
        onConfirmar={excluir}
        onCancelar={() => setConfirmando(false)}
      />
    </>
  );
}
