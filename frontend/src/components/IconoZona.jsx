/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Jenifer Padilla
 * Tarea A6-02 · Rama: feature/a6-progreso · Fecha límite: lunes 30 de noviembre
 * Commit: "feat(progreso): mapa de zonas adaptado de A"
 * ═══════════════════════════════════════════════════════════════════ */
const SIMBOLO = { actual: '★', desbloqueada: '●', completada: '✓' };

export default function IconoZona({ tipo, estado }) {
  const clase = `mapa__icono mapa__icono--${estado}`;
  return (
    <>
      {tipo === 'localidad' ? (
        <rect className={clase} x={-16} y={-16} width={32} height={32} rx={6} />
      ) : (
        <circle className={clase} r={18} />
      )}
      {estado === 'bloqueada' ? (
        <g className="mapa__candado">
          <path d="M-4 -1 V-4 a4 4 0 0 1 8 0 V-1" />
          <rect x={-6} y={-1} width={12} height={9} />
        </g>
      ) : (
        <text className="mapa__simbolo" textAnchor="middle" dominantBaseline="central">
          {SIMBOLO[estado]}
        </text>
      )}
    </>
  );
}