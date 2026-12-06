// Mesmas regras da API (validators.py): a validação no navegador só poupa uma ida ao servidor;
// quem garante a regra é sempre o servidor.
const NOME_REGEX = /^[a-z]{3,30}$/;

export const MENSAGEM_NOME = "Use de 3 a 30 letras minúsculas, sem espaços, números ou símbolos.";

export function validarNome(nome: string): string | null {
  return NOME_REGEX.test(nome) ? null : MENSAGEM_NOME;
}
