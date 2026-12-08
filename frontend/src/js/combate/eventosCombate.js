// Ordena lo que el servidor ya decidió (mensajes + eventos) en pasos que se pueden representar.
// No calcula nada del juego: cada paso viene de un evento real de la respuesta.

// Indica si un mensaje del servidor es el texto de ese evento (mismo formato que genera el backend).
function coincide(evento, mensaje) {
  switch (evento.tipo) {
    case 'ataque':
      return mensaje === `${evento.atacante} causó ${evento.dano} de daño a ${evento.objetivo}.`;
    case 'criatura_derrotada':
      return evento.lado === 'rival' && mensaje === `${evento.nombre} fue derrotado.`;
    case 'entrada':
      return mensaje === `${evento.nombre} entra al combate.`;
    case 'curacion':
      return mensaje === `${evento.nombre} recuperó ${evento.cantidad} puntos de vida.`;
    case 'huida':
      return mensaje === (evento.exito ? 'Lograste huir del combate.' : 'No lograste huir del combate.');
    case 'experiencia':
      return mensaje === `Ganaste ${evento.cantidad} puntos de experiencia.`;
    case 'nivel':
      return mensaje === `${evento.nombre} subió al nivel ${evento.nivel}.`;
    case 'bytes':
      return mensaje === `Ganaste ${evento.cantidad} bytes.`;
    case 'derrota_equipo':
      return mensaje.startsWith('Tu equipo fue derrotado.');
    case 'captura':
      return mensaje === (evento.exito ? `¡Capturaste a ${evento.criatura}!` : `${evento.criatura} escapó de ${evento.esfera}.`);
    default:
      return false;
  }
}

// Devuelve { pasos, sueltos }.
//  - pasos: un elemento por evento, con los mensajes que le corresponden (antes / propios / despues).
//  - sueltos: mensajes cuando la respuesta no trae eventos (servidor antiguo): solo se escriben.
export function crearSecuencia(eventos, mensajes) {
  const textos = Array.isArray(mensajes) ? mensajes : [];
  if (!Array.isArray(eventos) || eventos.length === 0) return { pasos: [], sueltos: textos };

  const pasos = eventos.map((evento) => ({ evento, antes: [], mensajes: [], despues: [] }));
  let cursor = 0;
  let pendientes = [];
  let ultimo = null;

  for (const texto of textos) {
    let encontrado = -1;
    for (let j = cursor; j < pasos.length; j += 1) {
      if (coincide(pasos[j].evento, texto)) {
        encontrado = j;
        break;
      }
    }
    if (encontrado === -1) {
      pendientes.push(texto);
    } else {
      pasos[encontrado].antes.push(...pendientes);
      pasos[encontrado].mensajes.push(texto);
      pendientes = [];
      cursor = encontrado;
      ultimo = pasos[encontrado];
    }
  }

  // Mensajes sin evento propio al final (por ejemplo «Tu equipo está lleno…»).
  if (pendientes.length > 0) (ultimo ?? pasos[pasos.length - 1]).despues.push(...pendientes);
  return { pasos, sueltos: [] };
}
