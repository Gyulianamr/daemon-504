/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Genesis Medina
 * Tarea A6-01 · Rama: feature/a6-progreso-api · Fecha límite: domingo 29 de noviembre
 * Commit: "feat(progreso): modelo del registro de especies"
 * ═══════════════════════════════════════════════════════════════════ */
// Acceso a la tabla especies_vistas: qué especies ha visto y capturado cada personaje.

// La especie apareció en un encuentro. Si ya estaba registrada, no cambia nada.
export async function marcarVista(db, personajeId, criaturaId) {
  await db.query(
    'INSERT INTO especies_vistas (personaje_id, criatura_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [personajeId, criaturaId],
  );
}

// La especie se unió al jugador (inicial o captura). Queda capturada aunque después la libere.
export async function marcarCapturada(db, personajeId, criaturaId) {
  await db.query(
    `INSERT INTO especies_vistas (personaje_id, criatura_id, capturada) VALUES ($1, $2, true)
     ON CONFLICT (personaje_id, criatura_id) DO UPDATE SET capturada = true`,
    [personajeId, criaturaId],
  );
}

// Devuelve { criaturaId: capturada } con las especies registradas.
export async function listar(db, personajeId) {
  const { rows } = await db.query(
    'SELECT criatura_id AS "criaturaId", capturada FROM especies_vistas WHERE personaje_id = $1',
    [personajeId],
  );
  return Object.fromEntries(rows.map((r) => [r.criaturaId, r.capturada]));
}
