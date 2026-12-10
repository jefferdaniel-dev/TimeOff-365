---
name: construir-flujo
description: Crea, modifica o depura el flujo de Power Automate "TimeOff - Procesar solicitud" (validaciones, aprobaciones de líder y TH, vencimientos, PDF y notificaciones). Usar también cuando una solicitud se queda en un estado o una ejecución falla.
---

# Construir el flujo

1. Lee las secciones 2, 4 y 5 de `docs/especificacion.md`.
2. Trabaja en el entorno de prueba. Antes de tocar un flujo existente, exporta o confirma que hay copia de respaldo.
3. Construye un tramo y pruébalo antes de seguir: pasos 1-8, 9-10, 11, 12-14.
4. Usa los nombres de acción de la especificación; las expresiones dependen de ellos.
5. Usa solo cuentas de prueba: cada ejecución envía notificaciones reales.

Pide aprobación antes de activar, borrar o cambiar un flujo que usen otras personas.

## Trampas

- Las expresiones usan coma, aunque el portal esté en español.
- `triggerBody()` no se actualiza después de *Actualizar elemento*.
- El vencimiento se maneja con *Configurar ejecución posterior*, no con `outcome`.
- *Obtener elementos* devuelve una lista. Para un solo registro usa `first(...)` y trata el caso vacío; así evitas un *Aplicar a cada uno* innecesario.
- *Obtener elementos* trae 100 filas por defecto: ajusta el límite para `Festivos`.
- `NumeroDias` puede llegar como decimal: compara con `int()` o `float()` en ambos lados.
- En filtros OData, las columnas Opción se comparan como `Tipo eq 'Cumpleaños'`, sin `/Value`.
- Duplica los apóstrofos en valores dentro de un filtro OData.

## Depurar

Parte de la ejecución fallida: primera acción con error, sus entradas y sus salidas. Corrige esa causa y vuelve a ejecutar el mismo caso.

## Terminado cuando

- Hay una ejecución por cada rama modificada, con su enlace y el `Estado` final.
- Un fallo forzado llega a `Captura` y no aprueba la solicitud.
- El tiempo de espera volvió a `P5D` si se acortó para probar.
