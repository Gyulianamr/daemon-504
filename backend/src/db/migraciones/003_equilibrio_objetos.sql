BEGIN;

UPDATE objetos
SET descripcion = 'Esfera básica de captura. La probabilidad mejora al debilitar a la criatura.'
WHERE id = 1 AND tipo = 'captura';

UPDATE objetos
SET valor = 2, descripcion = 'Duplica la probabilidad frente a TamaBall, con un tope del 95 %. El intento puede fallar.'
WHERE id = 2 AND tipo = 'captura';

UPDATE objetos
SET descripcion = 'Recupera 20 HP o el 35 % del HP máximo redondeado, lo que sea mayor, hasta completar la vida. En combate, el rival responde.'
WHERE id = 3 AND tipo = 'curacion';

COMMIT;
