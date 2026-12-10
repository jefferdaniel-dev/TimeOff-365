---
name: preparar-entorno
description: Prepara el entorno de TimeOff 365 en Microsoft 365 (cuenta, herramientas, plugins, listas de SharePoint, permisos y datos de prueba). Usar al empezar la construcción, al cambiar de tenant o cuando falle una conexión.
---

# Preparar el entorno

1. Pregunta qué cuenta se usará. Debe ser de trabajo o estudio y tener autorización para crear sitios y flujos. La persona inicia sesión; nunca pidas contraseñas.
2. Comprueba el equipo: `node --version`, `dotnet --list-sdks` (10 o superior) y `az version`. Informa lo que falta y pide permiso antes de instalar.
3. Confirma que están los plugins `canvas-apps` y `power-automate`. Comandos en `docs/guia-construccion.md`, sección 4.
4. Comprueba que la cuenta puede abrir Power Apps, Power Automate, SharePoint, OneDrive y Aprobaciones. Si falta algo, detente: cambia el diseño.
5. Crea un sitio de prueba con zona horaria (UTC-05:00) Bogotá.
6. Crea las listas y la biblioteca de `docs/especificacion.md`, sección 2. Crea cada columna con el nombre exacto y sin tildes ni espacios: SharePoint fija el nombre interno al crearla y no cambia al renombrarla.
7. Carga los festivos según `docs/cargar-festivos.md`. Antes de cargar `datos/Empleados.csv`, sustituye los correos `.example` por cuentas de prueba del tenant en una copia fuera del repositorio.
8. Aplica los permisos de la sección 2.

## Terminado cuando

- Un registro de prueba en `Solicitudes` guarda y devuelve la misma fecha, sin correrse un día.
- Los nombres internos de las columnas coinciden con la especificación.
- Hay cuentas para empleado, líder y dos personas de TH.

Si no puedes comprobar algún punto, dilo; no lo des por hecho.
