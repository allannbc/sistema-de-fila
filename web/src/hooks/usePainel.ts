import { useEffect, useRef } from "react";
import { obterPainel } from "../services/painelService";
import type { Painel } from "../types";
import { useRequisicao } from "./useRequisicao";

/**
 * Painel com atualização automática (polling): a API é HTTP puro, sem eventos, então a tela
 * pergunta de tempos em tempos. Mantém o último dado bom enquanto recarrega ou se a rede cair,
 * para a TV nunca "piscar" nem apagar a fila por causa de uma falha passageira.
 */
export function usePainel(limite: number, intervaloMs = 5000) {
  const { estado, recarregar } = useRequisicao((signal) => obterPainel(limite, signal), [limite]);

  useEffect(() => {
    const id = setInterval(recarregar, intervaloMs);
    return () => clearInterval(id);
  }, [recarregar, intervaloMs]);

  const ultimo = useRef<Painel | undefined>(undefined);
  if (estado.status !== "erro" && estado.dados) ultimo.current = estado.dados;

  return { estado, dados: ultimo.current, recarregar };
}
