/**
 * Script de profiling de tiempo y memoria para los métodos de ChuspaNumeric.
 *
 * Ejecuta cálculos de tamaño creciente sobre tres familias de algoritmos
 * (sistemas lineales, integración Monte Carlo y RK4) y reporta el tiempo en ms
 * y la variación de `heapUsed` en MB.
 *
 * Uso:
 * node scripts/profiling_memoria_node.mjs
 * node scripts/profiling_memoria_node.mjs --json
 */

import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';

import { rungeKutta4 } from '../src/edo/runge_kutta_4.js';
import { integracionMonteCarlo } from '../src/integracion/monte_carlo.js';
import { gauss } from '../src/lineales/gauss.js';

const REPETICIONES = 5;
const BYTES_POR_MB = 1024 * 1024;
const SEMILLA = 12345;

const AYUDA = `Profiling de tiempo y memoria de ChuspaNumeric.

Uso: node scripts/profiling_memoria_node.mjs [opciones]

Opciones:
  --json   Imprime los resultados en formato JSON.
  --help   Muestra esta ayuda.

Columnas:
  tiempo ms         Mediana del tiempo de ejecución.
  heap delta MB     Mediana de la variación de heapUsed al terminar el cálculo.
                    Incluye memoria temporal y puede variar entre ejecuciones.
  heap retenido MB  Mediana de la variación de heapUsed tras recolectar basura:
                    es la memoria que ocupa el resultado devuelto.`;

/**
 * @typedef {Object} CasoProfiling
 * @property {string} familia Familia de algoritmos.
 * @property {string} metodo Nombre del método evaluado.
 * @property {string} tamano Tamaño del problema.
 * @property {() => unknown} fn Función que ejecuta el cálculo.
 */

/**
 * Construye un sistema lineal determinista de n x n con diagonal dominante.
 *
 * @param {number} n Dimensión del sistema.
 * @returns {{ A: number[][], b: number[] }} Sistema con solución única.
 */
function crearSistemaLineal(n) {
  const A = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? n + 1 : 1 / (i + j + 1))),
  );
  const b = Array.from({ length: n }, (_, i) => i + 1);

  return { A, b };
}

/**
 * Crea los casos de prueba, de menor a mayor tamaño dentro de cada familia.
 *
 * @returns {CasoProfiling[]} Lista de casos a medir.
 */
function crearCasos() {
  const lineales = [10, 50, 100].map((n) => {
    const sistema = crearSistemaLineal(n);
    return {
      familia: 'Sistemas lineales',
      metodo: 'gauss',
      tamano: `${n}x${n}`,
      fn: () => gauss(sistema),
    };
  });

  const monteCarlo = [10000, 100000].map((nMuestras) => ({
    familia: 'Integración Monte Carlo',
    metodo: 'integracionMonteCarlo',
    tamano: `${nMuestras} muestras`,
    fn: () =>
      integracionMonteCarlo({
        f: ([x, y]) => Math.exp(-(x * x + y * y)),
        limitesInferiores: [0, 0],
        limitesSuperiores: [1, 1],
        nMuestras,
        semilla: SEMILLA,
      }),
  }));

  const rk4 = [0.01, 0.001, 0.0001].map((h) => ({
    familia: 'EDO',
    metodo: 'rungeKutta4',
    tamano: `h=${h}`,
    fn: () => rungeKutta4({ f: (x, y) => y, x0: 0, y0: 1, h, xFinal: 1 }),
  }));

  return [...lineales, ...monteCarlo, ...rk4];
}

/**
 * Obtiene el recolector de basura de V8 sin exigir `--expose-gc` al usuario.
 *
 * @returns {() => void} Función que fuerza una recolección completa.
 */
function obtenerRecolector() {
  setFlagsFromString('--expose-gc');
  return runInNewContext('gc');
}

/**
 * Calcula la mediana de una lista de números.
 *
 * @param {number[]} valores Lista no vacía de números.
 * @returns {number} Mediana de los valores.
 */
function calcularMediana(valores) {
  const ordenados = [...valores].sort((a, b) => a - b);
  const mitad = Math.floor(ordenados.length / 2);

  return ordenados.length % 2 === 0
    ? (ordenados[mitad - 1] + ordenados[mitad]) / 2
    : ordenados[mitad];
}

