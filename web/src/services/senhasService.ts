// Operações sobre o recurso /api/senhas (e /api/atendimentos). Mapeia 1:1 com os endpoints.
import type { FiltrosSenhas, ListaSenhas, NovaSenha, ResultadoChamada, Senha } from "../types";
import { requisitar } from "./http";

/** Consultar (lista, com filtros opcionais). */
export function listarSenhas(filtros: FiltrosSenhas, signal?: AbortSignal) {
  const params = new URLSearchParams();
  if (filtros.tipo) params.set("tipo", filtros.tipo);
  if (filtros.situacao) params.set("atendida", String(filtros.situacao === "atendida"));
  if (filtros.nome.trim()) params.set("nome", filtros.nome.trim());
  const query = params.toString();
  return requisitar<ListaSenhas>("GET", `/senhas/${query ? `?${query}` : ""}`, { signal });
}

/** Visualizar (uma senha). */
export function obterSenha(id: number, signal?: AbortSignal) {
  return requisitar<Senha>("GET", `/senhas/${id}/`, { signal });
}

/** Criar. */
export function criarSenha(dados: NovaSenha) {
  return requisitar<Senha>("POST", "/senhas/", { corpo: dados });
}

/** Editar (parcial: só o nome pode mudar). */
export function atualizarSenha(id: number, dados: { nome: string }) {
  return requisitar<Senha>("PATCH", `/senhas/${id}/`, { corpo: dados });
}

/** Excluir. */
export function removerSenha(id: number) {
  return requisitar<void>("DELETE", `/senhas/${id}/`);
}

/** Chama a próxima senha da fila (regra 2 preferenciais : 1 normal fica no servidor). */
export function chamarProxima() {
  return requisitar<ResultadoChamada>("POST", "/atendimentos/");
}
