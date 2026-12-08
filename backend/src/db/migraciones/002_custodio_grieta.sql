BEGIN;

ALTER TABLE personajes ADD COLUMN aventura_completada_en TIMESTAMPTZ;
ALTER TABLE encuentros ADD COLUMN es_final BOOLEAN NOT NULL DEFAULT FALSE;

INSERT INTO criaturas (
  id, nombre, tipo, rol, hp, ataque, defensa,
  facilidad_captura, descripcion, referencia_externa
)
VALUES (
  21, 'Custodio de la Grieta', 'Roca', 'guardián',
  90, 13, 19, 0,
  'Custodia la grieta en lo profundo de la Cueva de Terror.',
  NULL
);

UPDATE personajes AS p
SET aventura_completada_en = cierre.fecha
FROM (
  SELECT personaje_id, MIN(fecha) AS fecha
  FROM historial
  WHERE tipo = 'DESBLOQUEO'
    AND texto = 'El Umbral vuelve a estar en calma. Has completado tu aventura.'
  GROUP BY personaje_id
) AS cierre
WHERE p.id = cierre.personaje_id;

-- Identifica los finales pendientes de la versión anterior sin alterar su estado.
UPDATE encuentros AS e
SET es_final = TRUE
FROM personajes AS p
WHERE p.id = e.personaje_id
  AND p.zona_actual = 'cueva'
  AND e.guardian_id = 'g4'
  AND e.rival_criatura_id = 20;

COMMIT;
