// Registro del combate: los mensajes del servidor, el último escribiéndose letra por letra.
export default function RegistroCombate({ mensajes, enCurso, aviso }) {
  const visibles = mensajes.slice(-8);

  return (
    <section className="combate__registro rpgui-container framed-grey" aria-label="Registro del combate">
      <h2 className="combate__etiqueta">Registro del combate</h2>
      {/* Los lectores de pantalla reciben cada mensaje completo, no letra por letra */}
      <p className="efectos__sr" aria-live="polite">{mensajes[mensajes.length - 1]}</p>
      <ol className="combate__lista" tabIndex={0} aria-label="Mensajes del combate">
        {!visibles.length && !enCurso && <li className="combate__mensaje">{aviso}</li>}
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
