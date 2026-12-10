# Guía de construcción con un agente de IA

Cómo pasar de esta especificación a una app funcionando, y qué preparar antes para que un agente trabaje bien. El método sirve para otros proyectos de Power Platform.

## Elegir la ruta

| | Con IA | Manual | Mixta |
|---|---|---|---|
| Quién edita | El agente, con plugins | La persona, en los portales | La IA escribe y la persona pega y prueba |
| Conviene si | El tenant permite los plugins | No se permite IA o se quiere aprender | Hay IA, pero no permisos para plugins |
| Riesgo principal | Aceptar cambios sin probarlos | Errores de nombres y ramas sin probar | Copiar en el control equivocado |
| Guía | Este documento | [Construcción manual](construccion-manual.md) | La manual, pidiendo a la IA cada paso |

"Todo con IA" no elimina a la persona: las cuentas, los permisos, las reglas y la aceptación final siguen siendo suyas. Si algo falla: [problemas y soluciones](problemas-y-soluciones.md).

## 1. La idea

Un agente no necesita un documento más largo, sino cinco cosas:

| Qué necesita | Dónde está aquí | Sin eso |
|---|---|---|
| Contexto breve siempre cargado | `CLAUDE.md` | Repite preguntas o improvisa |
| Una fuente de verdad | `docs/especificacion.md` | Inventa columnas y nombres |
| Procedimientos por tarea | `.claude/skills/` | Cada sesión trabaja distinto |
| Herramientas para actuar | Plugins de Power Platform | Solo puede dar instrucciones |
| Una forma de comprobar | `pruebas/` y criterios A1-A9 | "Listo" es una opinión |

## 2. Skills

| Skill | Se usa para | Termina cuando |
|---|---|---|
| `preparar-entorno` | Cuenta, herramientas, listas y permisos | Un registro de prueba se crea y se lee |
| `construir-pantalla` | Crear o cambiar una pantalla | Studio no muestra errores y la pantalla se probó |
| `construir-flujo` | Crear o cambiar el flujo | Hay una ejecución de prueba por cada rama tocada |
| `verificar-entrega` | Comprobar que app, lista y flujo coinciden | Cada criterio tiene evidencia |

Son procedimientos propios del proyecto. Los plugins de Microsoft aportan las herramientas; estos skills dicen qué construir con ellas y cómo demostrar que funciona.

## 3. Qué hace cada quien

| Persona | Agente |
|---|---|
| Crear la cuenta e iniciar sesión | Escribir pantallas y fórmulas |
| Autorizar conexiones y permisos | Construir y depurar el flujo |
| Decidir reglas de negocio | Detectar contradicciones |
| Aprobar cambios en un entorno compartido | Ejecutar pruebas y reunir evidencia |

## 4. Requisitos

