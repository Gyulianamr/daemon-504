# Cambios sobre archivos de Jenifer (para hablar antes de integrar las ramas)

Estado: **pendiente de acordar con Jenifer**. Nada se ha revertido ni integrado en `develop`.

## 1. Archivos del mapa de la pantalla Progreso (tarea A6-02 de Jenifer)

`Progreso.jsx` usa `MapaMundo.jsx` y `mapaLayout.js`. El mapa interactivo `/mapa` NO los usa
(usa `mapaMundoLayout.js` y `MapaInteractivo.jsx`, de Genesis).

| Archivo | Qué se cambió | Por qué | Commits en `integracion/a6-estilo` |
|---|---|---|---|
| `js/mapaLayout.js` | Lienzo 700×270 → 1000×563 (16:9) y nuevas posiciones de las 8 zonas | Que los nodos coincidan con la ilustración del mundo | `a8262b1` |
| `components/MapaMundo.jsx` | +3/−1 líneas: usa `FondoMapa` | Mostrar la ilustración en el mapa de Progreso | `d1394f6`, `a8262b1` |
| `components/IconoZona.jsx` | +11/−4 líneas de ajuste de iconos | Legibilidad sobre la ilustración | `d1394f6` |
| `css/mapa-mundo.css` | +97/−1 líneas de estilos | Estilo de fantasía oscura | `632412c`, `d1394f6`, `a8262b1` |
| `components/FondoMapa.jsx` | Archivo nuevo (no existe en `develop`) | Dibuja el fondo del mapa | `d1394f6`, `a8262b1` |

Los hashes son los de `integracion/a6-estilo`. Esos commits son copias (`cherry-pick -x`) de los de las ramas de estilo locales, que no se publican;
la equivalencia se verificó con el identificador de parche (`git patch-id`, idéntico en cada par) y con la línea `(cherry picked from commit …)` de cada commit:

| En la integración | Original en la rama de estilo local |
|---|---|
| `632412c` | `f4027b4` |
| `d1394f6` | `1de7531` |
| `a8262b1` | `4042b1e` |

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
