# Documentación de DAEMON 504: Guardianes del Umbral

Índice de la evidencia del proyecto integrador de ISC-305 Programación Web (III PAC 2026, Ing. Claudio Paz), organizada por avance. Las rutas son relativas a esta carpeta.

## Evidencia por avance

| Avance | Contenido | Archivos | Etiqueta Git |
|---|---|---|---|
| 1. Concepto y diseño | Nombre, historia, mundo, reglas, funcionalidades, wireframes y modelo conceptual | [PDF](avance1/DAEMON504_Avance1_Concepto_y_Diseno.pdf) | sin etiqueta |
| 2. Prototipo Front-End | Interfaz navegable, zonas simuladas y exploración con JavaScript | [PDF](avance2/DAEMON504_Avance2_Prototipo_FrontEnd.pdf) · [versión inicial en HTML](avance2/version-inicial-html/Exploracion.html) | `v0.2-avance2` |
| 3. Back-End y persistencia | API REST, modelo de datos, CRUD, persistencia y primeras reglas de negocio | [PDF](avance3/DAEMON504_Avance3_Back-End_y_Persistencia.pdf) · [API.md](avance3/API.md) · [pruebas.md](avance3/pruebas.md) | `v0.3-avance3` |
| 4. Integración | Front-End consumiendo la API propia: exploración, encuentro, captura/combate y persistencia | [PDF](avance4/DAEMON504_Avance4_Integracion.pdf) · [pruebas.md](avance4/pruebas.md) | `v0.4-avance4` |
| 5. Seguridad y cierre | Autenticación, autorización, manejo de errores, configuración e integración externa | [resultados-pruebas.md](avance5/resultados-pruebas.md) · [resultados-pruebas.json](avance5/resultados-pruebas.json) | pendiente |

Los documentos de los avances 1 a 4 son evidencia de la fecha de cada entrega. Por eso algunas cifras difieren de la versión final del código. Por ejemplo, `avance3/API.md` menciona 17 tablas y 20 especies, y la versión final tiene 19 tablas en `backend/src/db/esquema.sql` y 21 especies en `frontend/public/data/criaturas.json`. La referencia vigente es el [README de la raíz](../README.md).

## Documentación complementaria

| Documento | Tema |
|---|---|
| [auditoria-integracion-a6.md](auditoria-integracion-a6.md) | Auditoría de la integración de la etapa 6 |
| [pruebas-backend-fallos.md](pruebas-backend-fallos.md) | Pruebas del back-end ante fallos |
| [cambios-acceso-portal.md](cambios-acceso-portal.md) | Cambios en la pantalla de acceso |
| [cambios-imagenes-objetos.md](cambios-imagenes-objetos.md) | Cambios en imágenes de objetos |
| [cambios-sobre-archivos-de-jenifer.md](cambios-sobre-archivos-de-jenifer.md) | Cambios sobre archivos aportados por una integrante |

## Entrega final

| Requisito | Dónde está |
|---|---|
| Aplicación funcional | Producción: [juego](https://daemon504-web.onrender.com) y [API](https://daemon504-api.onrender.com). Ejecución local en el [README de la raíz](../README.md) |
| Repositorio | <https://github.com/Gyulianamr/daemon-504> |
| Informe técnico | Pendiente de incorporar a esta carpeta como `docs/informe-final/` |
| Demostración | Guía de defensa técnica en el [README de la raíz](../README.md#defensa-técnica). Pendiente de incorporar el guion de la exposición |

## Referencias técnicas

- [README de la raíz](../README.md): descripción, arquitectura, instalación, variables de entorno y pruebas.
- [backend/README.md](../backend/README.md): API, acceso con JWT y usuarios de prueba.
- [kong/README.txt](../kong/README.txt): gateway Kong, claves de cliente y límites por consumidor.
- Pruebas manuales de la API: archivos `.http` en `backend/pruebas/`.
