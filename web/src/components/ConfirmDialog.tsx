import { useEffect, useRef } from "react";
import { Botao } from "./Botao";

interface ConfirmDialogProps {
  aberto: boolean;
  titulo: string;
  mensagem: string;
  textoConfirmar?: string;
  carregando?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}

// Usa o <dialog> nativo: o navegador cuida do foco, do fundo bloqueado e da tecla Esc.
export function ConfirmDialog({
  aberto,
  titulo,
  mensagem,
  textoConfirmar = "Confirmar",
  carregando = false,
  onConfirmar,
  onCancelar,
}: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (aberto && !dialog.open) dialog.showModal();
    if (!aberto && dialog.open) dialog.close();
  }, [aberto]);

  return (
    <dialog
      ref={ref}
      className="dialogo"
      aria-labelledby="dialogo-titulo"
      onCancel={(e) => {
        e.preventDefault(); // Esc: quem decide fechar é o pai (via `aberto`)
        if (!carregando) onCancelar();
      }}
    >
      <h2 id="dialogo-titulo">{titulo}</h2>
      <p>{mensagem}</p>
      <div className="dialogo__acoes">
        <Botao onClick={onCancelar} disabled={carregando}>
          Cancelar
        </Botao>
        <Botao variante="perigo" onClick={onConfirmar} carregando={carregando}>
          {textoConfirmar}
        </Botao>
      </div>
    </dialog>
  );
}
