import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ActionDispatch,
  type ReactNode,
} from "react";

// ESTADO GLOBAL: avisos ("senha criada", "erro ao excluir") precisam aparecer em qualquer tela
// e sobreviver à troca de página. Por isso ficam num Context + useReducer, e não em uma página.

type TipoToast = "sucesso" | "erro" | "info";
interface Toast {
  id: number;
  tipo: TipoToast;
  texto: string;
}

type Acao = { tipo: "adicionar"; toast: Toast } | { tipo: "remover"; id: number };

function reducer(toasts: Toast[], acao: Acao): Toast[] {
  switch (acao.tipo) {
    case "adicionar":
      return [...toasts, acao.toast];
    case "remover":
      return toasts.filter((t) => t.id !== acao.id);
  }
}

interface Avisos {
  sucesso: (texto: string) => void;
  erro: (texto: string) => void;
  info: (texto: string) => void;
}

const ToastContext = createContext<Avisos | null>(null);
let proximoId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, dispatch] = useReducer(reducer, []);

  const adicionar = useCallback(
    (tipo: TipoToast, texto: string) => dispatch({ tipo: "adicionar", toast: { id: proximoId++, tipo, texto } }),
    [],
  );
  const avisos = useMemo<Avisos>(
    () => ({
      sucesso: (t) => adicionar("sucesso", t),
      erro: (t) => adicionar("erro", t),
      info: (t) => adicionar("info", t),
    }),
    [adicionar],
  );

  return (
    <ToastContext.Provider value={avisos}>
      {children}
      <div className="toasts" role="region" aria-label="Avisos" aria-live="polite">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} dispatch={dispatch} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, dispatch }: { toast: Toast; dispatch: ActionDispatch<[Acao]> }) {
  const fechar = () => dispatch({ tipo: "remover", id: toast.id });

  useEffect(() => {
    const t = setTimeout(() => dispatch({ tipo: "remover", id: toast.id }), toast.tipo === "erro" ? 7000 : 4000);
    return () => clearTimeout(t);
  }, [toast.id, toast.tipo, dispatch]);

  return (
    <div className={`toast toast--${toast.tipo}`} role={toast.tipo === "erro" ? "alert" : "status"}>
      <span>{toast.texto}</span>
      <button type="button" className="toast__fechar" onClick={fechar} aria-label="Fechar aviso">
        ×
      </button>
    </div>
  );
}

/** Hook de uso: `const avisos = useAvisos(); avisos.sucesso("Salvo!")`. */
export function useAvisos(): Avisos {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useAvisos deve ser usado dentro de <ToastProvider>.");
  return ctx;
}
