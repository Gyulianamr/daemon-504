# Fallos en `npm run pruebas` (casos 4.7, 4.11 y 5.7)

Estado: **pendientes de confirmar en el entorno del equipo**. No se modificó el backend.
Análisis hecho en una copia limpia (BD nueva + servidor nuevo).

> **`npm run pruebas` no está disponible en `integracion/a6-estilo`.** El script `backend/pruebas/ejecutar-pruebas.mjs` y la entrada `pruebas` de `backend/package.json`
> los añade el commit `c6f01d7`, que se excluyó de la integración a propósito. En esta rama solo existen los archivos manuales `backend/pruebas/*.http`.
> El análisis de esta página se hizo con una copia de ese script fuera de la rama, contra un backend idéntico al de `origin/develop`.
> Para repetirlo hay que usar una rama que incluya `c6f01d7` (por ejemplo `test/a5-script-pruebas`) o esa misma copia del script.

| Caso | Causa identificada | Tipo | Estado |
|------|--------------------|------|--------|
| 4.7  | El script usa `fetch` de Node con un GET que lleva cuerpo; Node lo rechaza y la prueba recibe estado 0. Con `curl` el backend ignora el cuerpo y responde igual que sin él. | Defecto del script de pruebas | Pendiente de corregir el script |
| 4.11 | Efecto del caso 2.8, que deja un combate pendiente. Con combate pendiente la respuesta es 409; sin él, 403. Reproducible con BD y servidor nuevos. | Efecto de pruebas anteriores | Pendiente: aislar el estado entre casos |
| 5.7  | El límite de intentos de login/registro (`LIMITE_ACCESO`, 20 por 15 min por IP) queda agotado por las pruebas previas. Con servidor nuevo pasa (404). | Efecto del límite de peticiones | Pendiente: reiniciar servidor o usar `--sin-limite` |

Con BD nueva, servidor nuevo y `--sin-limite` fallan solo 4.7 y 4.11.

Pendiente: repetir `npm run pruebas` en el entorno del equipo con la BD limpia para confirmar, desde una rama que incluya `c6f01d7`.
