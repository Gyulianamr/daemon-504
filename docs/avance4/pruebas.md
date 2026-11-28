# Avance 4 · Prueba de integración en el navegador

Prueba hecha con la API (`npm run dev` en `backend/`) y el Front-End (`npm run dev` en `frontend/`) encendidos,
después de `npm run db:preparar`. En la columna **Resultado** escribir ✔ o ✘ y, si falla, qué pasó.

## 1. Flujo completo con una cuenta nueva

| # | Paso | Se espera | Resultado |
|---|---|---|---|
| 1 | Registrarse con un correo nuevo y contraseña de 8 caracteres | Entra y muestra «Crea tu jugador» | ✔ (API: 201 + token; falta confirmar visualmente el texto «Crea tu jugador») |
| 2 | Crear el personaje con una criatura inicial | Entra a Exploración en el Valle del Encanto con 300 bytes | ✔ |
| 3 | Viajar a la Pradera | Cambia la zona en la tarjeta y en la barra superior | ✔ (API: zona cambia a La Pradera Misteriosa) |
| 4 | Explorar hasta encontrar una criatura | Aparece «Ir al combate» | ✔ (API: tipo "criatura" + encuentroId; falta confirmar el botón en pantalla) |
| 5 | Atacar dos veces | El registro muestra el daño y el turno aumenta | ✔ (daño registrado, turno 1→2→3) |
| 6 | Lanzar una TamaBall | Captura o «escapó»; la esfera se descuenta | ✔ (escapó la primera vez, esfera bajó de 6 a 5; luego se logró capturar) |
| 7 | Abrir Equipo | La criatura capturada aparece en el equipo | ✔ |
| 8 | Poner un apodo y luego mandar la criatura a la reserva | Se ve el apodo con la especie entre paréntesis; pasa a Reserva | ✔ (API: nombre "Hojita", especie "Brizna"; falta confirmar el formato "Hojita (Brizna)" en pantalla) |
| 9 | Volver al Valle, abrir Tienda y comprar 1 Curaball | Bajan los bytes en la tienda y en la barra superior | ✔ (300 → 240 bytes) |
| 10 | Curar en el santuario | Mensaje «Tu equipo recuperó toda su vida» | ✔ |
| 11 | Abrir Inventario | Las cantidades coinciden con lo comprado y gastado | ✔ |
| 12 | Abrir Historial y filtrar por CAPTURA | Aparecen los eventos anteriores | ✔ |

## 2. Persistencia

| # | Paso | Se espera | Resultado | 
|---|---|---|---|
| 1 | Recargar la página (F5) | Sigue la sesión y la partida igual | Pendiente de confirmar en el navegador |
| 2 | Apagar la API (Ctrl + C) y volver a encenderla | La partida sigue igual | Pendiente de confirmar en el navegador (no se apagó la API compartida durante esta prueba) |
| 3 | Cerrar sesión y entrar desde otro navegador con la misma cuenta | La partida es la misma | ✔ (simulado con un segundo login por API: mismos 240 bytes y zona) |
| 4 | En Supabase → Table Editor abrir `personajes` y `criaturas_jugador` | Están los datos de la cuenta nueva | Pendiente de confirmar en el panel de Supabase |

## 3. Reglas que responde el servidor

