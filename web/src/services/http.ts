// Cliente HTTP único da aplicação (Fetch API). Toda chamada à API passa por aqui.

const BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://127.0.0.1:8001/api";

/** Erro padronizado: a UI só precisa tratar este tipo, venha a falha de onde vier. */
export class ApiError extends Error {
  /** Código HTTP; 0 = não houve resposta (servidor fora do ar, rede, CORS). */
  readonly status: number;
  /** Código do erro na API (VALIDACAO, SENHA_NAO_ENCONTRADA...) ou REDE. */
  readonly codigo: string;
  /** Mensagens por campo, nos erros de validação (400). */
  readonly detalhes?: Record<string, string>;

  constructor(status: number, mensagem: string, codigo: string, detalhes?: Record<string, string>) {
    super(mensagem);
    this.name = "ApiError";
    this.status = status;
    this.codigo = codigo;
    this.detalhes = detalhes;
  }
}

// Chave de teste ("Simular falha de comunicação"): enquanto ligada, toda chamada falha como se a rede caísse.
let simularFalha = false;
export const falhaSimulada = () => simularFalha;
export const definirFalhaSimulada = (v: boolean) => {
  simularFalha = v;
};

interface Opcoes {
  corpo?: unknown;
  signal?: AbortSignal;
}

export async function requisitar<T>(metodo: string, caminho: string, { corpo, signal }: Opcoes = {}): Promise<T> {
  let resposta: Response;
  try {
    if (simularFalha) throw new TypeError("falha simulada");
    resposta = await fetch(BASE_URL + caminho, {
      method: metodo,
      signal,
      headers: corpo === undefined ? undefined : { "Content-Type": "application/json" },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw e; // requisição cancelada pelo React
    throw new ApiError(
      0,
      "Não foi possível conectar ao servidor. Verifique se a API está em execução e tente novamente.",
      "REDE",
    );
  }

  if (resposta.status === 204) return undefined as T;

  let json: unknown = null;
  try {
    json = await resposta.json();
  } catch {
    // resposta sem corpo JSON
  }

  if (!resposta.ok) {
    const e = (json ?? {}) as { erro?: string; codigo?: string; detalhes?: Record<string, string> };
    throw new ApiError(
      resposta.status,
      e.erro ?? `Erro ${resposta.status} ao processar a requisição.`,
      e.codigo ?? "ERRO",
      e.detalhes,
    );
  }
  return json as T;
}
