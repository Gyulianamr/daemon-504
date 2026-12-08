# Pantalla de acceso (rama `style/a6-acceso-portal`)

Antes había un solo formulario, pero «Iniciar sesión» aparecía dos veces (pestaña y botón de enviar). Ahora hay un único botón de envío
y un enlace que alterna entre «Iniciar sesión» y «Crear cuenta» en el mismo formulario.

| Archivo | Autoría (`git log develop`) | Cambio |
|---|---|---|
| `pages/Acceso.jsx` | Felipe (feat acceso), Genesis (rutas) | Marcado nuevo: insignia, título, descripción, iconos, botón Mostrar/Ocultar contraseña, enlace de alternancia. `iniciarSesion`, `registrarse`, validaciones y redirecciones no cambian |
| `css/acceso.css` | Felipe, Genesis (login RPG) | Se quitaron las reglas de las pestañas; se añadió la estructura del portal |
| `components/IconoPixel.jsx` | Genesis | Icono `sobre` |

Diseño propio de DAEMON 504 (no copia la referencia de ejemplo): marca «Daemon 504 · Guardianes del Umbral» con las 4 ranuras de sellos vacías,
texto «Los sellos se debilitan…» (mismo tono que Crear personaje), botón «Entrar al Umbral» / «Crear cuenta», enlace «¿Primera vez aquí? / ¿Ya eres guardián?».
Paleta dorado/violeta del juego; sin enlace «Ver créditos» (no existe esa pantalla); la cuenta de prueba sigue visible; sin fuente ni dependencia nueva.
