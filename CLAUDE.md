# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Qué es este proyecto

TimeOff 365: solicitudes de vacaciones y días libres para **Veltramar, una empresa ficticia**, sobre Power Apps, SharePoint y Power Automate. El repositorio contiene el diseño, las reglas probadas, un prototipo HTML y los skills para construirla. **La app real aún no está desplegada**: no presentar el prototipo ni el GIF como si lo fuera.

## Comandos

```bash
node --test pruebas/*.test.js                                        # todas las pruebas
node --test --test-name-pattern="anticipación" pruebas/*.test.js     # una prueba
node herramientas/generar_festivos.js 2027 2028                      # reescribe datos/Festivos.csv
python herramientas/generar_gif.py                                   # regenera docs/demo.gif (Chrome o Edge, y Pillow)
```

El prototipo no necesita servidor: abrir `prototipo/index.html`. GitHub Pages publica `main` en https://jefferdaniel-dev.github.io/TimeOff-365/prototipo/.

## Cómo encajan las piezas

- `docs/especificacion.md` es la fuente de verdad de nombres, estados, fórmulas y reglas. Si algo cambia, cambia primero ahí.
- `prototipo/reglas.js` es la versión ejecutable de las reglas. La usan las pruebas y el prototipo. Las fórmulas de la app y las expresiones del flujo deben dar los mismos resultados.
- `prototipo/index.html` también es la fuente del GIF: con `?cuadro=N` muestra el cuadro N de la demostración, que `herramientas/generar_gif.py` captura.
- `prototipo/asistente.js` imita con reglas al asistente de IA, que en la app real sería un prompt (`docs/asistente.md`). Es una mejora propuesta, no parte de la solución base. El asistente prepara la solicitud; nunca la envía ni decide reglas.
- App y flujo solo se comunican por las columnas de la lista `Solicitudes`. Renombrar una columna o un valor de `Estado` o `Tipo` afecta a ambos.
- La app valida para orientar; el flujo decide. Toda regla debe estar en el flujo.

Orden de construcción y reparto de tareas: `docs/guia-construccion.md` (con IA) y `docs/construccion-manual.md`. Procedimientos: `.claude/skills/`.

Antes de depurar, buscar en `docs/problemas-y-soluciones.md`. Al resolver algo nuevo, registrarlo ahí con su origen real: no marcar como *Ocurrido* lo que no ocurrió.

## Reglas del repositorio

- Solo datos ficticios. Los correos usan el dominio `.example`.
- `privado/` contiene los documentos originales, excluidos de git. No copiar de ahí nombres, marca ni textos, ni publicarlo.
- Las fórmulas Power Fx se documentan con separadores en español (`;` y `;;`); las expresiones de Power Automate usan coma.
- Es un proyecto de portafolio. Distinguir siempre el MVP anterior (hecho a mano con IA como guía, parcial), esta versión (diseño y prototipo) y lo pendiente. No atribuir resultados, usuarios ni despliegues que no existieron.
