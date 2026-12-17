<div align="center">

<img src="docs/readme/portada.svg" alt="TimeOff 365: pedir vacaciones sin Excel ni correos de seguimiento" width="100%">

<p><b>Pedir vacaciones sin Excel ni correos de seguimiento.</b><br>El empleado solicita desde su teléfono, su líder y Talento Humano aprueban desde Teams o el correo, y todo queda registrado en SharePoint.</p>

<p>
<img src="https://img.shields.io/badge/Power_Apps-FF9E64?style=flat-square&logo=powerapps&logoColor=1A1B26" alt="Power Apps">
<img src="https://img.shields.io/badge/Power_Automate-FF9E64?style=flat-square&logo=powerautomate&logoColor=1A1B26" alt="Power Automate">
<img src="https://img.shields.io/badge/Power_Fx-FF9E64?style=flat-square" alt="Power Fx">
<img src="https://img.shields.io/badge/SharePoint-7DCFFF?style=flat-square&logo=microsoftsharepoint&logoColor=1A1B26" alt="SharePoint">
<img src="https://img.shields.io/badge/Microsoft_Teams-7DCFFF?style=flat-square&logo=microsoftteams&logoColor=1A1B26" alt="Microsoft Teams">
<img src="https://img.shields.io/badge/Agentes_de_IA-BB9AF7?style=flat-square&logo=anthropic&logoColor=1A1B26" alt="Agentes de IA">
</p>

<a href="https://jefferdaniel-dev.github.io/TimeOff-365/prototipo/">▶ Probar la simulación</a> · <a href="#-así-se-ve">🎬 Así se ve</a> · <a href="#-el-problema">🎯 El problema</a> · <a href="#️-cómo-funciona">⚙️ Cómo funciona</a> · <a href="#-empezar">🚀 Empezar</a> · <a href="#-retos-con-la-ia">🤖 Retos con la IA</a> · <a href="#-pendientes">✅ Pendientes</a>

</div>

## 🎬 Así se ve

<p align="center"><img src="docs/demo.gif" alt="Una empleada pide vacaciones al asistente de la app, su líder aprueba en Teams, Talento Humano aprueba por correo y SharePoint se actualiza en cada paso" width="100%"></p>

> Esta es una simulación para ayudar a entender el funcionamiento, no una grabación de la app. La empresa, Veltramar, y sus datos son ficticios.

## 🎯 El problema

| Antes | Con TimeOff 365 |
|---|---|
| Formatos sueltos en Excel o Word | Una app con solo los campos necesarios |
| Días hábiles contados a mano | Cálculo automático con festivos de Colombia |
| Aprobaciones perdidas entre mensajes | Respuesta desde Teams o correo, con límite de 5 días |
| Nadie sabe en qué va la solicitud | Un estado visible para todos los implicados |

## ✨ Qué hace

<table>
  <tr>
    <td width="50%">📱 <b>Solicitud desde el teléfono</b><br>Una app con solo los campos necesarios.</td>
    <td width="50%">📅 <b>Días hábiles automáticos</b><br>Se cuentan solos, con los festivos de Colombia.</td>
  </tr>
  <tr>
    <td>✅ <b>Aprobación en Teams o correo</b><br>El líder y Talento Humano responden donde ya trabajan, con un límite de 5 días.</td>
    <td>👀 <b>Estado visible</b><br>Todos los implicados ven en qué va la solicitud. Al aprobar, se genera un PDF y se avisa al empleado.</td>
  </tr>
  <tr>
    <td>🛡️ <b>Seguridad desde el diseño</b><br>El flujo vuelve a validar, nadie aprueba su propia solicitud y un error nunca aprueba por defecto.</td>
    <td>🤖 <b>Listo para un agente</b><br>Especificación única, cuatro <a href=".claude/skills">skills</a> y criterios de aceptación con evidencia.</td>
  </tr>
</table>

### Mejora propuesta: un asistente de IA

El empleado escribe "Quiero vacaciones del 15 al 29 de marzo" y la app le prepara la solicitud. La IA solo interpreta el mensaje: la persona revisa y envía, y el flujo valida como siempre.

Es viable en Power Apps, con licencia adicional. Está diseñado y se puede ver en la simulación, que usa reglas sencillas en lugar de IA. Opciones, costos y pruebas: [propuesta del asistente](docs/asistente.md).

## ⚙️ Cómo funciona

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#24283b','primaryTextColor':'#c0caf5','primaryBorderColor':'#7aa2f7','lineColor':'#7dcfff','fontFamily':'Segoe UI, Helvetica, Arial'}}}%%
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

## 🚀 Empezar

**[Prueba la simulación](https://jefferdaniel-dev.github.io/TimeOff-365/prototipo/)**, o abre `prototipo/index.html` si descargaste el repositorio. Puedes enviar una solicitud, responderla desde Teams o correo y ver cómo cambian las listas.

Para construir la solución real, sigue la [guía con IA](docs/guia-construccion.md) o la [guía manual](docs/construccion-manual.md).

## 📁 Estructura

```
prototipo/      # Simulación en el navegador: reglas, asistente y pantallas
pruebas/        # Pruebas de las reglas y del asistente (Node.js)
datos/          # Empleados y festivos de ejemplo en CSV
herramientas/   # Generador de festivos y del GIF
docs/           # Especificación, guías, festivos, asistente y problemas
.claude/skills/ # Skills para construir la solución con un agente
```

## 🧪 Pruebas

Las reglas están probadas en código antes de construir: anticipación, días hábiles, límites por año y semestre, y años sin festivos cargados. El asistente también tiene sus pruebas. Necesitan Node.js:

```bash
node --test pruebas/*.test.js
```

## 🤖 Retos con la IA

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

| Reto | Mi aporte |
|---|---|
| Error al guardar una columna Persona | Copié el error exacto y decidí guardar los correos como texto en lugar de una columna Persona |
| El formulario exige campos que no se ven | Revisé qué columnas eran obligatorias para que la IA las comparara con la fórmula |
| La fecha se guardaba un día antes | Cambié la zona horaria del sitio a Bogotá y comprobé con una fecha de prueba |

**[Leer los 18 problemas y cómo se resolvieron →](docs/problemas-y-soluciones.md)**

## ✅ Pendientes

- [x] Modelo de datos, envío desde la app, días hábiles y validación de anticipación en el primer MVP
- [x] Especificación, reglas probadas en código y skills para construir con un agente
- [x] Simulación en el navegador, con el asistente de IA diseñado
- [ ] Construir y desplegar esta versión en Power Platform
- [ ] Confirmar en un entorno real las soluciones de los 18 problemas
- [ ] Asistente de IA dentro de Power Apps (necesita licencia adicional)

## 📚 Documentación

| Si quieres ver... | Abre |
|---|---|
| El diseño completo | [Especificación](docs/especificacion.md) |
| Cómo construirla con IA | [Guía con IA](docs/guia-construccion.md) |
| Cómo construirla a mano | [Guía manual](docs/construccion-manual.md) |
| Cómo se mantienen los festivos | [Cargar festivos](docs/cargar-festivos.md) |
| Cómo funcionaría el asistente | [Propuesta del asistente](docs/asistente.md) |
| Qué falló y cómo se resolvió | [Problemas y soluciones](docs/problemas-y-soluciones.md) |
