/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Dinora Padilla
 * Tarea A6-03 · Rama: feature/a6-rpg-base · Fecha límite: domingo 29 de noviembre
 * Commit: "style(rpg): botones y tarjetas con RPGUI y respaldo CSS"
 * ═══════════════════════════════════════════════════════════════════ */
// Botón reutilizable para las acciones del juego.
// Lleva las clases de RPGUI (rpgui-button) y las de B (boton, boton--variante): si RPGUI no carga,
// el botón se sigue viendo con el CSS de componentes.css.
export default function Boton({
  variante = 'principal',
  pequeno = false,
  ancho = false,
  cargando = false,
  disabled = false,
  className = '',
  children,
  type = 'button',
  ...props
}) {
  const clases = [
    'boton',
    `boton--${variante}`,
    'rpgui-button',
    variante === 'principal' && 'golden',
    pequeno && 'boton--pequeno',
    ancho && 'boton--ancho',
    className,
  ].filter(Boolean).join(' ');

  return (
    <button
      type={type}
      className={clases}
      disabled={cargando || disabled}
      aria-busy={cargando}
      {...props}
    >
      {/* RPGUI pide el texto dentro de un <p> */}
      <p>{cargando ? 'Procesando…' : children}</p>
    </button>
  );
}
