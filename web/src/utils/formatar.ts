export function formatarDataHora(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "medium" });
}

export function formatarDuracao(ms: number | null): string {
  if (ms === null) return "—";
  if (ms < 60_000) return `${Math.round(ms / 1000)} s`;
  return `${(ms / 60_000).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} min`;
}

export function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function numero(valor: number): string {
  return valor.toLocaleString("pt-BR");
}

export function percentual(parte: number, total: number): number {
  return total > 0 ? Math.round((parte / total) * 100) : 0;
}

/** "AAAA-MM-DD" → "DD/MM/AAAA" (sem passar por Date, para não deslocar o dia por fuso). */
export function formatarDataBR(chave: string): string {
  const [a, m, d] = chave.split("-");
  return `${d}/${m}/${a}`;
}

const FUSO = "America/Sao_Paulo";

/** Chave AAAA-MM-DD do dia atual (fuso de São Paulo). */
export function chaveDoDia(ts: number = Date.now()): string {
  return new Date(ts).toLocaleDateString("en-CA", { timeZone: FUSO });
}

export function deslocarDia(chave: string, dias: number): string {
  const [a, m, d] = chave.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d + dias)).toISOString().slice(0, 10);
}

export const horaAtual = (ts: number) => new Date(ts).toLocaleTimeString("pt-BR", { timeZone: FUSO });
export const dataAtual = (ts: number) => new Date(ts).toLocaleDateString("pt-BR", { timeZone: FUSO });

/** Minutos inteiros desde `iso` (nunca negativo). */
export function minutosDesde(iso: string, agora: number): number {
  return Math.max(0, Math.floor((agora - new Date(iso).getTime()) / 60_000));
}
