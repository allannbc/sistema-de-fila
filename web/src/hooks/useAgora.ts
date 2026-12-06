import { useEffect, useState } from "react";

/** Devolve o instante atual, atualizado a cada `intervaloMs` (relógio da TV, tempo de espera na fila). */
export function useAgora(intervaloMs: number): number {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), intervaloMs);
    return () => clearInterval(id);
  }, [intervaloMs]);
  return agora;
}
