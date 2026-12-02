// Animaciones del combate con la Web Animations API. Solo representan lo que el servidor ya decidió.
// Con prefers-reduced-motion no hay desplazamientos ni destellos: solo cambios de opacidad y pausas cortas.

export const reducido = () =>
  typeof window !== 'undefined'
  && typeof window.matchMedia === 'function'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const esperar = (ms) => new Promise((resolver) => { setTimeout(resolver, ms); });

// Anima un elemento y devuelve una promesa que se cumple al terminar (o enseguida si no se puede).
function animar(el, frames, opciones = {}) {
  if (!el || typeof el.animate !== 'function') return Promise.resolve();
  const animacion = el.animate(frames, { easing: 'ease-out', ...opciones });
  return animacion.finished.catch(() => {});
}

export function centro(el, capa) {
  const a = el.getBoundingClientRect();
  const c = capa.getBoundingClientRect();
  return { x: a.left - c.left + a.width / 2, y: a.top - c.top + a.height / 2 };
}

const CENTRADO = (extra = '') => `translate(-50%, -50%) ${extra}`.trim();

function crear(capa, clase, texto, punto) {
  const el = document.createElement('div');
  el.className = `efecto ${clase}`;
  if (texto) el.textContent = texto;
  el.style.left = `${punto.x}px`;
  el.style.top = `${punto.y}px`;
  capa.appendChild(el);
  return el;
}

const efimero = (el, frames, opciones) => animar(el, frames, opciones).then(() => el.remove());

// ── Texto flotante: daño, curación, experiencia… ──
export function numeroFlotante(capa, punto, texto, clase, desplazamiento = 0) {
  const base = { x: punto.x, y: punto.y + desplazamiento };
  const el = crear(capa, `efecto--texto efecto--${clase}`, texto, base);
  if (reducido()) {
    return efimero(el, [
      { opacity: 1, transform: CENTRADO() },
      { opacity: 1, transform: CENTRADO(), offset: 0.8 },
      { opacity: 0, transform: CENTRADO() },
    ], { duration: 1100 });
  }
  return efimero(el, [
    { opacity: 0, transform: CENTRADO('translateY(0) scale(0.6)') },
    { opacity: 1, transform: CENTRADO('translateY(-14px) scale(1.15)'), offset: 0.2 },
    { opacity: 1, transform: CENTRADO('translateY(-32px) scale(1)'), offset: 0.7 },
    { opacity: 0, transform: CENTRADO('translateY(-52px) scale(1)') },
  ], { duration: 1100 });
}

// ── Ataque ──
export function embestida(atacante, objetivo, capa) {
  if (reducido() || !atacante || !objetivo) return { golpe: esperar(150), fin: esperar(250) };
  const a = centro(atacante, capa);
  const o = centro(objetivo, capa);
  const dx = (o.x - a.x) * 0.5;
  const dy = (o.y - a.y) * 0.5;
  const fin = animar(atacante, [
    { transform: 'translate(0, 0) scale(1)' },
    { transform: `translate(${-dx * 0.12}px, ${-dy * 0.12}px) scale(0.97)`, offset: 0.2 },
    { transform: `translate(${dx}px, ${dy}px) scale(1.06)`, offset: 0.45 },
    { transform: 'translate(0, 0) scale(1)' },
  ], { duration: 520, easing: 'ease-in-out' });
  return { golpe: esperar(240), fin };
}

export function temblor(el) {
  if (reducido()) return Promise.resolve();
  return animar(el, [
    { transform: 'translateX(0)', filter: 'brightness(1)' },
    { transform: 'translateX(-10px)', filter: 'brightness(2)', offset: 0.2 },
    { transform: 'translateX(9px)', filter: 'brightness(1.4)', offset: 0.4 },
    { transform: 'translateX(-6px)', offset: 0.6 },
    { transform: 'translateX(3px)', offset: 0.8 },
    { transform: 'translateX(0)', filter: 'brightness(1)' },
  ], { duration: 380 });
}

