// Festivos de Colombia para la lista Festivos.
//   node herramientas/generar_festivos.js 2027 2028      -> reescribe datos/Festivos.csv con esos años
//   node herramientas/generar_festivos.js --pegar 2028   -> filas para pegar en la vista de cuadrícula
const fs = require('node:fs');
const path = require('node:path');
const { festivosColombia } = require('../prototipo/reglas.js');

const args = process.argv.slice(2);
const pegar = args.includes('--pegar');
const anios = args.filter((a) => a !== '--pegar').map(Number);
// La Ley 51 de 1983 rige desde 1984; el cálculo de Pascua usado es gregoriano.
if (!anios.length || anios.some((a) => !Number.isInteger(a) || a < 1984 || a > 2100)) {
  console.error('Uso: node herramientas/generar_festivos.js [--pegar] AÑO [AÑO...]  (1984 a 2100)');
  process.exit(1);
}

const filas = [...new Set(anios)].sort().flatMap(festivosColombia);
if (pegar) {
  console.log(filas.map((f) => `${f.nombre}\t${f.fecha.split('-').reverse().join('/')}`).join('\n'));
} else {
  const destino = path.join(__dirname, '..', 'datos', 'Festivos.csv');
  fs.writeFileSync(destino, '﻿Title,Fecha\n' + filas.map((f) => `${f.nombre},${f.fecha}`).join('\n') + '\n');
  console.log(`${filas.length} festivos en ${destino}`);
}
