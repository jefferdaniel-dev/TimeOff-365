# Especificación: TimeOff 365

Fuente de verdad para nombres, reglas y contratos. Veltramar es una empresa de logística **ficticia**; personas, correos y datos son inventados.

**Estado:** diseñada y prototipada. Las fórmulas y expresiones aún no se han ejecutado en un entorno de Power Platform.

## 1. Alcance

Un empleado solicita **Vacaciones**, **Cumpleaños** o **Día de la Familia**. Aprueba su líder y después Talento Humano (TH). Al final recibe un PDF.

Mejora propuesta, fuera de la solución base: un [asistente de IA](asistente.md) que prepara la solicitud a partir de un mensaje. Requiere licencia adicional.

Fuera de esta versión: saldo de días acumulados, cancelaciones, reporte mensual y panel de estadísticas.

| Pieza | Tecnología | Responsabilidad |
|---|---|---|
| App | Power Apps, lienzo de teléfono 640 × 1136 | Capturar y consultar |
| Datos | Listas de SharePoint | Guardar |
| Proceso | Un flujo de Power Automate | Validar, aprobar y notificar |
| Aprobación | Aprobaciones en Teams o correo | Decidir |

La app valida para ayudar al usuario. **El flujo vuelve a validar y su decisión es la que vale**, porque la lista se puede editar sin pasar por la app.

## 2. Datos

### `Solicitudes`

| Columna | Tipo | La escribe |
|---|---|---|
| Title | Texto | App: `Tipo - Nombre` |
| Tipo | Opción: `Vacaciones`, `Cumpleaños`, `Día de la Familia` | App |
| FechaInicio | Solo fecha | App |
| FechaRegreso | Solo fecha; vacía si no es Vacaciones | App |
| NumeroDias | Número | App; el flujo lo recalcula |
| Motivo | Varias líneas, texto sin formato | App |
| EmpleadoCorreo | Texto, indexada | App; el flujo lo reemplaza por el correo de *Creado por* |
| LiderCorreo | Texto, indexada | Flujo, desde `Empleados` |
| Estado | Opción (ver abajo), por defecto `En validación` | Flujo |
| MotivoRechazo | Varias líneas, texto sin formato | Flujo |
| FechaAprobacionLider, FechaAprobacionTH | Fecha y hora | Flujo |
| RutaPDF | Hipervínculo | Flujo |

```
En validación ──> Pendiente líder ──> Pendiente TH ──> Aprobada
      └──────────────────┴─────────────────┴─────────> Rechazada
```

### `Empleados` (la mantiene TH)

Title (nombre), Correo (texto en minúscula, único), LiderCorreo (texto en minúscula), Area (texto), EsTH (Sí/No), Activo (Sí/No). Muestra: `datos/Empleados.csv`.

### `Festivos` (la mantiene TH)

Title y Fecha (solo fecha, valores únicos). El año siguiente se carga en **octubre**, porque las solicitudes se hacen con 30 días de anticipación. Datos 2026-2027: `datos/Festivos.csv`. Procedimiento y aviso automático: [cargar-festivos.md](cargar-festivos.md).

### `Documentos_Solicitudes`

Biblioteca de PDF. Nombre: `{Año}_{ID}.pdf`, sin datos personales en la ruta.

### Permisos

| Recurso | Empleado | Líder | TH |
|---|---|---|---|
| `Solicitudes` | Crear; leer las propias | Leer las de su equipo | Control total |
| `Empleados`, `Festivos` | Leer | Leer | Editar |
| `Documentos_Solicitudes` | Leer los propios | Sin acceso | Control total |

Para crear elementos el empleado necesita permiso de contribuir. Por eso, lo primero que hace el flujo es retirar los permisos del elemento y conceder solo lectura al empleado y a su líder. Entre la creación y ese paso hay unos segundos en los que el elemento es editable: el flujo usa los datos del desencadenador, no los relee.

`Empleados` es legible para todos: no guardar ahí datos sensibles, como fecha de nacimiento, salario o documento.

## 3. App

### Variables

