# public/data/

Datos fijos del juego en JSON. Son la **fuente de la semilla** del Back-End: `npm run db:preparar` los lee y los carga en la base de datos.

El Front-End ya no los lee directamente: recibe el catálogo desde `GET /api/catalogo`.

- `criaturas.json` — 21 criaturas: 3 iniciales, 13 salvajes, 4 guardianes con sello y el jefe final.
- `zonas.json` — 8 lugares: conexiones, sello requerido, pesos de eventos, tabla de apariciones, tienda y guardián.
- `objetos.json` — TamaBall, MegaBall y Curaball.
- `tipos.json` — ventajas entre tipos (×1.5).
- `eventos.json` — textos de eventos especiales.
