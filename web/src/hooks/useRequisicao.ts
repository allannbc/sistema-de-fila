import { useCallback, useEffect, useRef, useState, type DependencyList } from "react";
import { ApiError } from "../services/http";

/** Os três estados de qualquer carga de dados remota. */
export type Estado<T> =
  | { status: "carregando"; dados?: T } // dados = valor anterior, mantido enquanto recarrega
  | { status: "sucesso"; dados: T }
  | { status: "erro"; erro: ApiError };

/**
 * Hook genérico de leitura: executa `carregar` quando as `deps` mudam, cancela a requisição
 * anterior (evita resposta antiga sobrescrever a nova) e expõe `recarregar()` para a UI
 * se atualizar depois de criar, editar ou excluir.
 */
export function useRequisicao<T>(carregar: (signal: AbortSignal) => Promise<T>, deps: DependencyList) {
  const [estado, setEstado] = useState<Estado<T>>({ status: "carregando" });
  const [tentativa, setTentativa] = useState(0);

  const carregarRef = useRef(carregar);
  carregarRef.current = carregar;

  useEffect(() => {
    const controle = new AbortController();
    setEstado((atual) =>
      atual.status === "sucesso" ? { status: "carregando", dados: atual.dados } : { status: "carregando" },
    );

    carregarRef
      .current(controle.signal)
      .then((dados) => setEstado({ status: "sucesso", dados }))
      .catch((e: unknown) => {
        if (controle.signal.aborted) return;
        setEstado({
          status: "erro",
          erro: e instanceof ApiError ? e : new ApiError(0, "Erro inesperado.", "ERRO"),
        });
      });

    return () => controle.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tentativa]);

  const recarregar = useCallback(() => setTentativa((n) => n + 1), []);
  return { estado, recarregar };
}
