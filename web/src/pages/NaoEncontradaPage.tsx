import { Link } from "react-router-dom";
import { Cartao } from "../components/Cartao";
import { EstadoVazio } from "../components/Estados";

export function NaoEncontradaPage() {
  return (
    <Cartao>
      <EstadoVazio titulo="Página não encontrada">
        <Link className="btn btn--secondary" to="/senhas">
          Ir para a lista de senhas
        </Link>
      </EstadoVazio>
    </Cartao>
  );
}