/**
 * Ejecuta una función una vez y mide su tiempo y su efecto sobre el heap.
 *
 * @param {() => unknown} fn Función a medir.
 * @param {() => void} recolectar Función que fuerza la recolección de basura.
 * @returns {{ tiempoMs: number, heapDeltaMb: number, heapRetenidoMb: number }} Medición.
 */
function medirEjecucion(fn, recolectar) {
  recolectar();
  const heapInicial = process.memoryUsage().heapUsed;
  const inicio = performance.now();

  // El resultado se guarda en un objeto para que siga vivo al medir la memoria retenida.
  const referencia = { resultado: fn() };

  const tiempoMs = performance.now() - inicio;
  const heapFinal = process.memoryUsage().heapUsed;
  recolectar();
  const heapRetenido = process.memoryUsage().heapUsed;
  referencia.resultado = null;

  return {
    tiempoMs,
    heapDeltaMb: (heapFinal - heapInicial) / BYTES_POR_MB,
    heapRetenidoMb: (heapRetenido - heapInicial) / BYTES_POR_MB,
  };
}

/**
 * Mide un caso varias veces, tras una ejecución de calentamiento.
 *
 * @param {CasoProfiling} caso Caso a medir.
 * @param {() => void} recolectar Función que fuerza la recolección de basura.
 * @returns {Object} Datos del caso con la mediana de cada medición.
 */
function medirCaso({ familia, metodo, tamano, fn }, recolectar) {
  medirEjecucion(fn, recolectar);

  const mediciones = Array.from({ length: REPETICIONES }, () => medirEjecucion(fn, recolectar));
  const mediana = (campo) =>
    Number(calcularMediana(mediciones.map((medicion) => medicion[campo])).toFixed(4));

  return {
    familia,
    metodo,
    tamano,
    tiempoMs: mediana('tiempoMs'),
    heapDeltaMb: mediana('heapDeltaMb'),
    heapRetenidoMb: mediana('heapRetenidoMb'),
  };
}

/**
 * Imprime los resultados como una tabla de texto.
 *
 * @param {Object[]} resultados Resultados obtenidos con `medirCaso`.
 * @returns {void}
 */
function imprimirTabla(resultados) {
  const filas = [
    ['familia', 'método', 'tamaño', 'tiempo ms', 'heap delta MB', 'heap retenido MB'],
    ...resultados.map((r) => [
      r.familia,
      r.metodo,
      r.tamano,
      r.tiempoMs.toFixed(3),
      r.heapDeltaMb.toFixed(3),
      r.heapRetenidoMb.toFixed(3),
    ]),
  ];
  const anchos = filas[0].map((_, i) => Math.max(...filas.map((fila) => fila[i].length)));

  console.log(
    `Profiling de ChuspaNumeric (Node ${process.version}, ${REPETICIONES} repeticiones)\n`,
  );

  for (const fila of filas) {
    const celdas = fila.map((celda, i) =>
      i < 3 ? celda.padEnd(anchos[i]) : celda.padStart(anchos[i]),
    );
    console.log(celdas.join('  '));
  }
}

/**
 * Punto de entrada del script.
 *
 * @param {string[]} argumentos Argumentos de la línea de comandos.
 * @returns {void}
 */
function main(argumentos) {
  const desconocido = argumentos.find((argumento) => !['--json', '--help'].includes(argumento));

  if (desconocido !== undefined) {
    console.error(`Error: opción desconocida "${desconocido}". Usa --help para ver la ayuda.`);
    process.exitCode = 1;
    return;
  }

  if (argumentos.includes('--help')) {
    console.log(AYUDA);
    return;
  }

  const recolectar = obtenerRecolector();
  const resultados = crearCasos().map((caso) => medirCaso(caso, recolectar));

  if (argumentos.includes('--json')) {
    console.log(
      JSON.stringify({ node: process.version, repeticiones: REPETICIONES, resultados }, null, 2),
    );
    return;
  }

  imprimirTabla(resultados);
}

const esEjecucionDirecta =
  Boolean(process.argv[1]) && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (esEjecucionDirecta) {
  main(process.argv.slice(2));
}
