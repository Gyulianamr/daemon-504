/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Dinora Padilla
 * Tarea A6-03 · Rama: feature/a6-rpg-base · Fecha límite: domingo 29 de noviembre
 * Commit: "style(rpg): botones y tarjetas con RPGUI y respaldo CSS"
 * ═══════════════════════════════════════════════════════════════════ */

export default function Tarjeta({
  titulo,
  subtitulo,
  extra,
  destacada = false,
  children,
}) {
  return (
    <section className={`tarjeta rpgui-container ${destacada ? 'tarjeta--destacada framed-golden-2' : 'framed-golden'}`}>
      {(titulo || subtitulo || extra) && (
        <header className="tarjeta__encabezado">
          <div>
            {titulo && <h2 className="tarjeta__titulo">{titulo}</h2>}
            {subtitulo && (
              <p className="tarjeta__subtitulo">{subtitulo}</p>
            )}
          </div>

          {extra && <div className="tarjeta__extra">{extra}</div>}
        </header>
      )}

      <div className="tarjeta__contenido">
        {children}
      </div>
    </section>
  );
}
