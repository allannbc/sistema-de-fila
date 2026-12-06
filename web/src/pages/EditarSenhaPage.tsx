import { Link, useNavigate, useParams } from "react-router-dom";
import { Cartao } from "../components/Cartao";
import { Carregando, MensagemErro } from "../components/Estados";
import { SenhaForm } from "../components/SenhaForm";
import { useAvisos } from "../context/ToastContext";
import { useSenha } from "../hooks/useSenhas";
import { atualizarSenha } from "../services/senhasService";
import { idDaRota } from "./DetalheSenhaPage";
import { NaoEncontradaPage } from "./NaoEncontradaPage";

export function EditarSenhaPage() {
  const id = idDaRota(useParams().id);
  return id === null ? <NaoEncontradaPage /> : <Editar id={id} />;
}

// EDITAR: carrega a senha, preenche o MESMO formulário da criação e envia um PATCH.
function Editar({ id }: { id: number }) {
  const navigate = useNavigate();
  const avisos = useAvisos();
  const { estado, recarregar } = useSenha(id);

  return (
    <>
      <div className="pagina-titulo">
        <h1>Editar senha</h1>
      </div>
      <Cartao>
        {estado.status === "carregando" && <Carregando texto="Carregando senha…" />}
        {estado.status === "erro" && <MensagemErro erro={estado.erro} onTentarNovamente={recarregar} />}

        {estado.status === "sucesso" && estado.dados.atendida && (
          <div className="estado">
            <p className="estado__titulo">Senha já atendida</p>
            <p>A senha {estado.dados.codigo} já foi chamada e não pode mais ser alterada.</p>
            <Link className="btn btn--secondary" to={`/senhas/${id}`}>
              Voltar para os detalhes
            </Link>
          </div>
        )}

        {estado.status === "sucesso" && !estado.dados.atendida && (
          <SenhaForm
            modo="editar"
            valoresIniciais={{ nome: estado.dados.nome, tipo: estado.dados.tipo }}
            onSubmit={async ({ nome }) => {
              await atualizarSenha(id, { nome });
              avisos.sucesso("Senha atualizada.");
              navigate(`/senhas/${id}`);
            }}
            onCancelar={() => navigate(`/senhas/${id}`)}
          />
        )}
      </Cartao>
    </>
  );
}
