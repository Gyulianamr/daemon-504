# public/data/

Datos fijos del juego en JSON. Son la **fuente de la semilla** del Back-End: `npm run db:preparar` los lee y los carga en la base de datos.

El Front-End ya no los lee directamente: recibe el catálogo desde `GET /api/catalogo`.

- `criaturas.json` — 20 criaturas: 3 iniciales, 13 salvajes y 4 guardianes.
- `zonas.json` — 8 lugares: conexiones, sello requerido, pesos de eventos, tabla de apariciones, tienda y guardián.
- `objetos.json` — TamaBall, MegaBall y Curaball.
- `tipos.json` — ventajas entre tipos (×1.5).
- `eventos.json` — textos de eventos especiales.
- `partida-demo.json` — partida de la cuenta de prueba.
