// Decoración del mapa hecha con formas SVG simples (árboles, montañas, lago, ruinas).
// Es solo ambiente: no tiene nombres, rutas ni marcadores, y va detrás de los nodos.
function Arbol({ x, y }) {
  return (
    <g className="fondo__arbol">
      <polygon points={`${x},${y - 14} ${x - 6},${y - 4} ${x + 6},${y - 4}`} />
      <polygon points={`${x},${y - 8} ${x - 8},${y + 2} ${x + 8},${y + 2}`} />
      <rect x={x - 1} y={y + 2} width={2} height={3} className="fondo__tronco" />
    </g>
  );
}

function ArbolSeco({ x, y }) {
  return (
    <path
      className="fondo__seco"
      d={`M${x} ${y} v-16 M${x} ${y - 9} l-6 -6 M${x} ${y - 12} l5 -5 M${x} ${y - 5} l5 -4`}
    />
  );
}

function Montana({ x, y, w }) {
  const cima = `${x - w * 0.3},${y - w * 0.8} ${x - w * 0.45},${y - w * 0.5} ${x - w * 0.15},${y - w * 0.5}`;
  return (
    <g>
      <polygon
        className="fondo__montana"
        points={`${x - w},${y} ${x - w * 0.3},${y - w * 0.8} ${x},${y - w * 0.4} ${x + w * 0.4},${y - w} ${x + w},${y}`}
      />
      <polygon className="fondo__nieve" points={cima} />
    </g>
  );
}

function Hierba({ x, y }) {
  return <path className="fondo__hierba" d={`M${x} ${y} l-2 -6 M${x + 3} ${y} l0 -8 M${x + 6} ${y} l2 -6`} />;
}

export default function FondoMapa() {
  return (
    <g className="mapa__fondo" aria-hidden="true">
      {/* Lago */}
      <ellipse className="fondo__lago" cx={85} cy={225} rx={42} ry={17} />
      <ellipse className="fondo__lago-brillo" cx={78} cy={222} rx={14} ry={3} />

      {/* Pradera */}
      <Hierba x={215} y={42} />
      <Hierba x={232} y={66} />
      <Hierba x={118} y={88} />
      <Hierba x={130} y={104} />

      {/* Bosque */}
      <Arbol x={330} y={58} />
      <Arbol x={346} y={46} />
      <Arbol x={360} y={64} />
      <Arbol x={342} y={80} />
      <Arbol x={30} y={22} />
      <Arbol x={52} y={16} />
      <Arbol x={236} y={14} />

      {/* Montañas */}
      <Montana x={432} y={104} w={30} />
      <Montana x={474} y={100} w={22} />

      {/* Tierras oscuras */}
      <ArbolSeco x={500} y={104} />
      <ArbolSeco x={546} y={98} />
      <ArbolSeco x={524} y={86} />

      {/* Cueva */}
      <path className="fondo__roca" d="M628 232 q0 -34 32 -34 q32 0 32 34 z" />
      <path className="fondo__roca-oscura" d="M650 232 q0 -16 10 -16 q10 0 10 16 z" />

      {/* Ruinas del Umbral */}
      <rect className="fondo__ruina" x={346} y={206} width={5} height={16} />
      <rect className="fondo__ruina" x={360} y={210} width={5} height={12} />
      <rect className="fondo__ruina" x={374} y={204} width={5} height={18} />

      {/* Casitas del Valle */}
      <rect className="fondo__casa" x={22} y={92} width={10} height={8} />
      <polygon className="fondo__techo" points="20,92 27,85 34,92" />
      <rect className="fondo__casa" x={40} y={96} width={8} height={7} />
      <polygon className="fondo__techo" points="38,96 44,90 50,96" />
    </g>
  );
}
