
import { performance } from 'node:perf_hooks';

import { biseccion } from '../../src/no-lineales/biseccion.js';
import { newtonRaphson } from '../../src/no-lineales/newton-raphson.js';
import { secante } from '../../src/no-lineales/secante.js';

import { trapecio } from '../../src/integracion/trapecio.js';
import { simpsonCompuesto } from '../../src/integracion/simpson_compuesto.js';
import { romberg } from '../../src/integracion/romberg.js';

import { lagrange } from '../../src/interpolacion/lagrange.js';
import { gauss } from '../../src/lineales/gauss.js';

import { euler } from '../../src/edo/euler.js';
import { rungeKutta4 } from '../../src/edo/runge_kutta_4.js';

import {
    diferenciaCentrada,
} from '../../src/diferencias/diferencia_centrada.js';

/**
 * Configuración general del benchmark.
 */
const CALENTAMIENTO = 3;
const REPETICIONES = 15;

/**
 * Comprueba que los valores numéricos de un resultado sean finitos.
 *
 * @param {*} valor - Valor que se desea comprobar.
 * @param {WeakSet} visitados - Objetos que ya fueron inspeccionados.
 * @returns {boolean} true cuando no existen valores numéricos no finitos.
 */
function contieneValoresFinitos(valor, visitados = new WeakSet()) {
    if (typeof valor === 'number') {
        return Number.isFinite(valor);
    }

    if (valor === null || typeof valor !== 'object') {
        return true;
    }

    if (visitados.has(valor)) {
        return true;
    }

    visitados.add(valor);

    return Object.values(valor).every((elemento) =>
        contieneValoresFinitos(elemento, visitados),
    );
}

/**
 * Comprueba que un método haya producido un resultado válido.
 *
 * @param {string} nombre - Nombre del método.
 * @param {*} resultado - Resultado devuelto por el método.
 * @throws {Error} Cuando el resultado no es válido.
 */
function validarResultado(nombre, resultado) {
    if (resultado === undefined || resultado === null) {
        throw new Error(`${nombre}: no se obtuvo un resultado.`);
    }

    if (
        typeof resultado === 'object' &&
        resultado.convergio === false
    ) {
        throw new Error(`${nombre}: el método no convergió.`);
    }

    if (!contieneValoresFinitos(resultado)) {
        throw new Error(`${nombre}: se encontraron valores no finitos.`);
    }
}

/**
 * Ejecuta un método numérico y mide su tiempo de ejecución.
 *
 * @param {string} nombre - Nombre del método.
 * @param {Function} ejecutar - Función que ejecuta el método.
 * @param {number} presupuestoMs - Tiempo máximo promedio permitido.
 * @returns {Object} Datos del benchmark.
 */
function medirMetodo(nombre, ejecutar, presupuestoMs) {
    // Fase de calentamiento: las ejecuciones no se contabilizan.
    for (let i = 0; i < CALENTAMIENTO; i++) {
        const resultado = ejecutar();
        validarResultado(nombre, resultado);
    }

    // Fase de medición.
    const tiempos = [];

    for (let i = 0; i < REPETICIONES; i++) {
        const inicio = performance.now();
        const resultado = ejecutar();
        const fin = performance.now();

        validarResultado(nombre, resultado);

        tiempos.push(fin - inicio);
    }

    const promedio =
        tiempos.reduce((acumulado, tiempo) => acumulado + tiempo, 0) /
        REPETICIONES;

    return {
        metodo: nombre,
        promedio,
        presupuesto: presupuestoMs,
        estado: promedio <= presupuestoMs ? 'OK' : 'LENTO',
    };
}

/**
 * Métodos numéricos y presupuestos máximos permitidos.
 *
 * Cada función crea sus datos de entrada para evitar compartir
 * estructuras que pudieran modificarse durante una ejecución.
 */
