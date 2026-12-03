/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Dinora Padilla
 * Tarea A6-04 · Rama: feature/a6-rpg-componentes · Fecha límite: lunes 30 de noviembre
 * Commit: "style(rpg): barra de vida con rpgui-progress"
 * ═══════════════════════════════════════════════════════════════════ */
import { useRef } from 'react';
import useRpguiProgress from '../hooks/useRpguiProgress.js';

// Barra de vida. Con RPGUI se dibuja con rpgui-progress; sin RPGUI, con el relleno de CSS de B.
export default function BarraVida({ vida, vidaMax }) {
  const rpgui = useRef(null);
  const porcentaje = vidaMax > 0
    ? Math.min(100, Math.max(0, (vida / vidaMax) * 100))
    : 0;

  let color = 'verde';

  if (porcentaje <= 20) {
    color = 'rojo';
  } else if (porcentaje <= 50) {
    color = 'amarillo';
  }

  const colorRpgui = color === 'verde' ? 'green' : color === 'rojo' ? 'red' : null;
  useRpguiProgress(rpgui, porcentaje / 100, colorRpgui);

  return (
    <div
      className="barra-vida"
      role="progressbar"
      aria-valuenow={vida}
      aria-valuemin={0}
      aria-valuemax={vidaMax}
      aria-label="Vida de la criatura"
    >
      {/* Respaldo: el relleno de CSS de B (se oculta cuando RPGUI está cargado) */}
      <div
        className="barra-vida__relleno"
        style={{ width: `${porcentaje}%` }}
        data-color={color}
      />

      <div ref={rpgui} className="rpgui-progress barra-vida__rpgui" />

      <span className="barra-vida__texto">
        {vida} / {vidaMax} HP
      </span>
    </div>
  );
}

