// Sustituto local del asistente de IA, solo para la simulación: reconoce frases sencillas con reglas.
// En la app real lo hace un prompt de IA con el mismo contrato de salida (docs/asistente.md).
(function (raiz) {
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const normalizar = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\bprimero\b/g, '1').replace(/\bsetiembre\b/g, 'septiembre');

  function armar(anio, mes, dia) {
    const f = new Date(Date.UTC(anio, mes - 1, dia));
    return f.getUTCMonth() === mes - 1 && f.getUTCDate() === dia ? f.toISOString().slice(0, 10) : '';
  }

  // Sin año explícito se usa la próxima vez que ocurre esa fecha.
  function leerFechas(texto, hoy, previo) {
    const patron = new RegExp(`\\b(\\d{1,2})\\b(?!\\s*dias?\\b)(?:\\s+(?:de\\s+)?(${MESES.join('|')})\\b(?:\\s+(?:de\\s+|del\\s+)?(20\\d\\d)\\b)?)?`, 'g');
    const partes = [...texto.matchAll(patron)].map((m) => ({ dia: Number(m[1]), mes: MESES.indexOf(m[2]) + 1, anio: Number(m[3]) || 0 }));
    for (let i = partes.length - 2; i >= 0; i--) {
      if (!partes[i].mes) partes[i].mes = partes[i + 1].mes;
      if (!partes[i].anio && partes[i].mes <= partes[i + 1].mes) partes[i].anio = partes[i + 1].anio;
    }
    let desde = previo.inicio || hoy;
    return partes.slice(0, 2).map((p) => {
      const mes = p.mes || (previo.inicio ? Number(previo.inicio.slice(5, 7)) : 0);
      if (!mes) return '';
      const base = Number(desde.slice(0, 4));
      let fecha = armar(p.anio || base, mes, p.dia);
      if (fecha && !p.anio && fecha < desde) fecha = armar(base + 1, mes, p.dia);
      if (fecha) desde = fecha;
      return fecha;
    }).filter(Boolean);
  }

  // Devuelve { tipo, inicio, regreso, pregunta }. pregunta queda vacía cuando no falta nada.
  function interpretar(mensaje, { hoy, previo = {} }) {
    const t = normalizar(mensaje);
    const tipo = /cumple/.test(t) ? 'Cumpleaños' : /familia\b/.test(t) && !/vacacion/.test(t) ? 'Día de la Familia' : /vacacion/.test(t) ? 'Vacaciones' : previo.tipo || '';
    const base = tipo === previo.tipo || !previo.tipo ? previo : {};
    let { inicio = '', regreso = '' } = base;
    const esperaRegreso = tipo === 'Vacaciones' && inicio && (!regreso || /regres|vuelv|hasta/.test(t));
    const dosFechas = leerFechas(t, hoy, {});
    const fechas = esperaRegreso && dosFechas.length < 2 ? leerFechas(t, hoy, { inicio }) : dosFechas;
    if (fechas.length === 2) [inicio, regreso] = fechas;
    else if (fechas.length === 1) { if (esperaRegreso) regreso = fechas[0]; else inicio = fechas[0]; }
    if (tipo !== 'Vacaciones') regreso = tipo ? '' : regreso;

    const pregunta = !tipo ? '¿Qué necesitas: vacaciones, cumpleaños o Día de la Familia?'
      : !inicio ? (tipo === 'Vacaciones' ? '¿Qué día empiezan y qué día regresas? Por ejemplo: del 15 al 29 de marzo.' : '¿Para qué fecha? Por ejemplo: el 5 de abril.')
      : tipo === 'Vacaciones' && !regreso ? '¿Qué día regresas a trabajar?' : '';
    return { tipo, inicio, regreso, pregunta };
  }

  if (typeof module !== 'undefined') module.exports = { interpretar };
  else raiz.Asistente = { interpretar };
})(globalThis);
