const ESTADOS = [
  ['actual', 'Tu ubicación'],
  ['completada', 'Completada'],
  ['desbloqueada', 'Desbloqueada'],
  ['bloqueada', 'Bloqueada'],
];

export default function LeyendaMapa() {
  return (
    <ul className="leyenda-mapa" aria-label="Leyenda del mapa">
      {ESTADOS.map(([estado, texto]) => (
        <li key={estado} className="leyenda-mapa__item">
          <span className={`leyenda-mapa__marca leyenda-mapa__marca--${estado}`} aria-hidden="true" />
          {texto}
        </li>
      ))}
      <li className="leyenda-mapa__item">
        <span className="leyenda-mapa__sello" aria-hidden="true" />
        Sello obtenido
      </li>
    </ul>
  );
}
