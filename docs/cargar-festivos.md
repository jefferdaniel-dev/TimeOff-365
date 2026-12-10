# Cargar los festivos

Los festivos se calculan, no se escriben a mano. Incluyen los fijos, los que pasan al lunes y los que dependen de Semana Santa.

**Cuándo:** en octubre, para el año siguiente. En diciembre ya se solicitan fechas de enero, y sin festivos la app rechaza la solicitud (regla R7).

**Responsable:** TH. Debe comparar el resultado con el calendario oficial, por si una ley cambió algún festivo.

## Primera carga

1. Generar el archivo con el año actual y el siguiente:

   ```powershell
   node herramientas/generar_festivos.js 2026 2027
   ```

2. En SharePoint: Nuevo > Lista > **Desde CSV**, y elegir `datos/Festivos.csv`.
3. Antes de crear, comprobar los tipos: `Title` como título y `Fecha` como **fecha y hora**, no texto.
4. Nombrar la lista `Festivos`. En la configuración de `Fecha`, dejar *solo fecha*, obligatoria y con **valores únicos**. Esto último impide cargar dos veces el mismo día.

Si la importación desde CSV no está disponible, crear la lista a mano y usar el método anual.

## Cada año

1. Copiar las filas al portapapeles:

   ```powershell
   node herramientas/generar_festivos.js --pegar 2028 | Set-Clipboard
   ```

2. Abrir `Festivos` > **Editar en vista de cuadrícula**.
3. Seleccionar la primera celda vacía de `Title`, pegar y salir de la cuadrícula.

Las fechas van como día/mes/año, así que el sitio debe tener configuración regional de Colombia.

## Comprobar

- Hay 18 filas por año. Si dos festivos caen el mismo día, SharePoint rechazará el segundo: es correcto, basta con uno.
- Reyes Magos está en enero. Si aparece en otro mes, se invirtieron día y mes: borrar las filas nuevas, corregir la configuración regional y repetir.
- En la app, después de reabrirla, del 15 al 29 de marzo de 2027 da 7 días.

## Aviso automático

Para no depender de la memoria de alguien, crear el flujo programado `TimeOff - Revisar festivos`:

1. *Periodicidad*: cada semana, zona horaria de Bogotá.
2. *Obtener elementos* de `Festivos`, límite 1, con este filtro:

   ```
   Fecha ge '@{add(int(formatDateTime(utcNow(), 'yyyy')), 1)}-01-01'
   ```

3. Condición: es octubre o después **y** no hay resultados:

   ```
   @and(greaterOrEquals(int(formatDateTime(utcNow(), 'MM')), 10), empty(outputs('Obtener_festivos')?['body/value']))
   ```

4. Si se cumple, avisar a TH con un enlace a esta guía. El aviso se repite cada semana hasta que se carguen.
