// Tipos que espelham o JSON da API Django (etapas 6 e 7).

export type TipoSenha = "A" | "P"; // A = normal, P = preferencial

export interface Senha {
  id: number;
  codigo: string; // A-001, P-001
  nome: string;
  tipo: TipoSenha;
  tipo_descricao: "normal" | "preferencial";
  data: string; // AAAA-MM-DD
  atendida: boolean;
  criada_em: string; // ISO 8601
  atendida_em: string | null;
  espera_ms: number | null;
}

export interface ListaSenhas {
  total: number;
  dados: Senha[];
}

export interface NovaSenha {
  nome: string;
  tipo: TipoSenha;
}

export interface ResultadoChamada {
  senha: Senha | null; // null = fila vazia
  mensagem?: string;
}

export interface FiltrosSenhas {
  nome: string;
  tipo: "" | TipoSenha;
  situacao: "" | "aguardando" | "atendida";
}

export const FILTROS_VAZIOS: FiltrosSenhas = { nome: "", tipo: "", situacao: "" };

// ---------------------------------------------------------------- painel (TV e atendente)

export interface Painel {
  atual: Senha | null; // última senha chamada
  proxima: Senha | null;
  fila: Senha[]; // próximas, já na ordem da regra 2 preferenciais : 1 normal
  total: number;
  preferenciais: number;
  normais: number;
  ultimasChamadas: Senha[]; // mais recente primeiro
  esperaMediaMs: number | null; // média de espera de quem está aguardando agora
  atualizadoEm: string;
}

// ---------------------------------------------------------------- relatório

export interface ContagemTipo {
  A: number;
  P: number;
}
export interface ContagemTotal extends ContagemTipo {
  total: number;
}
export interface EsperaMedia {
  A: number | null;
  P: number | null;
  geral: number | null;
}
export interface DiaRelatorio {
  date: string; // AAAA-MM-DD
  exemplo: boolean;
  emitidas: ContagemTipo;
  atendidas: ContagemTipo;
  esperaMediaMs: EsperaMedia;
}
export interface HoraRelatorio extends ContagemTotal {
  hora: string; // "09"
}
export interface Relatorio {
  periodo: { de: string; ate: string };
  resumo: {
    dias: number;
    diasExemplo: number;
    emitidas: ContagemTotal;
    atendidas: ContagemTotal;
    esperaMediaMs: EsperaMedia;
  };
  dias: DiaRelatorio[];
  porHora: HoraRelatorio[];
}
