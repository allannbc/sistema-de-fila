// GET /api/painel/ — foto da fila usada pela TV e pelo painel do atendente.
import type { Painel } from "../types";
import { requisitar } from "./http";

export function obterPainel(limite: number, signal?: AbortSignal) {
  return requisitar<Painel>("GET", `/painel/?limite=${limite}`, { signal });
}
