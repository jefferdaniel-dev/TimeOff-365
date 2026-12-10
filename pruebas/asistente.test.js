const test = require('node:test');
const assert = require('node:assert/strict');
const { interpretar } = require('../prototipo/asistente.js');

const hoy = '2027-01-12';
const leer = (texto, previo) => { const r = interpretar(texto, { hoy, previo }); return [r.tipo, r.inicio, r.regreso]; };

test('asistente: vacaciones en una frase', () => {
  assert.deepEqual(leer('Quiero vacaciones del 15 al 29 de marzo'), ['Vacaciones', '2027-03-15', '2027-03-29']);
  assert.deepEqual(leer('vacaciones del 28 de marzo al 5 de abril'), ['Vacaciones', '2027-03-28', '2027-04-05']);
  assert.deepEqual(leer('vacaciones del 15 al 29 de marzo de 2028'), ['Vacaciones', '2028-03-15', '2028-03-29']);
  assert.deepEqual(leer('vacaciones para viajar con mi familia del 15 al 29 de marzo'), ['Vacaciones', '2027-03-15', '2027-03-29']);
});

test('asistente: cambio de año y fechas ya pasadas', () => {
  assert.deepEqual(leer('vacaciones del 20 de diciembre al 5 de enero'), ['Vacaciones', '2027-12-20', '2028-01-05']);
  assert.deepEqual(leer('vacaciones del 20 de diciembre al 5 de enero de 2028'), ['Vacaciones', '2027-12-20', '2028-01-05']);
  assert.deepEqual(leer('mi cumpleaños el 5 de enero'), ['Cumpleaños', '2028-01-05', '']);
});

test('asistente: días de una sola fecha', () => {
  assert.deepEqual(leer('El dia de la familia el primero de junio'), ['Día de la Familia', '2027-06-01', '']);
  assert.deepEqual(leer('Cumpleaños el 5 de abril'), ['Cumpleaños', '2027-04-05', '']);
});

test('asistente: pregunta lo que falta y completa en varios turnos', () => {
  const uno = interpretar('Necesito vacaciones', { hoy });
  assert.match(uno.pregunta, /empiezan/);
  const dos = interpretar('desde el 15 de marzo', { hoy, previo: uno });
  assert.match(dos.pregunta, /regresas/);
  const tres = interpretar('el 29', { hoy, previo: dos });
  assert.deepEqual(tres, { tipo: 'Vacaciones', inicio: '2027-03-15', regreso: '2027-03-29', pregunta: '' });
  assert.equal(interpretar('mejor regreso el 2 de abril', { hoy, previo: tres }).regreso, '2027-04-02');
  assert.deepEqual(leer('mejor del 5 al 16 de abril', tres), ['Vacaciones', '2027-04-05', '2027-04-16']);
});

test('asistente: no inventa tipo ni fechas', () => {
  assert.match(interpretar('hola', { hoy }).pregunta, /Qué necesitas/);
  assert.deepEqual(leer('vacaciones el 31 de febrero'), ['Vacaciones', '', '']);
  assert.deepEqual(leer('quiero 5 días de vacaciones'), ['Vacaciones', '', '']);
  assert.deepEqual(leer('ahora mi cumpleaños', { tipo: 'Vacaciones', inicio: '2027-03-15', regreso: '2027-03-29' }), ['Cumpleaños', '', '']);
});
