# Pantalla de acceso (rama `style/a6-acceso-portal`)

Antes había un solo formulario, pero «Iniciar sesión» aparecía dos veces (pestaña y botón de enviar). Ahora hay un único botón de envío
y un enlace que alterna entre «Iniciar sesión» y «Crear cuenta» en el mismo formulario.

| Archivo | Autoría (`git log develop`) | Cambio |
|---|---|---|
| `pages/Acceso.jsx` | Felipe (feat acceso), Genesis (rutas) | Marcado nuevo: insignia, título, descripción, iconos, botón Mostrar/Ocultar contraseña, enlace de alternancia. `iniciarSesion`, `registrarse`, validaciones y redirecciones no cambian |
| `css/acceso.css` | Felipe, Genesis (login RPG) | Se quitaron las reglas de las pestañas; se añadió la estructura del portal |
| `components/IconoPixel.jsx` | Genesis | Icono `sobre` |

Decisiones tomadas por defecto (cambiables): paleta de DAEMON (dorado/violeta) en lugar del cian de la referencia; textos «Retorno al Umbral» / «Portal de Ingreso»;
sin enlace «Ver créditos» (no existe esa pantalla); la cuenta de prueba sigue visible; sin fuente pixel nueva (no se añadió ninguna dependencia ni archivo de fuente).
