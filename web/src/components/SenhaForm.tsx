import { useRef, useState, type FormEvent } from "react";
import { ApiError } from "../services/http";
import type { NovaSenha, TipoSenha } from "../types";
import { validarNome } from "../utils/validacao";
import { Botao } from "./Botao";
import { Campo } from "./Campo";

interface Props {
  /** O MESMO formulário serve para criar e editar; só muda o que vem por props. */
  modo: "criar" | "editar";
  valoresIniciais: NovaSenha;
  /** Executa a operação (chamada à API). Se rejeitar com ApiError, o erro é exibido aqui. */
  onSubmit: (valores: NovaSenha) => Promise<unknown>;
  onCancelar: () => void;
}

interface ErrosCampo {
  nome?: string;
  tipo?: string;
}

export function SenhaForm({ modo, valoresIniciais, onSubmit, onCancelar }: Props) {
  // Estado LOCAL do formulário: só este componente precisa saber o que está digitado.
  const [valores, setValores] = useState<NovaSenha>(valoresIniciais);
  const [erros, setErros] = useState<ErrosCampo>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const nomeRef = useRef<HTMLInputElement>(null);

  function mudarNome(nome: string) {
    setValores((v) => ({ ...v, nome }));
    if (erros.nome) setErros((e) => ({ ...e, nome: validarNome(nome) ?? undefined })); // corrige ao vivo
  }

  async function enviar(e: FormEvent) {
    e.preventDefault();

    const erroNome = validarNome(valores.nome);
    if (erroNome) {
      setErros({ nome: erroNome });
      nomeRef.current?.focus();
      return;
    }

    setErros({});
    setErroGeral(null);
    setEnviando(true);
    try {
      await onSubmit(valores);
    } catch (err) {
      if (err instanceof ApiError && err.detalhes) {
        // erro de validação do servidor: mostra a mensagem junto de cada campo
        setErros({ nome: err.detalhes.nome, tipo: err.detalhes.tipo });
      } else {
        setErroGeral(err instanceof ApiError ? err.message : "Erro inesperado ao salvar.");
      }
    } finally {
      setEnviando(false);
    }
  }

  const editando = modo === "editar";

  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      <Campo
        id="nome"
        rotulo="Nome do cliente"
        erro={erros.nome}
        dica="De 3 a 30 letras minúsculas, sem espaços ou números."
      >
        <input
          id="nome"
          ref={nomeRef}
          type="text"
          autoComplete="off"
          autoFocus
          value={valores.nome}
          onChange={(e) => mudarNome(e.target.value)}
          onBlur={() => valores.nome !== "" && setErros((er) => ({ ...er, nome: validarNome(valores.nome) ?? undefined }))}
          aria-invalid={erros.nome ? true : undefined}
          aria-describedby={erros.nome ? "nome-erro" : "nome-dica"}
          disabled={enviando}
        />
      </Campo>

      <fieldset className="campo" disabled={editando || enviando}>
        <legend>Tipo de senha</legend>
        <div className="opcoes">
          {(
            [
              ["A", "Normal"],
              ["P", "Preferencial"],
            ] as [TipoSenha, string][]
          ).map(([valor, rotulo]) => (
            <label key={valor} className="opcao">
              <input
                type="radio"
                name="tipo"
                value={valor}
                checked={valores.tipo === valor}
                onChange={() => setValores((v) => ({ ...v, tipo: valor }))}
              />
              {rotulo}
            </label>
          ))}
        </div>
        {editando && <p className="campo__dica">O tipo não pode ser alterado depois da emissão.</p>}
        {erros.tipo && (
          <p className="campo__erro" role="alert">
            {erros.tipo}
          </p>
        )}
      </fieldset>

      {erroGeral && (
        <p className="form-erro" role="alert">
          {erroGeral}
        </p>
      )}

      <div className="formulario__acoes">
        <Botao variante="primario" type="submit" carregando={enviando}>
          {enviando ? "Salvando…" : editando ? "Salvar alterações" : "Emitir senha"}
        </Botao>
        <Botao onClick={onCancelar} disabled={enviando}>
          Cancelar
        </Botao>
      </div>
    </form>
  );
}
