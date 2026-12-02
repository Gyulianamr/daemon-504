# Cambios sobre archivos de Jenifer (para hablar antes de integrar las ramas)

Estado: **pendiente de acordar con Jenifer**. Nada se ha revertido ni integrado en `develop`.

## 1. Archivos del mapa de la pantalla Progreso (tarea A6-02 de Jenifer)

`Progreso.jsx` usa `MapaMundo.jsx` y `mapaLayout.js`. El mapa interactivo `/mapa` NO los usa
(usa `mapaMundoLayout.js` y `MapaInteractivo.jsx`, de Genesis).

| Archivo | Qué se cambió | Por qué | Commits (ramas de estilo) |
|---|---|---|---|
| `js/mapaLayout.js` | Lienzo 700×270 → 1000×563 (16:9) y nuevas posiciones de las 8 zonas | Que los nodos coincidan con la ilustración del mundo | `4042b1e`, `1de7531` |
| `components/MapaMundo.jsx` | +3/−1 líneas: usa `FondoMapa` | Mostrar la ilustración en el mapa de Progreso | `4042b1e`, `1de7531` |
| `components/IconoZona.jsx` | +11/−4 líneas de ajuste de iconos | Legibilidad sobre la ilustración | `1de7531` |
| `css/mapa-mundo.css` | +97/−1 líneas de estilos | Estilo de fantasía oscura | `f4027b4`, `1de7531`, `4042b1e` |
| `components/FondoMapa.jsx` | Archivo nuevo (no existe en `develop`) | Dibuja el fondo del mapa | `1de7531`, `4042b1e` |

Si se revierten a `develop`: el mapa de Progreso vuelve al esquema original de 700×270, funcional pero con el
estilo anterior; `FondoMapa.jsx` queda sin uso; no cambia ninguna lógica, dato ni contrato.

## 2. Archivos de Jenifer tocados en la fase A (HUD y menú globales)

Rama `style/a6-hud-menu`. Autoría original de Jenifer (13-nov; `Menu.jsx` y `layout.css` ajustados por ella el 30-nov para `/progreso`).

| Archivo | Qué cambió | Se conserva |
|---|---|---|
| `components/BarraSuperior.jsx` | Nuevo marcado del HUD (placas, iconos, ranuras de sellos) | Mismos datos del `personaje` y mismo `cerrarSesion` |
| `components/Menu.jsx` | Iconos y estado activo propio con `useLocation` (Explorar activo en `/mapa`; ninguno en `/combate`) | Las 6 rutas, incluida `/progreso`; `aria-current="page"` |
| `css/layout.css` | Se quitaron las reglas de `.barra-superior*` y `.menu*` (ahora en `css/hud-menu.css`); el relleno inferior usa `--alto-menu` | `.layout*` y `.destinos*` (las usa `Destinos.jsx`) intactos |

Nota: `Menu.jsx` usa `Link` en vez de `NavLink` para poder decidir la pestaña activa en `/mapa` y `/combate`.

## 3. Decisión pendiente

¿Se mantienen los cambios de estilo sobre los archivos del mapa de Progreso o se revierten a `develop`?
Sugerencia: mantenerlos y avisar a Jenifer antes del merge.

## Unificación de estados de los mapas (`style/a6-estados-mapas` → `integracion/a7-estados-mapas`)

**Jenifer fue notificada y aceptó el cambio** (confirmado por Genesis el 2 de diciembre de 2026). Se incorporó a `integracion/a7-estados-mapas` con `cherry-pick -x` del commit `07dee3d` (original en `style/a6-estados-mapas`); todavía no está en `develop`.

Significado único en `/mapa` y en el mapa de Progreso: ★ región actual · ● desbloqueada · ✓ completada · 🔒 bloqueada.
Antes, el mapa de Progreso ponía ✓ a toda zona desbloqueada y `/mapa` reservaba ✓ para las completadas.

Una zona está «completada» solo si tiene guardián y la zona que ese guardián abre ya no está bloqueada (sello obtenido). Las zonas sin guardián (Valle del Encanto, Lago Sombrío, Ciudad Umbral) nunca aparecen completadas. No se cambió el backend ni sus estados; la regla se calcula en el cliente con los datos que ya entrega `GET /api/progreso`.

Archivos de Jenifer tocados (cambios mínimos):
- `components/IconoZona.jsx`: símbolos `desbloqueada: '●'` y `completada: '✓'`.
- `css/mapa-mundo.css`: estilos del estado `completada` (mismo verde que antes tenía «desbloqueada», con trazo más grueso) y símbolo verde compartido.
- `pages/Progreso.jsx`: solo el mapa recibe las zonas con el estado visual; el resto de la pantalla (lista de camino, objetivos, especies) no cambia.

Archivo mío: `js/mapaMundoLayout.js` (nueva función `estadosVisuales`, usada por ambos mapas; `/mapa` se comporta igual que antes).

Si se revierte: el mapa de Progreso vuelve a mostrar ✓ en toda zona desbloqueada y los dos mapas dejan de coincidir.

