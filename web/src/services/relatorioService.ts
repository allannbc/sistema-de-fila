// Operações do relatório gerencial (/api/relatorios/...).
import type { Relatorio } from "../types";
import { ApiError, requisitar } from "./http";

const URL_EXEMPLO = "/data/historico-exemplo.json";

/** Consulta (GET) o relatório consolidado do período. Datas AAAA-MM-DD. */
export function consultarRelatorio(de: string, ate: string, signal?: AbortSignal) {
  const params = new URLSearchParams({ de, ate });
  return requisitar<Relatorio>("GET", `/relatorios/?${params}`, { signal });
}

/** Lê o arquivo estático de exemplo com fetch() e ENVIA (POST) à API. */
export async function importarDadosExemplo() {
  let dados: { dias: Array<{ date: string }> };
  try {
    const resposta = await fetch(URL_EXEMPLO);
    if (!resposta.ok) throw new Error(String(resposta.status));
    dados = await resposta.json();
  } catch {
    throw new ApiError(0, "Não foi possível carregar o arquivo de dados de exemplo.", "EXEMPLO");
  }
  const resultado = await requisitar<{ importados: number; ignorados: number }>("POST", "/relatorios/importacao/", {
    corpo: dados,
  });
  return { ...resultado, datas: dados.dias.map((d) => d.date).sort() };
}

/** Remove somente os dias importados como exemplo. */
export function removerDadosExemplo() {
  return requisitar<{ removidos: number }>("DELETE", "/relatorios/exemplos/");
}
