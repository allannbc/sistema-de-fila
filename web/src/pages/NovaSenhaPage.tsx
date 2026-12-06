import { useNavigate } from "react-router-dom";
import { Cartao } from "../components/Cartao";
import { SenhaForm } from "../components/SenhaForm";
import { useAvisos } from "../context/ToastContext";
import { criarSenha } from "../services/senhasService";

// CRIAR: o formulário chama a API; ao terminar, vai para a tela de detalhes da nova senha.
export function NovaSenhaPage() {
  const navigate = useNavigate();
  const avisos = useAvisos();

  return (
    <>
      <div className="pagina-titulo">
        <h1>Nova senha</h1>
      </div>
      <Cartao>
        <SenhaForm
          modo="criar"
          valoresIniciais={{ nome: "", tipo: "A" }}
          onSubmit={async (valores) => {
            const senha = await criarSenha(valores);
            avisos.sucesso(`Senha ${senha.codigo} emitida para ${senha.nome}.`);
            navigate(`/senhas/${senha.id}`);
          }}
          onCancelar={() => navigate("/senhas")}
        />
      </Cartao>
    </>
  );
}
