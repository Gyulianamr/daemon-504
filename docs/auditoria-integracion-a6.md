# Auditoría de la rama `integracion/a6-estilo`

Fecha: 2026-12-01. Base: `origin/develop` (`c82ee5c`). Solo local: sin push, sin merge a `develop`, sin borrar ramas.
Las pruebas se hicieron con el frontend de la rama (build contra la API real), el backend sin cambios y la base preparada con `npm run db:preparar`.

> **Aclaración:** `npm run pruebas` **no está disponible en `integracion/a6-estilo`**. El script (`backend/pruebas/ejecutar-pruebas.mjs`) y la entrada `pruebas` de `backend/package.json` los añade el commit `c6f01d7`, excluido a propósito de esta integración. Las pruebas del script que se citan abajo se ejecutaron con una copia de ese script, fuera de la rama, contra un backend idéntico al de `origin/develop`. Desde esta rama no se pueden reproducir con `npm run pruebas`.
Resoluciones revisadas: 360, 390, 820 y 1366 px.

## Resultado

| # | Comprobación | Resultado |
|---|--------------|-----------|
| 1 | 12 imágenes (3 objetos PNG, 8 zonas WebP, 1 mapa WebP) | Presentes, decodifican, responden 200 con el tipo correcto. Objetos con transparencia real (RGBA), sin deformar. |
| 2 | Rutas y navegación | Menú (Equipo, Inventario, Tienda, Historial, Progreso, Explorar) lleva a su ruta y marca la pestaña activa. «Ver mapa del mundo» abre `/mapa` con Explorar activo. Sin sesión, las rutas protegidas vuelven al acceso. `/no-existe` muestra la página 404. Sin scroll horizontal ni errores JS. |
| 3 | Mapa nuevo y mapa de Progreso | Conviven. `/mapa` usa el mapa interactivo con panel; Progreso conserva su mapa en ≥768 px y la lista en móvil. Recargar `/progreso` mantiene la sesión. |
| 4 | Lógica de Inventario, Tienda, Catálogo y Combate | Sin cambios. Comprar: 200, Bytes 650→550, TamaBall 4→5. Usar Curaball con vida completa: 409 (esperado). Catálogo: 3 imágenes. Combate: cada esfera muestra su imagen, un clic envía `POST /api/encuentros/{id}/capturar` (200), el resultado lo decide el servidor y TamaBall baja de 5 a 4. |
| 5 | Cambios de `c82ee5c` | Intactos: `CrearPersonaje.jsx`, `Progreso.jsx` y `kong/kong.yml.plantilla` sin diferencias respecto a `c82ee5c`. |
| 6 | Archivos temporales y cambios accidentales | Sin archivos temporales ni rastreados no deseados. `backend/`, `kong/` y los `package*.json` sin diferencias contra `origin/develop`. `c6f01d7` y `dbafce6` no están en la rama. |
| 7 | `docs/avance5/` | Sin modificar (mismo contenido y fecha antes y después). Sigue sin seguimiento. |

## Pruebas del script (copia de `ejecutar-pruebas.mjs` de `c6f01d7`, no incluido en esta rama; servidor recién iniciado, límite por defecto)

48 ✔ · 2 ✘ · 13 manuales.

- **4.7: FALLA.** Sin investigar. Causa probable: el script envía un GET con cuerpo (defecto del script). Pendiente.
- **4.11: FALLA.** Sin investigar. Causa probable: el caso 2.8 deja un combate pendiente y el servidor responde 409. Pendiente.
- **5.7: pasa.**
- **7.1: pasa** con la configuración correcta (límite por defecto de 20): primer 429 en el intento 13 de la ronda.
- ESLint y `npm run build`: sin errores.

## Observaciones (no se corrigieron)

1. **Marca ✓ distinta en los dos mapas.** El mapa de Progreso (código de Jenifer) pone ✓ a toda zona desbloqueada; `/mapa` reserva ✓ para zonas completadas (sello obtenido). Con la misma partida, Progreso muestra ✓ en Valle, Pradera, Lago y Umbral, y `/mapa` solo en Pradera. Es visual; no cambia reglas. **Estado:** la unificación está resuelta en la rama aparte `style/a6-estados-mapas` (`07dee3d`), que **no forma parte de `integracion/a6-estilo`** (verificado: `07dee3d` no es ancestro de la integración). En esta rama el desajuste sigue presente hasta que se integre esa rama, previo aviso a Jenifer.
2. **Cambios sobre archivos de Jenifer:** conservados; documentados en `docs/cambios-sobre-archivos-de-jenifer.md`. Avisarle antes del merge.
3. **`fix/a6-mapa-movil` (`81d4cf4`):** no integrada; la rama se conserva.
4. Combate: la captura es inmediata al pulsar una esfera (sin preselección), según lo acordado.
5. No probado en un celular real ni un combate completo de varios turnos.
6. Los resultados de las pruebas vienen de una copia de la base y el servidor fuera de tu máquina, y de una copia del script que no está en esta rama (ver la aclaración al inicio); conviene repetirlos en tu entorno, desde una rama que incluya `c6f01d7`, antes de publicar.