| # | Intento | Se espera | Resultado |
|---|---|---|---|
| 1 | Iniciar sesión con contraseña incorrecta | «Correo o contraseña incorrectos.» | ✔ |
| 2 | Registrar un correo que ya existe | «Ese correo ya está registrado.» | ✔ |
| 3 | Con un combate pendiente, intentar moverse o explorar | Botones desactivados y aviso de combate pendiente | ✔ (API: 409 "Tienes un combate pendiente." / "Termina el combate antes de moverte."; falta confirmar que los botones se ven desactivados) |
| 4 | Dejar el equipo sin criaturas (mandar la última a reserva) | «Tu equipo debe tener al menos una criatura.» | ✔ |
| 5 | Comprar sin bytes suficientes | Botón Comprar desactivado | ✔ (API: 409 "Necesitas 300 bytes y tienes 240."; falta confirmar que el botón se ve desactivado) |
| 6 | Apagar la API y pulsar Explorar | «No se pudo conectar con el servidor…» | Pendiente de confirmar en el navegador (no se apagó la API compartida) |
| 7 | En la pestaña Red (F12) revisar una acción | Petición a `/api/...` con JSON, encabezado `Authorization: Bearer` y código 200, 201, 400, 403 o 409 | Pendiente de confirmar en el navegador |
| 8 | Cerrar sesión y volver a abrir una ruta del juego | Pide iniciar sesión (401): el token cerrado ya no sirve | ✔ |

## 4. Progresión entre zonas

Se hace con la cuenta nueva de la sección 1 (ya está en la Pradera) y después con la cuenta demo (sello g1).

| # | Paso | Se espera | Resultado |
|---|---|---|---|
| 1 | Abrir Exploración y ver el panel «Camino» | Muestra la zona actual, todas las zonas con su estado (Estás aquí / Desbloqueada / Bloqueada) y «tienes n de N» sellos | ✔ (API `/api/progreso` devuelve estado de cada zona y sellos 0/4; falta confirmar el panel visual) |
| 2 | Leer el requisito de una zona bloqueada | Indica el sello, el guardián que lo entrega, la zona donde está ese guardián y la zona que desbloquea | ✔ (Bosque: requisito "Sello de la Pradera", guardián Roblevigía nivel 6 en La Pradera Misteriosa) |
| 3 | Leer la tarjeta «Siguiente objetivo» | Dice qué guardián desafiar y dónde, con el texto del servidor | ✔ ("Ve a La Pradera Misteriosa y desafía al guardián de nivel 6 para conseguir el Sello de la Pradera.") |
| 4 | Vencer al guardián de la Pradera | Aparece el sello nuevo y se registra en el historial | ✔ (sellos 0→1, historial: "Obtuviste el Sello de la Pradera.") |
| 5 | Volver a Exploración | La zona Bosque pasa de bloqueada a desbloqueada y «Siguiente objetivo» cambia al siguiente sello | ✔ (Bosque pasó a "desbloqueada"; siguiente objetivo cambió a Montaña de la Tormenta / Sello del Bosque) |
| 6 | Entrar con la cuenta demo (sello g1) | El panel indica: siguiente zona Montaña de la Tormenta; te falta el Sello del Bosque; guardián de nivel 9 en Bosque del Guerrero | ✔ (coincide exacto con la respuesta de `/api/progreso`) |
| 7 | Repetir los pasos 1 a 3 en 360 px de ancho (F12 → modo dispositivo) | El panel y la tarjeta se leen completos, sin desbordar ni cortar texto | Pendiente de confirmar en el navegador |

## 5. Observaciones

- Probado por: Genesis Medina (backend verificado con peticiones directas a la API; apoyo a la tarea A4-09 de Heysser Machado)
- Fecha: 28 de noviembre de 2026
- Navegador: pendiente de completar con la verificación visual
- Resultado general: la API cumple el contrato completo (secciones 1, 2.3, 3 y 4 verificadas contra el servidor). Faltan las filas marcadas "Pendiente de confirmar en el navegador", que son puramente visuales (texto en pantalla, recarga F5, pestaña Red, 360 px) y no se pudieron probar sin un navegador real.

## Registro de actualización · 24 de noviembre de 2026

| Qué cambió | Por qué | Tarea afectada |
|---|---|---|
| Nueva sección 4: progresión entre zonas (panel Camino, guardián de la Pradera, Bosque desbloqueado, Siguiente objetivo) y prueba en 360 px | Recorrido de progresión aprobado | A4-09 |
| Texto «Crea tu jugador» y fila de Red con `Authorization: Bearer` y cierre de sesión | Rótulo «Jugador» y autenticación propia con token | A4-02, A4-01 |