export function impacto(capa, punto, fuerte) {
  if (reducido()) return Promise.resolve();
  const el = crear(capa, `efecto--impacto${fuerte ? ' efecto--impacto-fuerte' : ''}`, '', punto);
  return efimero(el, [
    { opacity: 1, transform: CENTRADO('scale(0.3) rotate(0deg)') },
    { opacity: 1, transform: CENTRADO('scale(1.2) rotate(20deg)'), offset: 0.4 },
    { opacity: 0, transform: CENTRADO('scale(1.6) rotate(40deg)') },
  ], { duration: fuerte ? 380 : 270 });
}

// ── Entrada, derrota, huida ──
export function entrada(el, lado) {
  if (reducido()) return Promise.resolve();
  const x = lado === 'izquierda' ? -60 : 60;
  return animar(el, [
    { opacity: 0, transform: `translateX(${x}px)` },
    { opacity: 1, transform: 'translateX(0)' },
  ], { duration: 520, fill: 'backwards' });
}

export function derrota(el) {
  const frames = reducido()
    ? [{ opacity: 1 }, { opacity: 0 }]
    : [
      { opacity: 1, transform: 'translateY(0)', filter: 'grayscale(0)' },
      { opacity: 0, transform: 'translateY(28px)', filter: 'grayscale(1)' },
    ];
  return animar(el, frames, { duration: 700, fill: 'forwards', easing: 'ease-in' });
}

export function huidaExitosa(el) {
  const frames = reducido()
    ? [{ opacity: 1 }, { opacity: 0 }]
    : [{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: 'translateX(-120%)' }];
  return animar(el, frames, { duration: 600, fill: 'forwards', easing: 'ease-in' });
}

export function huidaFallida(el) {
  if (reducido()) return esperar(250);
  return animar(el, [
    { transform: 'translateX(0)' },
    { transform: 'translateX(-8px)', offset: 0.25 },
    { transform: 'translateX(8px)', offset: 0.5 },
    { transform: 'translateX(-5px)', offset: 0.75 },
    { transform: 'translateX(0)' },
  ], { duration: 420 });
}

// ── Curación y subida de nivel ──
export function curacion(capa, punto) {
  const cantidad = reducido() ? 1 : 5;
  const todas = [];
  for (let i = 0; i < cantidad; i += 1) {
    const x = (i - (cantidad - 1) / 2) * 20;
    const el = crear(capa, 'efecto--particula', '+', { x: punto.x + x, y: punto.y + 10 });
    todas.push(reducido()
      ? efimero(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 900 })
      : efimero(el, [
        { opacity: 0, transform: CENTRADO('translateY(10px)') },
        { opacity: 1, transform: CENTRADO('translateY(-12px)'), offset: 0.3 },
        { opacity: 0, transform: CENTRADO('translateY(-56px)') },
      ], { duration: 900, delay: i * 80, fill: 'backwards' }));
  }
  return Promise.all(todas);
}

export function aura(capa, punto, texto) {
  const textoFlotante = numeroFlotante(capa, punto, texto, 'nivel', -40);
  if (reducido()) return textoFlotante;
  const anillos = [0, 260].map((retraso) => {
    const el = crear(capa, 'efecto--aura', '', punto);
    return efimero(el, [
      { opacity: 0.95, transform: CENTRADO('scale(0.4)') },
      { opacity: 0, transform: CENTRADO('scale(2.4)') },
    ], { duration: 760, delay: retraso, fill: 'backwards' });
  });
  return Promise.all([textoFlotante, ...anillos]);
}