## Mapa interactivo de Progreso en celular (`fix/progreso-mapa-movil`)

Estado: pendiente de revisión; sin push ni merge a `develop`. **Pendiente avisar a Jenifer** (su aceptación previa cubrió solo la unificación de estados).

| Archivo | Autoría previa | Cambio |
|---|---|---|
| `frontend/src/pages/Progreso.jsx` | Jenifer (1 commit) + Gyulianamr (2) | En <768 px el bloque `.progreso__lista` muestra `MapaProgresoMovil` y, debajo, la lista de zonas plegada en `<details>` «Ver lista de zonas». |
| `frontend/src/css/progreso.css` | Jenifer | Estilos del `<details>` plegable (resumen de 44 px, foco visible, separación). |
| `frontend/src/components/PanelTerritorio.jsx` | Gyulianamr | Prop opcional `soloLectura` (por defecto `false`): oculta «Viajar», «Estás aquí» y avisos de conexión. `/mapa` no cambia. |
| `frontend/src/components/MapaProgresoMovil.jsx` | nuevo | Mapa interactivo reutilizando `MapaInteractivo`, `LeyendaMapa` y `PanelTerritorio` (panel debajo del mapa). |

Sin cambios: escritorio (≥768 px) sigue con el `MapaMundo` de Jenifer; backend, endpoints, reglas de progreso y combate intactos; sin dependencias nuevas.

## Eventos estructurados de combate (`feature/animacion-combate`)

Estado: sin push ni merge a `develop`; pendiente avisar a Jenifer.

| Archivo | Autoría previa | Cambio |
|---|---|---|
| `backend/src/services/captura.js` | Jenifer (1 commit) | Importa `emitir` y emite un evento `captura` (éxito o fallo) junto a los mensajes existentes. Fórmula, probabilidad y flujo intactos. |
| `backend/src/services/combate.js` | Dinora965, Felipe, Gyulianamr | Helper `emitir` y eventos (`ataque`, `curacion`, `huida`, `criatura_derrotada`, `entrada`, `experiencia`, `nivel`, `bytes`, `derrota_equipo`) en los puntos donde ya se produce cada resultado; `respuesta` agrega `eventos`. `mensajes`, `final` y `encuentro` no cambian. |

Prueba: `node pruebas/eventos-combate.mjs` (no escribe archivos).
| `frontend/src/pages/Combate.jsx` | Felipe (2), Genesis Medina (1), Gyulianamr (5) | Usa `useAnimacionCombate`: refs en las dos criaturas, `CapaEfectos`, `RegistroCombate` y `BotonSonido`. La acción espera a que termine la animación (los botones siguen deshabilitados) y las barras terminan en el valor del servidor. Lógica de acciones y manejo de errores sin cambios. |
| `frontend/src/css/efectos-combate.css` | nuevo | Capa de efectos, texto flotante, impacto, esfera, aura y transición de la barra RPGUI. |

Archivos nuevos: `js/combate/eventosCombate.js`, `animacionCombate.js`, `sonidoCombate.js`, `hooks/useAnimacionCombate.js`, `components/CapaEfectos.jsx`, `RegistroCombate.jsx`, `BotonSonido.jsx`. Sin dependencias nuevas; `BarraVida.jsx` (Dinora) y `TarjetaCriatura.jsx` (Jatniel) no se tocaron.

## Música ambiental y control de audio (`feature/animacion-combate`)

Estado: sin push ni merge a `develop`; pendiente avisar a Jenifer, Genesis y Gyulianamr del cambio en `App.jsx`.

| Archivo | Autoría previa | Cambio |
|---|---|---|
| `frontend/src/App.jsx` | Genesis Medina (1), Gyulianamr (2), jenifermichelpl9-hue (1) | +6 líneas: `useMusicaAmbiental()` (elige la pista según la ruta) y `<ControlAudio />` dentro de un fragmento. Rutas y pantallas sin cambios. |
| `frontend/src/js/combate/sonidoCombate.js` | esta rama (A7) | Usa el contexto y el bus de efectos compartidos (`contextoAudio.js`). `reproducirSonido`, `silenciar` y `estaSilenciado` mantienen su API. |
| `frontend/src/components/BotonSonido.jsx` | esta rama (A7) | Comparte estado con `ControlAudio`; ahora dice «Efectos». |

Archivos nuevos: `js/audio/contextoAudio.js` (AudioContext, buses y preferencias), `musicaPistas.js` (tres pistas originales: menú, exploración y combate), `musicaAmbiental.js` (motor en bucle con transiciones), `hooks/useMusicaAmbiental.js`, `components/ControlAudio.jsx`, `css/control-audio.css`.
Sin dependencias nuevas ni archivos de audio: la música se sintetiza con Web Audio. Preferencias en `localStorage`: `daemon504.musica`, `daemon504.volumen-musica`, `daemon504.volumen-efectos` y la existente `daemon504.sonido-combate`.