| Nombre | Contenido |
|---|---|
| `gCorreo` | Correo del usuario, en minúscula |
| `gEmpleado` | Su registro en `Empleados` |
| `gTipo` | Tipo elegido en el menú |
| `gInicio`, `gRegreso` | Fechas iniciales del formulario; vacías o preparadas por el asistente |
| `gDias` | Días hábiles calculados |
| `gSolicitud` | Solicitud abierta en el detalle |
| `colFestivos` | Festivos en memoria |

Las fórmulas siguientes usan la configuración regional en español: `;` separa argumentos y `;;` instrucciones.

**App.OnStart**

```powerfx
Set(gCorreo; Lower(User().Email));;
Set(gEmpleado; LookUp(Empleados; Correo = gCorreo));;
ClearCollect(colFestivos; Festivos)
```

### Pantallas

| Pantalla | Controles | Comportamiento |
|---|---|---|
| `scrInicio` | `lblSaludo`, `btnVacaciones`, `btnCumpleanos`, `btnFamilia`, `btnMisSolicitudes`, `btnAsistente` (mejora propuesta) | Si `gEmpleado` está vacío o inactivo, los botones de solicitud se deshabilitan y se indica contactar a TH |
| `scrSolicitud` | `lblTitulo`, `dpInicio`, `dpRegreso`, `lblDias`, `txtMotivo`, `lblError`, `btnEnviar`, `btnVolver` | `dpRegreso` solo es visible en Vacaciones |
| `scrMisSolicitudes` | `galSolicitudes`, `btnActualizar`, `btnVolverInicio` | El color del estado sale de `Estado` |
| `scrDetalle` | `lblTipo`, `lblFechas`, `lblEstado`, `lblMotivoRechazo`, `btnPDF`, `btnVolverLista` | `btnPDF` solo es visible si `RutaPDF` tiene valor |

**btnVacaciones.OnSelect** (los otros dos cambian el texto por `"Cumpleaños"` y `"Día de la Familia"`)

```powerfx
Set(gTipo; "Vacaciones");;
Set(gInicio; Blank());; Set(gRegreso; Blank());;
Reset(dpInicio);; Reset(dpRegreso);; Reset(txtMotivo);;
Navigate(scrSolicitud; ScreenTransition.Fade)
```

`DefaultDate` es `gInicio` en `dpInicio` y `gRegreso` en `dpRegreso`.

**scrSolicitud.OnVisible**, **dpInicio.OnChange** y **dpRegreso.OnChange** (la misma fórmula: `OnChange` no cubre las fechas que llegan ya puestas)

```powerfx
With(
  {
    ini: dpInicio.SelectedDate;
    fin: If(gTipo = "Vacaciones"; dpRegreso.SelectedDate; DateAdd(dpInicio.SelectedDate; 1; TimeUnit.Days))
  };
  Set(gDias;
    If(IsBlank(ini) || IsBlank(fin) || fin <= ini; 0;
      CountRows(
        Filter(
          AddColumns(Sequence(DateDiff(ini; fin; TimeUnit.Days)); Dia; DateAdd(ini; Value - 1; TimeUnit.Days));
          Weekday(Dia; StartOfWeek.Monday) <= 5 && !(Dia in colFestivos.Fecha)
        )
      )
    )
  )
)
```

**lblError.Text**

```powerfx
With(
  { ultimo: If(gTipo = "Vacaciones"; DateAdd(dpRegreso.SelectedDate; -1; TimeUnit.Days); dpInicio.SelectedDate) };
  If(
    IsBlank(dpInicio.SelectedDate); "Selecciona la fecha.";
    gTipo = "Vacaciones" && IsBlank(dpRegreso.SelectedDate); "Selecciona la fecha de regreso.";
    ultimo < dpInicio.SelectedDate; "El regreso debe ser posterior al inicio.";
    DateDiff(Today(); dpInicio.SelectedDate; TimeUnit.Days) < 30; "Se requieren 30 días de anticipación.";
    CountIf(colFestivos; Year(Fecha) = Year(dpInicio.SelectedDate)) = 0 ||
      CountIf(colFestivos; Year(Fecha) = Year(ultimo)) = 0; "Faltan festivos de ese año. Contacta a TH.";
    gTipo = "Vacaciones" && gDias < 2; "Mínimo 2 días hábiles.";
    gTipo <> "Vacaciones" && gDias <> 1; "La fecha debe ser un día hábil.";
    ""
  )
)
```

