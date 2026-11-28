# js/servicios/

Una función por cada acción del juego. Las pantallas **nunca** llaman a `fetch` directamente: usan estas funciones, que piden la acción a la API con `api.js` y devuelven la respuesta o lanzan un `ErrorJuego` con `status` y mensaje.

Las reglas del juego ya no están aquí: se validan y calculan en el Back-End.

| Archivo | Endpoints | Responsable |
|---|---|---|
| auth.js | POST /api/acceso/registro · POST /api/acceso/iniciar-sesion | Genesis Medina |
| personaje.js | /api/personaje (POST, GET, PATCH, DELETE) | Genesis Medina |
| historial.js | GET /api/historial | Genesis Medina |
| mundo.js | GET /api/mundo/actual · POST /api/mundo/mover | Jenifer Padilla |
| exploracion.js | POST /api/exploracion | Dinora Padilla |
| combate.js | /api/encuentros/* | Luis Felipe Ortiz |
| captura.js | POST /api/encuentros/:id/capturar | Jatniel Oliva |
| equipo.js | /api/equipo (GET, PATCH, DELETE) | Jatniel Oliva |
| inventario.js | /api/inventario | Jatniel Oliva |
| tienda.js | /api/tienda · /api/santuario | Heysser Machado |
