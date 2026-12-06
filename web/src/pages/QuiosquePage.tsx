import { useState, type FormEvent } from "react";
import { Botao } from "../components/Botao";
import { Campo } from "../components/Campo";
import { Cartao } from "../components/Cartao";
import { Feedback, type MensagemFeedback } from "../components/Feedback";
import { ApiError } from "../services/http";
import { criarSenha } from "../services/senhasService";
import type { TipoSenha } from "../types";
import { capitalizar } from "../utils/formatar";
import { MENSAGEM_NOME, validarNome } from "../utils/validacao";

// Quiosque: o cliente informa o nome e escolhe o tipo da senha (POST /api/senhas/).
export function QuiosquePage() {
  const [nome, setNome] = useState("");
  const [erroNome, setErroNome] = useState<string | null>(null);
  const [emitindo, setEmitindo] = useState<TipoSenha | null>(null);
  const [mensagem, setMensagem] = useState<MensagemFeedback | null>(null);

  async function emitir(tipo: TipoSenha) {
    const invalido = validarNome(nome);
    if (invalido) {
      setErroNome(MENSAGEM_NOME);
      return;
    }
    setErroNome(null);
    setEmitindo(tipo);
    setMensagem({ tipo: "carregando", texto: "Emitindo sua senha…" });
    try {
      const senha = await criarSenha({ nome, tipo });
      setMensagem({
        tipo: "sucesso",
        texto: `Senha ${senha.tipo_descricao} ${senha.codigo} emitida para ${capitalizar(senha.nome)}. Aguarde ser chamado.`,
      });
      setNome("");
    } catch (e) {
      // o nome digitado é preservado para o cliente tentar de novo
      if (e instanceof ApiError && e.detalhes?.nome) setErroNome(e.detalhes.nome);
      setMensagem({ tipo: "erro", texto: e instanceof ApiError ? e.message : "Erro inesperado." });
    } finally {
      setEmitindo(null);
    }
  }

  // Enter no campo emite senha normal (comportamento padrão do formulário)
  function aoEnviar(e: FormEvent) {
    e.preventDefault();
    void emitir("A");
  }

  return (
    <>
      <header className="kiosk-header">
        <h1>🎫 Sistema de Fila</h1>
        <p>Bem-vindo! Emita sua senha para atendimento</p>
      </header>

      <Cartao>
        <form className="kiosk-form" onSubmit={aoEnviar} noValidate>
          <fieldset>
            <legend>Dados do Cliente</legend>
            <Campo id="nome-cliente" rotulo="Seu nome:" erro={erroNome} dica="Apenas o primeiro nome, em letras minúsculas.">
              <input
                id="nome-cliente"
                type="text"
                value={nome}
                maxLength={30}
                placeholder="Digite seu nome"
                autoComplete="off"
                aria-invalid={erroNome ? true : undefined}
                aria-describedby={erroNome ? "nome-cliente-erro" : "nome-cliente-dica"}
                onChange={(e) => {
                  setNome(e.target.value);
                  setErroNome(null);
                }}
              />
            </Campo>
            <div className="kiosk-actions">
              <Botao variante="primario" type="submit" carregando={emitindo === "A"} disabled={emitindo !== null}>
                Emitir Senha Normal
              </Botao>
              <Botao variante="secundario" onClick={() => void emitir("P")} carregando={emitindo === "P"} disabled={emitindo !== null}>
                Emitir Senha Preferencial
              </Botao>
            </div>
          </fieldset>
        </form>
        <Feedback mensagem={mensagem} />
      </Cartao>

      <footer className="kiosk-footer">
        <p>
          <strong>Atendimento Preferencial:</strong> 2 preferenciais para 1 normal
        </p>
        <p>Para dúvidas, fale com nosso atendente</p>
      </footer>
    </>
  );
}
