/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Jenifer Padilla
 * Tarea A6-02 · Rama: feature/a6-progreso · Fecha límite: lunes 30 de noviembre
 * Commit: "feat(progreso): mapa de zonas adaptado de A"
 * ═══════════════════════════════════════════════════════════════════ */
const SIMBOLO = { actual: '★', desbloqueada: '✓', bloqueada: '×' };

export default function IconoZona({ tipo, estado }) {
  const clase = `mapa__icono mapa__icono--${estado}`;
  return (
    <>
      {tipo === 'localidad' ? (
        <rect className={clase} x={-16} y={-16} width={32} height={32} rx={6} />
      ) : (
        <circle className={clase} r={18} />
      )}
      <text className="mapa__simbolo" textAnchor="middle" dominantBaseline="central">
        {SIMBOLO[estado]}
      </text>
    </>
  );
}