**btnEnviar.DisplayMode**

```powerfx
If(IsBlank(lblError.Text); DisplayMode.Edit; DisplayMode.Disabled)
```

**btnEnviar.OnSelect**

```powerfx
IfError(
  Patch(Solicitudes; Defaults(Solicitudes); {
    Title: gTipo & " - " & gEmpleado.Title;
    Tipo: {Value: gTipo};
    FechaInicio: dpInicio.SelectedDate;
    FechaRegreso: If(gTipo = "Vacaciones"; dpRegreso.SelectedDate; Blank());
    NumeroDias: gDias;
    Motivo: txtMotivo.Text;
    EmpleadoCorreo: gCorreo;
    Estado: {Value: "En validación"}
  });
  Notify("No se pudo enviar: " & FirstError.Message; NotificationType.Error);
  Navigate(scrMisSolicitudes; ScreenTransition.Fade)
)
```

**scrMisSolicitudes.OnVisible** y **btnActualizar.OnSelect**: `Refresh(Solicitudes)`

**galSolicitudes.Items**

```powerfx
SortByColumns(
  Filter(Solicitudes; gEmpleado.EsTH || EmpleadoCorreo = gCorreo || LiderCorreo = gCorreo);
  "ID"; SortOrder.Descending
)
```

**Color del estado**

```powerfx
Switch(ThisItem.Estado.Value;
  "Aprobada"; RGBA(22; 128; 87; 1);
  "Rechazada"; RGBA(185; 50; 50; 1);
  RGBA(161; 92; 7; 1))
```

### Estilo

Márgenes de 32 y contenido de 576 de ancho. Encabezado de 120 de alto.

| Uso | Color |
|---|---|
| Principal | `RGBA(11; 79; 89; 1)` |
| Acento | `RGBA(232; 111; 69; 1)` |
| Fondo | `RGBA(244; 247; 246; 1)` |
| Texto | `RGBA(28; 43; 46; 1)` |

El estado siempre se muestra con texto además de color.

## 4. Reglas de negocio

Versión ejecutable: `prototipo/reglas.js`. Casos: `pruebas/reglas.test.js`.

| # | Regla | App | Flujo |
|---|---|---|---|
| R1 | 30 días calendario de anticipación, según la fecha de Bogotá | Sí | Sí |
| R2 | Vacaciones: regreso posterior al inicio y mínimo 2 días hábiles | Sí | Sí |
| R3 | No cuentan sábados, domingos, festivos ni el día de regreso | Sí | Sí |
| R4 | Cumpleaños y Día de la Familia: un solo día, que debe ser hábil | Sí | Sí |
| R5 | Cumpleaños: uno por año del evento | No | Sí |
| R6 | Día de la Familia: uno por semestre del evento | No | Sí |
| R7 | Sin festivos cargados para el año, no se acepta la solicitud | Sí | Sí |
| R8 | Sin respuesta en 5 días, la solicitud se rechaza | No | Sí |
| R9 | Nadie aprueba su propia solicitud | No | Sí |

En R5 y R6 cuentan las solicitudes no rechazadas con **ID menor** que la actual. Así, si llegan dos a la vez, solo pasa la primera.

## 5. Flujo `TimeOff - Procesar solicitud`

**Desencadenador:** SharePoint, *Cuando se crea un elemento*, lista `Solicitudes`. No limitar la simultaneidad a 1: una aprobación pendiente bloquearía las demás.

Las expresiones de Power Automate separan argumentos con coma.

