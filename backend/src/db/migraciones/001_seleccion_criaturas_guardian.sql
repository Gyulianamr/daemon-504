ALTER TABLE encuentros
  ADD COLUMN IF NOT EXISTS criaturas_participantes INTEGER[];

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'encuentros_participantes_cantidad_chk'
      AND conrelid = 'encuentros'::regclass
  ) THEN
    ALTER TABLE encuentros
      ADD CONSTRAINT encuentros_participantes_cantidad_chk
      CHECK (
        criaturas_participantes IS NULL
        OR cardinality(criaturas_participantes) BETWEEN 1 AND 3
      );
  END IF;
END
$$;
