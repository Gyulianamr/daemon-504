export const DESAFIO_FINAL = Object.freeze({
  zonaId: 'cueva',
  criaturaId: 21,
  nivel: 15,
  sellos: Object.freeze(['g1', 'g2', 'g3', 'g4']),
});

export const tieneSellosFinales = (sellos) =>
  DESAFIO_FINAL.sellos.every((sello) => sellos.includes(sello));
