// Disposición de la «Ruta del mundo» (esquema de Explorar). Solo guarda DÓNDE se dibuja cada
// región: los estados y las conexiones salen de mapaMundoLayout.js (construirTerritorios y
// construirCaminos), que a su vez usan el catálogo y el progreso reales.
// Dos esquemas: horizontal (pantallas anchas) y vertical (celular), para verlo completo sin scroll.

export const HORIZONTAL = {
  ancho: 800,
  alto: 230,
  radio: 16,
  etiquetas: 'arriba-abajo',
  posiciones: {
    valle: { x: 70, y: 70 },
    pradera: { x: 200, y: 70 },
    bosque: { x: 330, y: 70 },
    montana: { x: 470, y: 70 },
    oscura: { x: 600, y: 70 },
    cueva: { x: 730, y: 70 },
    lago: { x: 200, y: 165 },
    umbral: { x: 335, y: 165 },
  },
};

export const VERTICAL = {
  ancho: 360,
  alto: 540,
  radio: 16,
  etiquetas: 'derecha',
  posiciones: {
    valle: { x: 44, y: 40 },
    pradera: { x: 44, y: 130 },
    lago: { x: 220, y: 130 },
    bosque: { x: 44, y: 220 },
    umbral: { x: 220, y: 220 },
    montana: { x: 130, y: 310 },
    oscura: { x: 130, y: 400 },
    cueva: { x: 130, y: 490 },
  },
};

// Parte el nombre en líneas de poco ancho para que no se salga del esquema.
export function partirNombre(nombre, maximo = 13) {
  const palabras = nombre.split(' ');
  const lineas = [];
  let actual = '';
  for (const palabra of palabras) {
    if (actual && `${actual} ${palabra}`.length > maximo) {
      lineas.push(actual);
      actual = palabra;
    } else {
      actual = actual ? `${actual} ${palabra}` : palabra;
    }
  }
  if (actual) lineas.push(actual);
  return lineas;
}