const metodos = [
    {
        nombre: 'Biseccion',
        presupuesto: 50,
        ejecutar: () =>
            biseccion({
                f: (x) => x * x - 2,
                a: 1,
                b: 2,
                tolerancia: 1e-8,
                maxIter: 100,
            }),
    },
    {
        nombre: 'Newton-Raphson',
        presupuesto: 50,
        ejecutar: () =>
            newtonRaphson({
                f: (x) => x * x - 2,
                df: (x) => 2 * x,
                x0: 1.5,
                tolerancia: 1e-8,
                maxIter: 100,
            }),
    },
    {
        nombre: 'Secante',
        presupuesto: 50,
        ejecutar: () =>
            secante({
                f: (x) => x * x - 2,
                x0: 1,
                x1: 2,
                tolerancia: 1e-8,
                maxIter: 100,
            }),
    },
    {
        nombre: 'Trapecio',
        presupuesto: 50,
        ejecutar: () =>
            trapecio({
                f: (x) => x * x,
                a: 0,
                b: 1,
                n: 500,
            }),
    },
    {
        nombre: 'Simpson compuesto',
        presupuesto: 50,
        ejecutar: () =>
            simpsonCompuesto(
                (x) => x * x,
                0,
                1,
                500,
            ),
    },
    {
        nombre: 'Romberg',
        presupuesto: 50,
        ejecutar: () =>
            romberg({
                f: (x) => x * x,
                a: 0,
                b: 1,
                nMax: 8,
                tolerancia: 1e-8,
            }),
    },
    {
        nombre: 'Lagrange',
        presupuesto: 50,
        ejecutar: () =>
            lagrange({
                puntos: [
                    [0, 0],
                    [1, 1],
                    [2, 4],
                    [3, 9],
                    [4, 16],
                ],
                x: 1.5,
            }),
    },
    {
        nombre: 'Gauss',
        presupuesto: 50,
        ejecutar: () =>
            gauss({
                A: [
                    [4, 1, 1],
                    [1, 5, 1],
                    [1, 1, 6],
                ],
                b: [6, 7, 8],
            }),
    },
    {
        nombre: 'Euler',
        presupuesto: 50,
        ejecutar: () =>
            euler({
                f: (x, y) => y,
                x0: 0,
                y0: 1,
                h: 0.01,
                xFinal: 1,
            }),
    },
    {
        nombre: 'Runge-Kutta 4',
        presupuesto: 50,
        ejecutar: () =>
            rungeKutta4({
                f: (x, y) => y,
                x0: 0,
                y0: 1,
                h: 0.01,
                xFinal: 1,
            }),
    },
    {
        nombre: 'Diferencia centrada',
        presupuesto: 50,
        ejecutar: () =>
            diferenciaCentrada(
                (x) => x * x,
                2,
                1e-5,
            ),
    },
];

/**
 * Ejecuta la suite completa de benchmarks.
 */
function ejecutarBenchmark() {
    console.log('\n==============================================');
    console.log(' BENCHMARK DE REGRESION DE METODOS NUMERICOS');
    console.log('==============================================');

    console.log(`Calentamiento: ${CALENTAMIENTO} ejecuciones`);
    console.log(`Repeticiones: ${REPETICIONES} por metodo`);
    console.log(`Metodos evaluados: ${metodos.length}`);

    const resultados = [];

    for (const metodo of metodos) {
        try {
            const resultado = medirMetodo(
                metodo.nombre,
                metodo.ejecutar,
                metodo.presupuesto,
            );

            resultados.push({
                Metodo: resultado.metodo,
                'Promedio (ms)': resultado.promedio.toFixed(6),
                'Presupuesto (ms)': resultado.presupuesto.toFixed(2),
                Estado: resultado.estado,
            });
        } catch (error) {
            resultados.push({
                Metodo: metodo.nombre,
                'Promedio (ms)': 'N/A',
                'Presupuesto (ms)': metodo.presupuesto.toFixed(2),
                Estado: 'ERROR',
            });

            console.error(
                `\nError al ejecutar ${metodo.nombre}:`,
                error.message,
            );
        }
    }

    console.log('\nRESULTADOS DEL BENCHMARK');
    console.table(resultados);

    const lentos = resultados.filter(
        (resultado) => resultado.Estado === 'LENTO',
    );

    const errores = resultados.filter(
        (resultado) => resultado.Estado === 'ERROR',
    );

    console.log('\n==============================================');

    if (lentos.length > 0 || errores.length > 0) {
        console.error('RESULTADO: FALLIDO');

        if (lentos.length > 0) {
            console.error(
                'Metodos que superaron su presupuesto:',
                lentos.map((resultado) => resultado.Metodo).join(', '),
            );
        }

        if (errores.length > 0) {
            console.error(
                'Metodos con errores:',
                errores.map((resultado) => resultado.Metodo).join(', '),
            );
        }

        console.log('==============================================\n');

        process.exitCode = 1;
        return;
    }

    console.log('RESULTADO: TODOS LOS METODOS DENTRO DEL PRESUPUESTO');
    console.log('==============================================\n');
}

ejecutarBenchmark();
