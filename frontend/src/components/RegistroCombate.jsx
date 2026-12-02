// Registro del combate: los mensajes del servidor, el último escribiéndose letra por letra.
export default function RegistroCombate({ mensajes, enCurso }) {
  const visibles = mensajes.slice(-8);
  if (visibles.length === 0 && !enCurso) return null;

  return (
    <section className="combate__registro rpgui-container framed-grey">
      <h2 className="combate__etiqueta">Registro del combate</h2>
      {/* Los lectores de pantalla reciben cada mensaje completo, no letra por letra */}
      <p className="efectos__sr" aria-live="polite">{mensajes[mensajes.length - 1]}</p>
      <ol className="combate__lista">
        {visibles.map((mensaje, indice) => (
          <li className="combate__mensaje" key={mensajes.length - visibles.length + indice}>
            {mensaje}
          </li>
        ))}
        {enCurso && <li className="combate__mensaje combate__mensaje--escribiendo">{enCurso}</li>}
      </ol>
    </section>
  );
}
