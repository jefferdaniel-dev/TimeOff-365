# TimeOff 365

**Pedir vacaciones sin Excel ni correos de seguimiento.** El empleado solicita desde su teléfono, su líder y Talento Humano aprueban desde Teams o el correo, y todo queda registrado en SharePoint.

`Power Apps` · `Power Automate` · `SharePoint` · `Microsoft Teams` · `Power Fx` · `Agentes de IA`

### [▶ Probar la simulación en el navegador](https://jefferdaniel-dev.github.io/TimeOff-365/prototipo/)

![Una empleada pide vacaciones al asistente de la app, su líder aprueba en Teams, Talento Humano aprueba por correo y SharePoint se actualiza en cada paso](docs/demo.gif)

> Esta es una simulación para ayudar a entender el funcionamiento, no una grabación de la app. La empresa, Veltramar, y sus datos son ficticios.

## El problema y la solución

| Antes | Con TimeOff 365 |
|---|---|
| Formatos sueltos en Excel o Word | Una app con solo los campos necesarios |
| Días hábiles contados a mano | Cálculo automático con festivos de Colombia |
| Aprobaciones perdidas entre mensajes | Respuesta desde Teams o correo, con límite de 5 días |
| Nadie sabe en qué va la solicitud | Un estado visible para todos los implicados |

## Cómo funciona

```mermaid
flowchart TD
    A[Empleado<br>Power Apps] --> B[(SharePoint<br>Solicitudes)]
    B --> C{Power Automate<br>valida las reglas}
    C -->|No cumple| R[Rechazada<br>con motivo]
    C -->|Cumple| D[Líder<br>Teams o correo]
    D -->|Rechaza o vence| R
    D -->|Aprueba| E[Talento Humano<br>Teams o correo]
    E -->|Rechaza o vence| R
    E -->|Aprueba| F[PDF y aviso<br>al empleado]
```

## Mi experiencia con esta solución

Construí el primer MVP para una empresa en la que trabajé. Lo hice **a mano en Power Platform, con la IA como guía**: yo configuraba, probaba y decidía, y la IA me ayudaba con fórmulas, errores y documentación.

- **Funcionando:** modelo de datos en SharePoint, envío de solicitudes desde la app, cálculo de días hábiles y un flujo que valida la anticipación.
- **Diseñado, sin terminar:** aprobaciones, PDF y reporte mensual.

Este repositorio es una versión nueva, sin información de esa empresa. Corrige lo que aprendí y da el siguiente paso: **que la IA orqueste la construcción** mientras una persona define, autoriza y verifica.

| | Primer MVP | Esta versión |
|---|---|---|
| La IA | Responde dudas | Construye con herramientas y skills |
| Yo | Construyo cada pieza | Defino, autorizo y compruebo |
| Las reglas | Dentro de las fórmulas | En código con pruebas, antes de construir |
| Estado | Parcial | Diseño y simulación; falta desplegar |

## Qué hay detrás

- **Reglas probadas:** anticipación, días hábiles, límites por año y semestre, y años sin festivos cargados.
- **Seguridad desde el diseño:** el flujo vuelve a validar, nadie aprueba su propia solicitud y un error nunca aprueba por defecto.
- **Listo para un agente:** especificación única, cuatro [skills](.claude/skills) y criterios de aceptación con evidencia.
- **Aprendizaje documentado:** [18 problemas](docs/problemas-y-soluciones.md), separando los que ocurrieron, los detectados en revisión y los previsibles.

## Mejora propuesta: un asistente de IA

El empleado escribe "Quiero vacaciones del 15 al 29 de marzo" y la app le prepara la solicitud. La IA solo interpreta el mensaje: la persona revisa y envía, y el flujo valida como siempre.

Es viable en Power Apps, con licencia adicional. Está diseñado y se puede ver en la simulación, que usa reglas sencillas en lugar de IA. Opciones, costos y pruebas: [propuesta del asistente](docs/asistente.md).

## Explorar

| Si quieres ver... | Abre |
|---|---|
| El diseño completo | [Especificación](docs/especificacion.md) |
| Cómo construirla con IA | [Guía con IA](docs/guia-construccion.md) |
| Cómo construirla a mano | [Guía manual](docs/construccion-manual.md) |
| Cómo se mantienen los festivos | [Cargar festivos](docs/cargar-festivos.md) |

**[Prueba la simulación](https://jefferdaniel-dev.github.io/TimeOff-365/prototipo/)**, o abre `prototipo/index.html` si descargaste el repositorio. Puedes enviar una solicitud, responderla desde Teams o correo y ver cómo cambian las listas.

Las pruebas necesitan Node.js:

```bash
node --test pruebas/*.test.js
```
