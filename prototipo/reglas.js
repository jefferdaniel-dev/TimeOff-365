// Reglas de negocio de TimeOff 365. Es la versión ejecutable de docs/especificacion.md (sección 4).
// Fechas como texto 'AAAA-MM-DD' para no depender de la zona horaria.
(function (raiz) {
  const DIA_MS = 86400000;
  const TIPOS = ['Vacaciones', 'Cumpleaños', 'Día de la Familia'];
  const ANTICIPACION = 30;
  const MIN_VACACIONES = 2;

  const aFecha = (iso) => new Date(iso + 'T00:00:00Z');
  const aIso = (fecha) => fecha.toISOString().slice(0, 10);
  const sumarDias = (iso, n) => aIso(new Date(aFecha(iso).getTime() + n * DIA_MS));
  const diferencia = (desde, hasta) => Math.round((aFecha(hasta) - aFecha(desde)) / DIA_MS);
  const anio = (iso) => Number(iso.slice(0, 4));
  const semestre = (iso) => (Number(iso.slice(5, 7)) <= 6 ? 1 : 2);

  function domingoDePascua(a) {
    const c = Math.floor(a / 100), g = a % 19, k = Math.floor((c - 17) / 25);
    let i = (c - Math.floor(c / 4) - Math.floor((c - k) / 3) + 19 * g + 15) % 30;
    i -= Math.floor(i / 28) * (1 - Math.floor(i / 28) * Math.floor(29 / (i + 1)) * Math.floor((21 - g) / 11));
    const j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7;
    const l = i - j, mes = 3 + Math.floor((l + 40) / 44), dia = l + 28 - 31 * Math.floor(mes / 4);
    return aIso(new Date(Date.UTC(a, mes - 1, dia)));
  }

  // Festivos de Colombia: fijos, trasladados al lunes (Ley 51 de 1983) y relativos a Pascua.
  function festivosColombia(a) {
    const pascua = domingoDePascua(a);
    const alLunes = (iso) => sumarDias(iso, (8 - aFecha(iso).getUTCDay()) % 7);
    return [
      ['Año Nuevo', `${a}-01-01`],
      ['Reyes Magos', alLunes(`${a}-01-06`)],
      ['San José', alLunes(`${a}-03-19`)],
      ['Jueves Santo', sumarDias(pascua, -3)],
      ['Viernes Santo', sumarDias(pascua, -2)],
      ['Día del Trabajo', `${a}-05-01`],
      ['Ascensión del Señor', sumarDias(pascua, 43)],
      ['Corpus Christi', sumarDias(pascua, 64)],
      ['Sagrado Corazón', sumarDias(pascua, 71)],
      ['San Pedro y San Pablo', alLunes(`${a}-06-29`)],
      ['Independencia de Colombia', `${a}-07-20`],
      ['Batalla de Boyacá', `${a}-08-07`],
      ['Asunción de la Virgen', alLunes(`${a}-08-15`)],
      ['Día de la Raza', alLunes(`${a}-10-12`)],
      ['Todos los Santos', alLunes(`${a}-11-01`)],
      ['Independencia de Cartagena', alLunes(`${a}-11-11`)],
      ['Inmaculada Concepción', `${a}-12-08`],
      ['Navidad', `${a}-12-25`],
    ].map(([nombre, fecha]) => ({ nombre, fecha }));
  }

  // Cuenta desde inicio (incluido) hasta regreso (excluido).
  function diasHabiles(inicio, regreso, festivos) {
    const fechas = new Set(festivos.map((f) => f.fecha));
    let total = 0;
    for (let d = inicio; d < regreso; d = sumarDias(d, 1)) {
      const diaSemana = aFecha(d).getUTCDay();
      if (diaSemana !== 0 && diaSemana !== 6 && !fechas.has(d)) total++;
    }
    return total;
  }

  // previas: solicitudes anteriores del mismo empleado [{ tipo, inicio, estado }]
  function validar({ tipo, inicio, regreso }, { hoy, festivos, previas = [] }) {
    const error = (mensaje) => ({ ok: false, dias: 0, mensaje });
    if (!TIPOS.includes(tipo)) return error('Tipo de solicitud no válido.');
    if (!inicio) return error('Selecciona la fecha.');
    const esVacaciones = tipo === 'Vacaciones';
    if (esVacaciones && !regreso) return error('Selecciona la fecha de regreso.');
    const fin = esVacaciones ? regreso : sumarDias(inicio, 1);
    if (fin <= inicio) return error('El regreso debe ser posterior al inicio.');
    if (diferencia(hoy, inicio) < ANTICIPACION) return error(`Se requieren ${ANTICIPACION} días de anticipación.`);

    const ultimoDia = sumarDias(fin, -1);
    for (let a = anio(inicio); a <= anio(ultimoDia); a++) {
      if (!festivos.some((f) => anio(f.fecha) === a)) return error(`No hay festivos cargados para ${a}.`);
    }

    const dias = diasHabiles(inicio, fin, festivos);
    if (esVacaciones && dias < MIN_VACACIONES) return { ...error(`Mínimo ${MIN_VACACIONES} días hábiles.`), dias };
    if (!esVacaciones && dias !== 1) return error('La fecha debe ser un día hábil.');

    const activas = previas.filter((p) => p.tipo === tipo && p.estado !== 'Rechazada' && anio(p.inicio) === anio(inicio));
    if (tipo === 'Cumpleaños' && activas.length) return error('Ya hay una solicitud de cumpleaños para ese año.');
    if (tipo === 'Día de la Familia' && activas.some((p) => semestre(p.inicio) === semestre(inicio)))
      return error('Ya hay una solicitud de Día de la Familia en ese semestre.');
    return { ok: true, dias, mensaje: '' };
  }

  // respuesta: 'Aprobar' | 'Rechazar' | 'Vencida'
  function siguienteEstado(estado, respuesta) {
    if (estado !== 'Pendiente líder' && estado !== 'Pendiente TH') throw new Error(`"${estado}" no espera respuesta`);
    if (respuesta !== 'Aprobar') return 'Rechazada';
    return estado === 'Pendiente líder' ? 'Pendiente TH' : 'Aprobada';
  }

  const api = { TIPOS, ANTICIPACION, sumarDias, festivosColombia, diasHabiles, validar, siguienteEstado };
  if (typeof module !== 'undefined') module.exports = api;
  else raiz.Reglas = api;
})(globalThis);
