# Construcción manual

Los mismos pasos de la [guía con IA](guia-construccion.md), hechos en los portales de Microsoft. Las fórmulas, columnas y expresiones se copian de la [especificación](especificacion.md). Los nombres de los menús pueden variar según la versión y el idioma.

Se puede cambiar de ruta al terminar cualquier parte, porque ambas usan los mismos nombres.

## Parte 1: SharePoint

1. Crear un sitio de equipo de prueba.
2. Configuración del sitio > Configuración regional: (UTC-05:00) Bogotá, Lima, Quito.
3. Crear `Empleados` y `Solicitudes` con las columnas de la sección 2. Escribir el nombre definitivo al crear cada columna: el nombre interno no cambia después.
4. En las columnas de fecha sin hora, elegir *solo fecha*.
5. En `Solicitudes`, indexar `EmpleadoCorreo` y `LiderCorreo`.
6. Crear la biblioteca `Documentos_Solicitudes`.
7. Cargar los festivos con [esta guía](cargar-festivos.md) y los empleados de `datos/Empleados.csv`, cambiando los correos de ejemplo por cuentas de prueba.
8. Aplicar los permisos de la sección 2.

**Comprobar:** crear una solicitud a mano con fecha 15 de marzo de 2027 y ver que sigue siendo 15. Borrarla.

## Parte 2: Power Apps

1. Crear una app de lienzo en blanco, formato teléfono, llamada `TimeOff 365`.
2. Datos > Agregar datos > SharePoint: conectar las tres listas.
3. Pegar `App.OnStart` y ejecutarlo desde el menú de App.
4. Crear las cuatro pantallas vacías con su nombre, para que `Navigate` las encuentre.
5. `scrInicio`: encabezado, saludo y cuatro botones.
6. `scrSolicitud`: insertar los controles, renombrarlos y después pegar las fórmulas en este orden: `OnChange` de las fechas, `lblError.Text`, `btnEnviar.DisplayMode` y `btnEnviar.OnSelect`.
7. `scrMisSolicitudes`: galería vertical con `Items`, textos y color del estado. En `OnSelect`: `Set(gSolicitud; ThisItem);; Navigate(scrDetalle)`.
8. `scrDetalle`: etiquetas que leen `gSolicitud`.
9. Abrir el comprobador de la aplicación y corregir errores y advertencias de delegación.

**Comprobar:** del 15 al 29 de marzo de 2027 muestra 7 días. Una fecha de mañana deshabilita Enviar. Al enviar, aparece una fila en `Solicitudes`.

## Parte 3: Power Automate

Crear un flujo automatizado con *Cuando se crea un elemento* y probar al final de cada tramo.

### Tramo A: validar (pasos 1-8)

1. Agregar un ámbito `Proceso` y trabajar dentro de él.
2. Agregar las acciones *Redactar* de los pasos 1, 4 y 5. Renombrar cada acción **antes** de usarla en una expresión.
3. *Obtener elementos* de `Empleados`, con filtro por correo.
4. Retirar permisos y conceder lectura.
5. *Obtener elementos* de `Festivos`, con un límite superior a 100.
6. Crear el cálculo de días hábiles de la sección 5.
7. Agregar una condición por regla. En cada rechazo: *Actualizar elemento*, notificar y *Terminar* con estado Correcto, porque un rechazo no es un fallo.
8. Pasar a `Pendiente líder`.

**Comprobar:** una solicitud válida queda en `Pendiente líder`; una para mañana, en `Rechazada` con motivo.

### Tramo B: líder (pasos 9-10)

1. Agregar *Iniciar y esperar una aprobación*, asignada al líder.
2. Configuración de la acción > Tiempo de espera: `PT5M` para probar.
3. Condición sobre `outcome`: aprobar continúa; lo demás rechaza con el comentario.
4. Rama paralela que se ejecuta solo si la aprobación *agotó el tiempo de espera*: rechazar por vencimiento.

**Comprobar:** aprobar, rechazar y dejar vencer. Son tres ejecuciones.

### Tramo C: TH (paso 11)

Repetir el tramo B con las personas `EsTH` activas, separadas por `;` y sin el solicitante. Si no queda nadie, rechazar y avisar.

### Tramo D: PDF y cierre (pasos 12-14)

1. Crear el archivo HTML en OneDrive, convertirlo a PDF y guardarlo en la biblioteca.
2. Actualizar `Estado`, `FechaAprobacionTH` y `RutaPDF`.
3. Notificar al empleado.
4. Agregar el ámbito `Captura`, que se ejecuta si `Proceso` falló o agotó el tiempo, y avisa a TH.
5. Volver los tiempos de espera a `P5D`.

**Comprobar:** el PDF abre con las dos fechas de aprobación.

## Parte 4: Cierre

1. Ejecutar los criterios A1-A9 con cuentas distintas.
2. Anotar los problemas en [problemas-y-soluciones.md](problemas-y-soluciones.md).
3. Publicar y compartir primero con un grupo pequeño.
4. Mejora propuesta, con licencia confirmada: agregar el [asistente de IA](asistente.md).
