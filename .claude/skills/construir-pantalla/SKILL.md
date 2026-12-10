---
name: construir-pantalla
description: Crea o modifica pantallas y fórmulas Power Fx de la app de lienzo TimeOff 365. Usar para cualquier trabajo en scrInicio, scrSolicitud, scrMisSolicitudes, scrDetalle o scrAsistente, o ante un error de fórmula.
---

# Construir una pantalla

1. Lee la sección 3 de `docs/especificacion.md`. Usa esos nombres. Si hace falta un control o variable nuevos, agrégalos primero ahí.
   Para `scrAsistente`, lee también `docs/asistente.md` y confirma la licencia antes de empezar.
2. Con el plugin `canvas-apps`: la app debe estar guardada y abierta en Studio con coautoría activa. Sincroniza el estado actual antes de editar para no pisar cambios ajenos.
3. Las fuentes de datos se agregan desde el panel Datos de Studio. Comprueba que existan antes de escribir fórmulas.
4. Construye una sola pantalla y compárala con `prototipo/index.html`.
5. Valida, corrige y prueba en modo de vista previa.

Sin plugin, entrega las fórmulas de un control a la vez, indicando control y propiedad.

## Separadores

Power Fx cambia los separadores según el idioma de quien edita:

| Dónde | Argumentos | Instrucciones | Decimal |
|---|---|---|---|
| Studio en español y especificación | `;` | `;;` | `,` |
| Studio en inglés | `,` | `;` | `.` |

Para archivos `.pa.yaml`, mira una fórmula ya sincronizada y usa su formato. No mezcles ambos.

## Trampas

- Columna Opción: escribir `{Value: "texto"}` y leer `.Value`.
- Advertencia de delegación en `Solicitudes`: corregirla, no ocultarla. Con muchas filas devuelve datos incompletos.
- `Patch` siempre dentro de `IfError`; no navegar si falló.
- La app nunca escribe un estado distinto de `En validación`.
- Ante un error, pide el texto exacto y el control. Una corrección a la vez.

## Terminado cuando

- El comprobador de Studio no muestra errores en la pantalla.
- Se probó un caso válido y uno inválido.
- El texto del estado se entiende sin depender del color, y los controles tienen `AccessibleLabel`.
