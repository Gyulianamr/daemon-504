# js/

Lógica que no es pantalla.

- `api.js` — cliente de la API: dirección, JSON, token de sesión (`Authorization: Bearer`) y errores con código HTTP.
- `datos.js` — catálogo del juego, pedido una sola vez a `GET /api/catalogo`.
- `servicios/` — una función por cada acción del juego; cada una llama a su endpoint.
- `sesion/SesionContext.jsx` — usuario, token y personaje actuales.
- `utils/useCargar.js` — hook para pedir datos con estado de carga y error.
