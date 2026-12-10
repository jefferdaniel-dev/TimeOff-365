---
name: verificar-entrega
description: Verifica que la especificación, las listas, la app y el flujo de TimeOff 365 coinciden y cumplen los criterios de aceptación. Usar antes de dar por terminada una fase, publicar, o después de cambiar una columna, un estado o una regla.
---

# Verificar una entrega

Solo comprueba e informa. No corrijas durante la verificación.

1. Ejecuta `node --test pruebas/*.test.js`.
2. Compara cada columna, tipo de solicitud y estado en la especificación, la lista, la app y el flujo. Deben ser idénticos, con tildes y mayúsculas.
3. Comprueba que cada regla R1-R9 está donde indica la tabla. Una regla que solo está en la app no protege nada.
4. Ejecuta los criterios A1-A9 de la sección 6 con las cuentas de prueba correspondientes. Las pruebas de permisos no valen desde una cuenta administradora.
5. Comprueba que `Festivos` cubre el año siguiente.
6. Busca datos reales de personas o empresas en el repositorio.

## Informe

| Criterio | Resultado | Evidencia |
|---|---|---|
| A1 | Cumple / No cumple / Sin comprobar | Enlace, captura o ID |

Sin evidencia, el resultado es **Sin comprobar**. El prototipo no cuenta como evidencia de la app real. Cierra con los fallos por gravedad y si se puede publicar.
