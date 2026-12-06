import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { numero } from "../utils/formatar";

// Gráfico de linhas em SVG puro (sem bibliotecas), portado de js/ui/graficoLinhas.js:
// eixo de tempo real, linha-guia + tooltip (mouse, toque e teclado) e redesenho ao mudar a largura.

export interface Serie {
  chave: string;
  nome: string;
  cor: string;
}
export interface Ponto {
  data: string; // AAAA-MM-DD
  exemplo: boolean;
  valores: Record<string, number>;
}

const MARGEM = { topo: 16, direita: 20, base: 32, esquerda: 44 };
const ESPACO_MIN_ROTULO = 60;

const dia = (chave: string) => {
  const [a, m, d] = chave.split("-").map(Number);
  return Date.UTC(a, m - 1, d) / 86_400_000;
};
const dataCurta = (chave: string) => `${chave.slice(8, 10)}/${chave.slice(5, 7)}`;
const dataLonga = (chave: string) => `${chave.slice(8, 10)}/${chave.slice(5, 7)}/${chave.slice(0, 4)}`;

// Escolhe um passo "redondo" (1, 2, 5 × 10^k) e arredonda o máximo para cima.
function escalaBonita(max: number, alvo = 4) {
  if (max <= 0) return { passo: 1, yMax: 4 };
  const bruto = max / alvo;
  const pot = 10 ** Math.floor(Math.log10(bruto));
  const f = bruto / pot;
  const bonito = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
  const passo = Math.max(1, bonito * pot);
  return { passo, yMax: Math.ceil(max / passo) * passo };
}

export function LegendaGrafico({ series }: { series: Serie[] }) {
  return (
    <div className="chart-legend">
      {series.map((s) => (
        <span key={s.chave} className="chart-legend__item">
          <span className="chart-key" style={{ borderTopColor: s.cor }} aria-hidden="true" />
          <span>{s.nome}</span>
        </span>
      ))}
    </div>
  );
}

interface GraficoProps {
  pontos: Ponto[];
  series: Serie[];
  rotuloAria: string;
  textoVazio: string;
}