// ── Captura: lanzamiento, absorción, tres sacudidas y resultado real del servidor ──
export function lanzarEsfera(capa, desde, hasta, esferaId) {
  const el = crear(capa, 'efecto--esfera', '', desde);
  const imagen = document.createElement('img');
  imagen.alt = '';
  imagen.src = `/img/objetos/${esferaId}.png`;
  imagen.addEventListener('error', () => {
    imagen.remove();
    el.classList.add('efecto--esfera-vacia');
  });
  el.appendChild(imagen);
  const llegar = () => {
    el.style.left = `${hasta.x}px`;
    el.style.top = `${hasta.y}px`;
  };
  if (reducido()) {
    llegar();
    return { el, fin: esperar(250) };
  }
  const dx = hasta.x - desde.x;
  const dy = hasta.y - desde.y;
  const fin = animar(el, [
    { transform: CENTRADO('translate(0, 0) rotate(0deg) scale(0.8)') },
    { transform: CENTRADO(`translate(${dx * 0.5}px, ${dy * 0.5 - 70}px) rotate(360deg) scale(1)`), offset: 0.5 },
    { transform: CENTRADO(`translate(${dx}px, ${dy}px) rotate(720deg) scale(1)`) },
  ], { duration: 650, easing: 'ease-in-out' }).then(llegar);
  return { el, fin };
}

export function absorber(el) {
  const frames = reducido()
    ? [{ opacity: 1 }, { opacity: 0 }]
    : [
      { opacity: 1, transform: 'scale(1)', filter: 'brightness(1)' },
      { opacity: 0.9, transform: 'scale(0.6)', filter: 'brightness(3)', offset: 0.6 },
      { opacity: 0, transform: 'scale(0.05)', filter: 'brightness(4)' },
    ];
  return animar(el, frames, { duration: 420, fill: 'forwards', easing: 'ease-in' });
}

export function caerEsfera(el) {
  if (reducido()) return esperar(150);
  return animar(el, [
    { transform: CENTRADO('translateY(0)') },
    { transform: CENTRADO('translateY(16px)'), offset: 0.4 },
    { transform: CENTRADO('translateY(0)'), offset: 0.7 },
    { transform: CENTRADO('translateY(5px)') },
    { transform: CENTRADO('translateY(0)') },
  ], { duration: 400 });
}

export function sacudirEsfera(el) {
  if (reducido()) return esperar(250);
  return animar(el, [
    { transform: CENTRADO('rotate(0deg)') },
    { transform: CENTRADO('rotate(-28deg)'), offset: 0.25 },
    { transform: CENTRADO('rotate(24deg)'), offset: 0.55 },
    { transform: CENTRADO('rotate(-10deg)'), offset: 0.8 },
    { transform: CENTRADO('rotate(0deg)') },
  ], { duration: 520 });
}

export function capturaExitosa(capa, el, punto) {
  impacto(capa, punto, true);
  if (reducido()) return esperar(500);
  return animar(el, [
    { transform: CENTRADO('scale(1)'), filter: 'brightness(1)' },
    { transform: CENTRADO('scale(1.25)'), filter: 'brightness(2.5)', offset: 0.4 },
    { transform: CENTRADO('scale(1)'), filter: 'brightness(1)' },
  ], { duration: 600 });
}

// La esfera se abre y la criatura reaparece: el servidor dijo que escapó.
export function capturaFallida(el, rival) {
  rival?.getAnimations().forEach((a) => a.cancel());
  const reaparece = reducido()
    ? esperar(250)
    : animar(rival, [
      { opacity: 0, transform: 'scale(0.2)', filter: 'brightness(4)' },
      { opacity: 1, transform: 'scale(1.08)', filter: 'brightness(1.5)', offset: 0.7 },
      { opacity: 1, transform: 'scale(1)', filter: 'brightness(1)' },
    ], { duration: 380 });
  const abre = reducido()
    ? Promise.resolve()
    : animar(el, [
      { opacity: 1, transform: CENTRADO('scale(1)') },
      { opacity: 0, transform: CENTRADO('scale(1.6)') },
    ], { duration: 280, fill: 'forwards' });
  return Promise.all([reaparece, abre]);
}

// Devuelve las criaturas a su estado normal y retira cualquier efecto que haya quedado.
export function limpiar(...elementos) {
  for (const el of elementos) {
    if (!el) continue;
    el.getAnimations?.().forEach((a) => a.cancel());
  }
  const capa = elementos[elementos.length - 1];
  if (capa) capa.replaceChildren();
}
