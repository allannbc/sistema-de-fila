import { NavLink, Outlet } from "react-router-dom";

// Moldura comum a todas as páginas. <Outlet /> é onde o roteador encaixa a página atual.
export function Layout() {
  return (
    <>
      <header className="topo">
        <div className="container topo__interno">
          <p className="marca">
            <span aria-hidden="true">🎫</span> Sistema de Fila
          </p>
          <nav aria-label="Navegação principal">
            <NavLink to="/painel">Painel</NavLink>
            <NavLink to="/senhas" end>
              Senhas
            </NavLink>
            <NavLink to="/senhas/nova">Nova senha</NavLink>
            <NavLink to="/relatorios">Relatórios</NavLink>
            <NavLink to="/quiosque" target="_blank">
              Quiosque
            </NavLink>
            <NavLink to="/tv" target="_blank">
              TV
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
