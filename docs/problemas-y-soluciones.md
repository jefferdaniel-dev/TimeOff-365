# Problemas y soluciones

Cada caso indica su origen:

- **Ocurrido:** apareció al construir a mano el MVP anterior, con la IA como guía.
- **Revisión:** se detectó al revisar el diseño con IA, antes de construir.
- **Previsible:** no ha ocurrido aquí; es un riesgo habitual y se deja preparado.

Las soluciones ya están en el diseño, pero **falta confirmarlas en un entorno real**. Al hacerlo, anota fecha y evidencia en el caso.

## Resumen

| # | Problema | Origen | Dónde |
|---|---|---|---|
| 1 | Error al guardar una columna Persona | Ocurrido | App |
| 2 | El formulario exige campos que no se ven | Ocurrido | App |
| 3 | El líder no está en la lista | Ocurrido | App y flujo |
| 4 | La fecha se guarda un día antes | Ocurrido | SharePoint |
| 5 | Comparaciones entre texto y número | Ocurrido | Flujo |
| 6 | Aparece un *Aplicar a cada uno* sin pedirlo | Ocurrido | Flujo |
| 7 | El filtro por una columna Opción falla | Ocurrido | Flujo |
| 8 | El flujo nunca arranca para un tipo | Revisión | App y flujo |
| 9 | Rechazada por el líder, pero se ve pendiente | Revisión | App |
| 10 | Las vacaciones largas cuentan mal | Revisión | App |
| 11 | Fecha de aprobación vacía en el PDF | Revisión | Flujo |
| 12 | Festivos del año siguiente sin cargar | Revisión | Datos |
| 13 | El empleado puede aprobarse solo | Revisión | Seguridad |
| 14 | La fórmula de la IA da error de sintaxis | Previsible | App |
| 15 | La IA inventa una columna | Previsible | Todo |
| 16 | La aprobación vence y el flujo falla | Previsible | Flujo |
| 17 | El plugin pierde la conexión con Studio | Previsible | Herramientas |
| 18 | Dos solicitudes simultáneas superan el límite | Previsible | Flujo |

## Ocurridos

### 1. Error al guardar una columna Persona
- **Síntoma:** `Patch` falla mencionando `Department` al construir la persona a mano.
- **Causa:** la columna espera un objeto completo de SharePoint, no solo el correo.
- **Solución:** guardar correos como texto (`EmpleadoCorreo`, `LiderCorreo`).
- **Persona e IA:** la persona copia el error exacto; la IA propone alternativas; la persona decide si necesita de verdad una columna Persona.

### 2. El formulario exige campos que no se ven
- **Síntoma:** `SubmitForm` no guarda.
- **Causa:** una columna obligatoria en SharePoint no estaba en el formulario.
- **Solución:** usar `Patch` con todos los campos dentro de `IfError`. La fecha de envío es la columna *Creado*, que ya existe.
- **Persona e IA:** la persona revisa qué columnas son obligatorias; la IA compara esa lista con la fórmula.

### 3. El líder no está en la lista
- **Síntoma:** al buscar al líder en el directorio, no se podía guardar en la columna Persona.
- **Causa:** la app solo podía reutilizar personas que ya estaban en una lista de SharePoint.
- **Primer arreglo:** guardar `Nombre (correo)` como texto de respaldo. Permitía enviar, pero ese texto no sirve para asignar una aprobación.
- **Solución actual:** el líder sale siempre de `Empleados`, que mantiene TH. Si falta, no se puede enviar.
- **Persona e IA:** la IA señala el riesgo de elegir aprobador; TH define quién mantiene la lista.

### 4. La fecha se guarda un día antes
- **Síntoma:** se elige el 15 y aparece el 14.
- **Causa probable:** diferencia de zona horaria entre el sitio, la app y UTC.
- **Solución:** sitio en (UTC-05:00) Bogotá, columnas de *solo fecha* y `convertTimeZone` para calcular "hoy" en el flujo.
- **Persona e IA:** la persona cambia la configuración del sitio; la IA pide guardar y leer una fecha de prueba antes de seguir.

### 5. Comparaciones entre texto y número
- **Síntoma:** una condición del flujo falla al comparar días.
- **Causa:** un valor llega como texto o decimal y el otro como entero.
- **Solución:** convertir ambos lados con `int()` o `float()`.
- **Persona e IA:** la persona comparte entradas y salidas de la acción; la IA identifica el tipo de cada valor.

