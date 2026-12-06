import { listarSenhas, obterSenha } from "../services/senhasService";
import type { FiltrosSenhas } from "../types";
import { useRequisicao } from "./useRequisicao";

/** Lista de senhas; recarrega sozinha quando os filtros mudam. */
export function useSenhas(filtros: FiltrosSenhas) {
  return useRequisicao((signal) => listarSenhas(filtros, signal), [filtros.nome, filtros.tipo, filtros.situacao]);
}

/** Uma senha pelo ID. */
export function useSenha(id: number) {
  return useRequisicao((signal) => obterSenha(id, signal), [id]);
}
