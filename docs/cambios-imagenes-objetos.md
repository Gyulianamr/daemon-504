# Imágenes de objetos (rama `style/a6-imagenes-objetos`)

Las imágenes se relacionan con los objetos por **id del catálogo**: `1.png` = TamaBall, `2.png` = MegaBall, `3.png` = Curaball
(`frontend/public/img/objetos/`). Son PNG con transparencia real, sin fondo crema. TamaBall no se amplió: se usa a su resolución
original (el original era de 200×200 px).

Componente reutilizable: `components/ImagenObjeto.jsx` (props `id`, `tamano` = `sm|md|lg`). Si falta la imagen muestra la ranura con un icono genérico.

## Archivos de otros integrantes tocados (cambio mínimo: solo se añade la imagen, sin tocar su lógica)

| Archivo | Autoría (según `git log develop`) | Qué se añadió |
|---|---|---|
| `components/CatalogoObjetos.jsx` | Jenifer | `<ImagenObjeto tamano="lg">` en cada tarjeta del catálogo |
| `pages/Inventario.jsx` | Genesis, Jatniel, Jenifer, Gyulianamr | Imagen junto al nombre; el nombre y el contenido se envolvieron en `div.objeto-fila` |
| `pages/Tienda.jsx` | Genesis, Gyulianamr | Imagen junto al nombre del producto; mismo envoltorio `div.objeto-fila` |
| `components/AccionesCaptura.jsx` | Gyulianamr, Jatniel | Imagen dentro de cada botón de captura; el texto del botón y el `onClick` no cambian |

`pages/Combate.jsx` no se modificó. No se tocó el backend, ningún contrato de API ni las reglas de negocio.
