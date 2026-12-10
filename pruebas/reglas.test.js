const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../prototipo/reglas.js');

const festivos = [...R.festivosColombia(2026), ...R.festivosColombia(2027)];
const ctx = (extra) => ({ hoy: '2027-01-12', festivos, ...extra });
const mensaje = (s, extra) => R.validar(s, ctx(extra)).mensaje;

test('festivos colombianos de 2026 y 2027', () => {
  const fechas = (a) => R.festivosColombia(a).map((f) => f.fecha.slice(5)).join(' ');
  assert.equal(fechas(2026), '01-01 01-12 03-23 04-02 04-03 05-01 05-18 06-08 06-15 06-29 07-20 08-07 08-17 10-12 11-02 11-16 12-08 12-25');
  assert.equal(fechas(2027), '01-01 01-11 03-22 03-25 03-26 05-01 05-10 05-31 06-07 07-05 07-20 08-07 08-16 10-18 11-01 11-15 12-08 12-25');
});

test('días hábiles: sin fines de semana, festivos ni día de regreso', () => {
  assert.equal(R.diasHabiles('2026-06-22', '2026-06-27', festivos), 5);
  assert.equal(R.diasHabiles('2026-06-22', '2026-07-01', festivos), 6);
  assert.equal(R.diasHabiles('2026-08-05', '2026-08-10', festivos), 2);
  assert.equal(R.diasHabiles('2027-03-15', '2027-03-29', festivos), 7);
  assert.equal(R.diasHabiles('2027-02-01', '2027-03-15', festivos), 30, 'más de 31 días calendario');
});

test('anticipación: 29 días no, 30 sí', () => {
  assert.match(mensaje({ tipo: 'Cumpleaños', inicio: '2027-02-10' }), /anticipación/);
  assert.equal(mensaje({ tipo: 'Cumpleaños', inicio: '2027-02-11' }), '');
});

test('vacaciones: mínimo 2 días hábiles y regreso posterior', () => {
  assert.match(mensaje({ tipo: 'Vacaciones', inicio: '2027-03-15', regreso: '2027-03-16' }), /Mínimo/);
  assert.match(mensaje({ tipo: 'Vacaciones', inicio: '2027-03-15', regreso: '2027-03-15' }), /posterior/);
  assert.deepEqual(R.validar({ tipo: 'Vacaciones', inicio: '2027-03-15', regreso: '2027-03-17' }, ctx()), { ok: true, dias: 2, mensaje: '' });
});

test('rechaza años sin festivos cargados', () => {
  assert.match(mensaje({ tipo: 'Vacaciones', inicio: '2027-12-20', regreso: '2028-01-05' }), /2028/);
  assert.equal(mensaje({ tipo: 'Vacaciones', inicio: '2027-12-20', regreso: '2028-01-01' }), '');
});

test('un día libre debe caer en día hábil', () => {
  assert.match(mensaje({ tipo: 'Cumpleaños', inicio: '2027-03-22' }), /día hábil/);
  assert.match(mensaje({ tipo: 'Día de la Familia', inicio: '2027-03-20' }), /día hábil/);
});

test('cumpleaños: uno por año; las rechazadas no cuentan', () => {
  const previa = (estado) => ({ previas: [{ tipo: 'Cumpleaños', inicio: '2027-04-05', estado }] });
  const nueva = { tipo: 'Cumpleaños', inicio: '2027-09-01' };
  assert.match(mensaje(nueva, previa('Pendiente líder')), /ese año/);
  assert.equal(mensaje(nueva, previa('Rechazada')), '');
});

test('Día de la Familia: uno por semestre', () => {
  const previas = [{ tipo: 'Día de la Familia', inicio: '2027-04-05', estado: 'Aprobada' }];
  assert.match(mensaje({ tipo: 'Día de la Familia', inicio: '2027-06-30' }, { previas }), /semestre/);
  assert.equal(mensaje({ tipo: 'Día de la Familia', inicio: '2027-07-01' }, { previas }), '');
});

test('aprobaciones: líder, luego TH; rechazo o vencimiento terminan', () => {
  assert.equal(R.siguienteEstado('Pendiente líder', 'Aprobar'), 'Pendiente TH');
  assert.equal(R.siguienteEstado('Pendiente TH', 'Aprobar'), 'Aprobada');
  assert.equal(R.siguienteEstado('Pendiente líder', 'Vencida'), 'Rechazada');
  assert.equal(R.siguienteEstado('Pendiente TH', 'Rechazar'), 'Rechazada');
  assert.throws(() => R.siguienteEstado('Aprobada', 'Rechazar'));
});
