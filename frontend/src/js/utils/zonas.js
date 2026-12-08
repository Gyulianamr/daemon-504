// Lista blanca de zonas con imagen de fondo en /img/zonas/<id>.webp.
export const ZONAS_CON_IMAGEN = [
  'valle',
  'pradera',
  'lago',
  'bosque',
  'umbral',
  'montana',
  'oscura',
  'cueva',
];

// Devuelve la URL de la imagen de la zona, o null si el id no es conocido.
export function imagenZona(zonaId) {
  return ZONAS_CON_IMAGEN.includes(zonaId) ? `/img/zonas/${zonaId}.webp` : null;
}

// Style con la variable CSS --zona-img; si el id no es válido no se define y el CSS usa su respaldo.
export function estiloFondoZona(zonaId) {
  const url = imagenZona(zonaId);
  return url ? { '--zona-img': `url(${url})` } : undefined;
}
