import { useEffect } from "react";
import { Outlet } from "react-router-dom";

/** Moldura das telas voltadas ao público (quiosque e TV): sem menu, só o tema público. */
export function LayoutPublico({ tela }: { tela: "quiosque" | "tv" }) {
  useEffect(() => {
    document.body.classList.add("theme-public");
    return () => document.body.classList.remove("theme-public");
  }, []);

  return tela === "quiosque" ? (
    <div className="public-container">
      <Outlet />
    </div>
  ) : (
    <Outlet />
  );
}