**Cuenta.** El plan para desarrolladores de Power Apps es gratuito, para uso no productivo, y exige una [cuenta de trabajo o estudio](https://learn.microsoft.com/en-us/power-platform/developer/plan); una cuenta personal no sirve. Este diseño necesita además SharePoint, Teams o correo y OneDrive, que dependen del Microsoft 365 de esa cuenta. Si es de una universidad o empresa, sus políticas aplican: pedir permiso antes de crear sitios o flujos.

**Licencia.** El diseño usa conectores estándar, y [Aprobaciones lo es](https://learn.microsoft.com/en-us/power-automate/get-started-approvals). Confirmarlo en el entorno antes de construir.

**Equipo.**

| Herramienta | Para qué |
|---|---|
| Node.js 18 o superior | Pruebas y plugin de Power Automate |
| .NET SDK 10 | [Plugin de apps de lienzo](https://learn.microsoft.com/en-us/power-apps/maker/canvas-apps/create-canvas-external-tools) |
| Azure CLI | Inicio de sesión del plugin de Power Automate |

**Plugins** ([repositorio de Microsoft](https://github.com/microsoft/power-platform-skills)), dentro de Claude Code:

```
/plugin marketplace add microsoft/power-platform-skills
/plugin install canvas-apps@power-platform-skills
/plugin install power-automate@power-platform-skills
```

El de Power Automate envía telemetría por defecto; se puede desactivar con su skill `telemetry`.

## 5. Fases

Cada fase se cierra con evidencia antes de abrir la siguiente.

### Fase 0: Reglas y prototipo (hecha)

Reglas escritas como código, con pruebas, y un prototipo navegable. Discutir una regla cuesta menos aquí que dentro de un flujo.

**Evidencia:** `node --test pruebas/*.test.js` pasa y `prototipo/index.html` abre.

### Fase 1: Entorno y datos

> Usa el skill preparar-entorno. Revisa qué falta en mi equipo y guíame para crear las listas de la sección 2.

**Evidencia:** las listas existen con los nombres internos exactos, los CSV están cargados con cuentas de prueba reales y la zona horaria del sitio es Bogotá.

### Fase 2: Una pantalla de prueba

> Usa el skill construir-pantalla para scrInicio. No construyas las demás.

Comprueba la conexión del plugin, los separadores de fórmulas y el estilo con poco riesgo.

**Evidencia:** `scrInicio` se ve en Studio sin errores.

### Fase 3: El resto de la app

> Continúa con scrSolicitud, luego scrMisSolicitudes y scrDetalle. Prueba cada una antes de seguir.

**Evidencia:** la solicitud de A1 queda en la lista con 7 días.

### Fase 4: El flujo

Construirlo por tramos, probando cada uno: validación (pasos 1-8), líder (9-10), TH (11) y PDF con cierre (12-14).

> Usa el skill construir-flujo para los pasos 1 a 8. Prueba una solicitud válida y una para mañana.

**Evidencia:** enlace a una ejecución por rama, incluidos rechazo y vencimiento.

### Fase 5: Verificación

> Usa el skill verificar-entrega y dame la tabla A1-A9 con evidencia. No corrijas nada todavía.

**Evidencia:** A1-A9 comprobados con al menos cuatro cuentas: empleado, líder y dos de TH.

### Mejora propuesta: asistente de IA

Solo después de verificar la app sin él, y con la licencia confirmada. Diseño, prompt y pruebas en [asistente.md](asistente.md).

> Construye scrAsistente según docs/asistente.md. Prueba B1-B5 y no cambies scrSolicitud.

**Evidencia:** B1-B5 comprobados.

### Fase 6: Publicación

Empaquetar app y flujo en una solución, publicar, compartir con un grupo pequeño y activar el [aviso anual de festivos](cargar-festivos.md).

## 6. Decisiones de diseño

| Decisión | Motivo |
|---|---|
| Un solo `Estado`, no uno por aprobador | Con dos, un rechazo del líder puede seguir viéndose como pendiente |
| Correos como texto, no columnas Persona | Escribir columnas Persona desde la app es frágil |
| El líder sale de `Empleados` | Si el empleado lo elige, puede elegir a cualquiera |
| Un flujo, no uno por tipo | Los tres tipos solo difieren en la validación |
| El flujo repite las validaciones | La app no es una barrera de seguridad |
| Rechazar si faltan festivos | Es mejor detenerse que contar mal los días |
| El asistente llena el formulario, pero no envía | Un error de la IA se ve y se corrige antes de crear la solicitud |
| Saldo de días fuera de alcance | Requiere historial laboral y reglas que TH debe definir |

## 7. Para reutilizar el método

1. Escribir las reglas con ejemplos concretos y convertirlos en pruebas.
2. Fijar nombres de datos y estados antes de construir.
3. Hacer un prototipo y corregir el proceso ahí.
4. Crear un skill solo para tareas repetidas, con un final comprobable.
5. Separar lo que el agente puede hacer solo de lo que necesita aprobación.
6. Empezar con una pieza pequeña de extremo a extremo.
7. Usar datos ficticios hasta la publicación.