### 6. Aparece un *Aplicar a cada uno* sin pedirlo
- **Síntoma:** el diseñador envuelve la acción en un bucle.
- **Causa:** *Obtener elementos* devuelve una lista, aunque haya un solo resultado.
- **Solución:** `first(outputs('Obtener_empleado')?['body/value'])` y tratar el caso vacío.
- **Persona e IA:** la IA entrega la expresión; la persona la pega en la pestaña Expresión, no como contenido dinámico.

### 7. El filtro por una columna Opción falla
- **Síntoma:** *Obtener elementos* da error o no devuelve nada.
- **Causa:** se agregó `/Value` en el filtro OData.
- **Solución:** `Tipo eq 'Cumpleaños'`. En Power Fx sí se usa `.Value`.
- **Persona e IA:** probar el filtro con un registro conocido antes de usarlo en una condición.

## Detectados en revisión

### 8. El flujo nunca arranca para un tipo
- **Causa:** la app guardaba `Día Familia` y el flujo esperaba `Día de la Familia`.
- **Solución:** un solo catálogo en la especificación y un solo flujo para los tres tipos.
- **Cómo se encontró:** la IA comparó cada valor en app, lista y flujo. Hoy es un paso de `verificar-entrega`.

### 9. Rechazada por el líder, pero se ve pendiente
- **Causa:** había un estado por aprobador y la pantalla solo miraba el de TH.
- **Solución:** una sola columna `Estado`.

### 10. Las vacaciones largas cuentan mal
- **Causa:** la fórmula recorría una lista fija del 1 al 31.
- **Solución:** `Sequence(DateDiff(...))`. Hay una prueba con 42 días calendario.

### 11. Fecha de aprobación vacía en el PDF
- **Causa:** se leía de `triggerBody()`, que conserva los datos del momento de creación.
- **Solución:** guardar la fecha en una variable del flujo al aprobar.

### 12. Festivos del año siguiente sin cargar
- **Causa:** con 30 días de anticipación, en diciembre ya se piden fechas del año siguiente.
- **Solución:** rechazar si faltan festivos (R7), generarlos con un script y avisar a TH desde octubre. Ver [cargar-festivos.md](cargar-festivos.md).

### 13. El empleado puede aprobarse solo
- **Causa:** necesita permiso para crear en la lista y ese permiso también le deja editar `Estado`.
- **Solución:** el flujo deja el elemento en solo lectura y toma la identidad de *Creado por*. Se comprueba con A7 y A8.

## Previsibles

### 14. La fórmula de la IA da error de sintaxis
- **Señal:** Studio marca la primera coma.
- **Causa:** Studio en español usa `;` y `;;`.
- **Qué hacer:** decirle a la IA el idioma de Studio. El skill `construir-pantalla` incluye la tabla.

### 15. La IA inventa una columna
- **Señal:** "Nombre no válido" en una fórmula, o un valor vacío en el flujo.
- **Qué hacer:** pedirle que cite la sección de la especificación. Si el nombre no está, se decide y se agrega ahí antes de usarlo.

### 16. La aprobación vence y el flujo falla
- **Señal:** la ejecución termina en error a los 5 días y la solicitud sigue pendiente.
- **Causa:** el vencimiento no llega como respuesta.
- **Qué hacer:** rama con *Configurar ejecución posterior > agotó el tiempo de espera*. Probar con `PT5M` y volver a `P5D`.

### 17. El plugin pierde la conexión con Studio
- **Señal:** el agente deja de poder leer o escribir la app.
- **Causa:** se cerró la pestaña de Studio o venció la sesión.
- **Qué hacer:** abrir la app, revisar la coautoría y ejecutar de nuevo `/configure-canvas-mcp`.

### 18. Dos solicitudes simultáneas superan el límite
- **Señal:** dos cumpleaños aprobados el mismo año.
- **Qué hacer:** contar solo las no rechazadas con ID menor, para que pase únicamente la primera.

## Cómo resolver un problema con la IA

1. **Persona:** comparte el error exacto, el control o acción y qué esperaba.
2. **IA:** da una causa probable y una comprobación, no cinco cambios.
3. **Persona:** ejecuta la comprobación y comparte el resultado.
4. **IA:** propone una corrección y qué más puede afectar.
5. **Persona:** la aplica y repite el mismo caso.
6. **IA:** registra el problema aquí y, si puede repetirse, ajusta la especificación, una prueba o un skill.

Ejemplo de mensaje útil:

> En scrSolicitud, dpRegreso.OnChange muestra "[texto exacto]". Studio está en español. Esperaba 7 días del 15 al 29 de marzo de 2027. Dame una causa y una sola prueba.

Plantilla:

```markdown
### N. Título
- **Origen:** Ocurrido, AAAA-MM-DD
- **Síntoma:**
- **Causa:**
- **Solución:**
- **Persona e IA:**
- **Evidencia:**
```