export function GraficoLinhas({ pontos, series, rotuloAria, textoVazio }: GraficoProps) {
  const figura = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const dica = useRef<HTMLDivElement>(null);
  const [largura, setLargura] = useState(600);
  const [ativo, setAtivo] = useState<number | null>(null);
  const [esquerdaDica, setEsquerdaDica] = useState(0);

  // acompanha a largura do contêiner (equivale ao ResizeObserver do original)
  useEffect(() => {
    const el = figura.current;
    if (!el) return;
    const medir = () => setLargura(Math.max(280, Math.floor(el.clientWidth) || 600));
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const altura = largura < 520 ? 260 : 320;
  const innerW = largura - MARGEM.esquerda - MARGEM.direita;
  const innerH = altura - MARGEM.topo - MARGEM.base;
  const n = pontos.length;

  const geometria = useMemo(() => {
    const dias = pontos.map((p) => dia(p.data));
    const x = (i: number) =>
      n === 1 ? MARGEM.esquerda + innerW / 2 : MARGEM.esquerda + ((dias[i] - dias[0]) / (dias[n - 1] - dias[0])) * innerW;
    const maximo = Math.max(0, ...pontos.flatMap((p) => series.map((s) => p.valores[s.chave])));
    const { passo, yMax } = escalaBonita(maximo);
    const y = (v: number) => MARGEM.topo + innerH - (v / yMax) * innerH;
    return { x, y, passo, yMax };
  }, [pontos, series, n, innerW, innerH]);
  const { x, y, passo, yMax } = geometria;

  // dados novos: some com a seleção anterior
  useEffect(() => setAtivo(null), [pontos]);

  // posiciona o tooltip sem sair do gráfico
  useLayoutEffect(() => {
    if (ativo === null || !dica.current) return;
    const px = x(ativo);
    const tw = dica.current.offsetWidth;
    let esq = px + 14;
    if (esq + tw > largura - 4) esq = px - 14 - tw;
    setEsquerdaDica(Math.max(4, esq));
  }, [ativo, x, largura]);

  if (n === 0) return <figure className="chart" ref={figura}><p className="report-meta">{textoVazio}</p></figure>;

  const maisProximo = (clientX: number) => {
    const rect = svgRef.current!.getBoundingClientRect();
    const px = (clientX - rect.left) * (largura / rect.width);
    let melhor = 0;
    for (let i = 1; i < n; i++) if (Math.abs(x(i) - px) < Math.abs(x(melhor) - px)) melhor = i;
    return melhor;
  };

  const aoTeclar = (e: KeyboardEvent) => {
    const movimentos: Record<string, () => number> = {
      ArrowRight: () => Math.min(n - 1, (ativo ?? -1) + 1),
      ArrowLeft: () => Math.max(0, (ativo ?? n) - 1),
      Home: () => 0,
      End: () => n - 1,
    };
    if (e.key === "Escape") return setAtivo(null);
    if (movimentos[e.key]) {
      e.preventDefault();
      setAtivo(movimentos[e.key]());
    }
  };

  const ticksY: number[] = [];
  for (let v = 0; v <= yMax; v += passo) ticksY.push(v);

  const rotulosX: number[] = [];
  let ultimoX = -Infinity;
  for (let i = 0; i < n; i++) {
    if (x(i) - ultimoX < ESPACO_MIN_ROTULO) continue;
    ultimoX = x(i);
    rotulosX.push(i);
  }

  const pontoAtivo = ativo === null ? null : pontos[ativo];
  const pontosMarcados = n === 1 ? [0] : [n - 1]; // marcador no último ponto (ou no único)

  return (
    <figure className="chart" ref={figura}>
      <svg
        ref={svgRef}
        width={largura}
        height={altura}
        viewBox={`0 0 ${largura} ${altura}`}
        role="img"
        aria-label={rotuloAria}
        tabIndex={0}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible") && ativo === null) setAtivo(n - 1);
        }}
        onBlur={() => setAtivo(null)}
        onKeyDown={aoTeclar}
      >
        {ticksY.map((v) => (
          <g key={v}>
            <line className="chart__grid" x1={MARGEM.esquerda} x2={largura - MARGEM.direita} y1={y(v)} y2={y(v)} />
            <text className="chart__tick" x={MARGEM.esquerda - 8} y={y(v) + 4} textAnchor="end">
              {numero(v)}
            </text>
          </g>
        ))}
        {rotulosX.map((i) => (
          <text key={pontos[i].data} className="chart__tick" x={x(i)} y={altura - 10} textAnchor="middle">
            {dataCurta(pontos[i].data)}
          </text>
        ))}
        {series.map((s) => (
          <path
            key={s.chave}
            className="chart__line"
            style={{ stroke: s.cor }}
            d={pontos.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.valores[s.chave]).toFixed(1)}`).join(" ")}
          />
        ))}
        {series.flatMap((s) =>
          pontosMarcados.map((i) => (
            <circle key={`${s.chave}-${i}`} className="chart__dot" style={{ fill: s.cor }} cx={x(i)} cy={y(pontos[i].valores[s.chave])} r={5} />
          )),
        )}
        {ativo !== null && pontoAtivo && (
          <>
            <line className="chart__cross" x1={x(ativo)} x2={x(ativo)} y1={MARGEM.topo} y2={MARGEM.topo + innerH} />
            {series.map((s) => (
              <circle key={s.chave} className="chart__dot" style={{ fill: s.cor }} cx={x(ativo)} cy={y(pontoAtivo.valores[s.chave])} r={5} />
            ))}
          </>
        )}
        <rect
          className="chart__overlay"
          x={0}
          y={0}
          width={largura}
          height={altura}
          onPointerMove={(e: PointerEvent) => setAtivo(maisProximo(e.clientX))}
          onPointerDown={(e: PointerEvent) => setAtivo(maisProximo(e.clientX))}
          onPointerLeave={(e: PointerEvent) => {
            if (e.pointerType === "mouse") setAtivo(null);
          }}
        />
      </svg>

      {pontoAtivo && (
        <div className="chart__tooltip" ref={dica} style={{ left: esquerdaDica, top: MARGEM.topo }}>
          <div className="chart__tip-title">
            {dataLonga(pontoAtivo.data)}
            {pontoAtivo.exemplo ? " (exemplo)" : ""}
          </div>
          {series.map((s) => (
            <div key={s.chave} className="chart__tip-row">
              <span className="chart-key" style={{ borderTopColor: s.cor }} />
              <strong>{numero(pontoAtivo.valores[s.chave])}</strong>
              <span className="chart__tip-name">{s.nome}</span>
            </div>
          ))}
        </div>
      )}

      <p className="visually-hidden" aria-live="polite">
        {pontoAtivo && `${dataLonga(pontoAtivo.data)}: ${series.map((s) => `${s.nome} ${numero(pontoAtivo.valores[s.chave])}`).join(", ")}`}
      </p>
    </figure>
  );
}