| Paso | Acción | Detalle |
|---|---|---|
| 1 | `Solicitante` | `toLower(triggerBody()?['Author']?['Email'])`. No confiar en `EmpleadoCorreo` |
| 2 | `Obtener_empleado` | `Empleados` con `Correo eq '…'`; debe haber uno, activo |
| 3 | `Restringir_permisos` | *Dejar de compartir* el elemento y conceder lectura a empleado y líder |
| 4 | `Hoy` | `convertTimeZone(utcNow(), 'UTC', 'SA Pacific Standard Time', 'yyyy-MM-dd')` |
| 5 | `Inicio`, `Fin` | `Fin` es `FechaRegreso`, o `Inicio` + 1 día si no es Vacaciones |
| 6 | `Dias_habiles` | Ver abajo |
| 7 | `Validar` | R1 a R7 y R9. Si falla: `Rechazada`, `MotivoRechazo`, notificar y terminar |
| 8 | `Marcar_pendiente_lider` | Escribe `EmpleadoCorreo`, `LiderCorreo`, `NumeroDias` y `Estado` |
| 9 | `Aprobacion_lider` | *Iniciar y esperar una aprobación*, primero en responder, notificaciones activadas y tiempo de espera `P5D`. Se puede responder desde Teams o desde el correo |
| 10 | `Marcar_pendiente_TH` | `Estado` y `FechaAprobacionLider` |
| 11 | `Aprobacion_TH` | Asignada a los `EsTH` activos, sin el solicitante. `P5D` |
| 12 | `Generar_PDF` | Crear HTML en OneDrive, *Convertir archivo* a PDF, guardar en la biblioteca y dar lectura al empleado |
| 13 | `Marcar_aprobada` | `Estado`, `FechaAprobacionTH` y `RutaPDF` |
| 14 | `Notificar` | Teams o correo al empleado |

**Días hábiles**

1. `Dias_calendario`: `div(sub(ticks(outputs('Fin')), ticks(outputs('Inicio'))), 864000000000)`. Si es menor que 1, rechazar antes de seguir.
2. *Seleccionar* `Fechas` desde `range(0, outputs('Dias_calendario'))`: `addDays(outputs('Inicio'), item(), 'yyyy-MM-dd')`
3. *Seleccionar* `Fechas_festivas` desde `Festivos`: `formatDateTime(item()?['Fecha'], 'yyyy-MM-dd')`
4. *Filtrar matriz* `Solo_habiles` desde `Fechas`:
   `@and(not(contains(createArray(0, 6), dayOfWeek(item()))), not(contains(body('Fechas_festivas'), item())))`
5. `Dias_habiles`: `length(body('Solo_habiles'))`

**Aprobaciones**

- Aprobada: `equals(outputs('Aprobacion_lider')?['body/outcome'], 'Approve')`.
- Comentario: `first(outputs('Aprobacion_lider')?['body/responses'])?['comments']`.
- El vencimiento **no** es un valor de `outcome`: la acción termina como *agotó el tiempo de espera*. Necesita una rama paralela con *Configurar ejecución posterior*.
- `triggerBody()` conserva los valores de la creación. Las fechas de aprobación para el PDF salen de variables del flujo.

**Errores:** los pasos 2 a 14 van en un ámbito `Proceso`. Si falla, un ámbito `Captura` avisa a TH con el ID y el enlace de la ejecución. Nunca aprueba por defecto.

## 6. Criterios de aceptación

| # | Prueba | Resultado esperado |
|---|---|---|
| A1 | Vacaciones del 15 al 29 de marzo de 2027 | 7 días hábiles; `Pendiente líder` |
| A2 | El líder aprueba desde Teams y TH desde el correo | `Aprobada`, dos fechas de aprobación y PDF que abre |
| A3 | El líder rechaza con comentario | `Rechazada`; el empleado ve el comentario |
| A4 | El líder no responde (probar con `PT5M`) | `Rechazada` por vencimiento |
| A5 | Crear en la lista, sin la app, una solicitud para mañana | El flujo la rechaza |
| A6 | Segunda solicitud de cumpleaños del año | El flujo la rechaza |
| A7 | El empleado intenta cambiar `Estado` en SharePoint | Sin permiso |
| A8 | Otro empleado abre la lista | No ve la solicitud |
| A9 | Una persona de TH hace una solicitud | Aprueba otra persona de TH |
