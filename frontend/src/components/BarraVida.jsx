/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Dinora Padilla
 * Tarea A6-04 · Rama: feature/a6-rpg-componentes · Fecha límite: lunes 30 de noviembre
 * Commit: "style(rpg): barra de vida con rpgui-progress"
 * ═══════════════════════════════════════════════════════════════════ */
import { useEffect, useRef } from 'react';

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

  // RPGUI arma sus piezas con JavaScript: se crea una sola vez y después solo se actualiza su valor.
  useEffect(() => {
    const barra = rpgui.current;
    if (!window.RPGUI || !barra) return;
    if (!barra.dataset.rpguitype) window.RPGUI.create(barra, 'progress');
    window.RPGUI.set_value(barra, porcentaje / 100);

    // verde = mucha vida, sin clase (dorado) = media, rojo = poca
    const relleno = barra.querySelector('.rpgui-progress-fill');
    relleno.classList.remove('green', 'red');
    if (color === 'verde') relleno.classList.add('green');
    if (color === 'rojo') relleno.classList.add('red');
  }, [porcentaje, color]);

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

