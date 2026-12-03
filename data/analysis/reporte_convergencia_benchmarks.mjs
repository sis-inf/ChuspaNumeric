
/**
 * Reporte comparativo de convergencia y tiempos de ChuspaNumeric.
 *
 * Compara métodos reales del proyecto utilizando problemas del dataset
 * de referencia analítica.
 *
 * Uso:
 * node data/analysis/reporte_convergencia_benchmarks.mjs --help
 * node data/analysis/reporte_convergencia_benchmarks.mjs --formato markdown
 * node data/analysis/reporte_convergencia_benchmarks.mjs --formato json
 */

import { readFile } from 'node:fs/promises';
import { compile } from 'mathjs';

import { biseccion } from '../../src/no-lineales/biseccion.js';
import { newtonRaphson } from '../../src/no-lineales/newton-raphson.js';
import { secante } from '../../src/no-lineales/secante.js';

import { trapecio } from '../../src/integracion/trapecio.js';
import { simpsonCompuesto } from '../../src/integracion/simpson_compuesto.js';
import { romberg } from '../../src/integracion/romberg.js';

import { euler } from '../../src/edo/euler.js';
import { rungeKutta4 } from '../../src/edo/runge_kutta_4.js';

import { parsearExpresion } from '../../src/utils/parser_expresiones.js';

const RUTA_DATASET = new URL(
  '../processed/referencia_analitica_metodos.json',
  import.meta.url,
);

const CALENTAMIENTOS = 2;
const REPETICIONES = 7;

const AYUDA = `
Reporte comparativo de convergencia y tiempos de ChuspaNumeric.

Uso:
  node data/analysis/reporte_convergencia_benchmarks.mjs [opciones]

Opciones:
  --formato markdown   Genera el reporte en tablas Markdown.
  --formato json       Genera el reporte como JSON.
  --help               Muestra esta ayuda.

Si no se especifica el formato, se utiliza markdown.

Comparaciones:
  - Bisección, Newton-Raphson y Secante.
  - Trapecio, Simpson compuesto y Romberg.
  - Euler y Runge-Kutta de orden 4 (RK4).
`.trim();

/**
 * Calcula la mediana de una lista de números.
 *
 * @param {number[]} valores - Valores numéricos.
 * @returns {number} Mediana.
 */
function calcularMediana(valores) {
  const ordenados = [...valores].sort((a, b) => a - b);
  const centro = Math.floor(ordenados.length / 2);

  if (ordenados.length % 2 === 0) {
    return (ordenados[centro - 1] + ordenados[centro]) / 2;
  }

  return ordenados[centro];
}

/**
 * Obtiene un problema del dataset por identificador.
 *
 * @param {Object} dataset - Dataset analítico.
 * @param {string} id - Identificador del problema.
 * @returns {Object} Problema encontrado.
 */
function obtenerProblema(dataset, id) {
  const problema = dataset.problemas.find((item) => item.id === id);

  if (!problema) {
    throw new Error(`No se encontró el problema ${id} en el dataset.`);
  }

  return problema;
}

/**
 * Obtiene los parámetros sugeridos para un método.
 *
 * @param {Object} problema - Problema del dataset.
 * @param {string} nombreMetodo - Nombre del método.
 * @returns {Object} Parámetros numéricos.
 */
function obtenerParametrosSugeridos(problema, nombreMetodo) {
  const sugerencia = (problema.metodos_sugeridos ?? []).find(
    (item) => item.metodo === nombreMetodo,
  );

  if (!sugerencia) {
    throw new Error(
      `No hay parámetros sugeridos para ${nombreMetodo} en ${problema.id}.`,
    );
  }

  return sugerencia.parametros_numericos;
}

/**
 * Ejecuta calentamientos y repeticiones para medir tiempos.
 *
 * @param {Function} ejecutar - Función que ejecuta el método.
 * @returns {{resultado: Object, tiempo_ms: number}} Medición.
 */
function medirMetodo(ejecutar) {
  for (let i = 0; i < CALENTAMIENTOS; i++) {
    ejecutar();
  }

  const tiempos = [];
  let ultimoResultado;

  for (let i = 0; i < REPETICIONES; i++) {
    ultimoResultado = ejecutar();

    const tiempo = ultimoResultado?.meta?.tiempo_ms;

    if (typeof tiempo !== 'number' || !Number.isFinite(tiempo)) {
      throw new Error(
        'El método no devolvió un tiempo válido en meta.tiempo_ms.',
      );
    }

    tiempos.push(tiempo);
  }

  return {
    resultado: ultimoResultado,
    tiempo_ms: calcularMediana(tiempos),
  };
}

/**
 * Cuenta los registros de iteración.
 *
 * @param {Object} resultado - Resultado del método.
 * @returns {number} Número de registros.
 */
function contarRegistros(resultado) {
  if (!Array.isArray(resultado.iteraciones)) {
    throw new Error('El método no devolvió un arreglo de iteraciones.');
  }

  return resultado.iteraciones.length;
}

/**
 * Estima el orden de convergencia a partir de errores sucesivos.
 *
 * @param {number[]} errores - Errores de aproximaciones sucesivas.
 * @returns {number|null} Orden estimado.
 */
function estimarOrdenDesdeErrores(errores) {
  const ordenes = [];

  for (let i = 2; i < errores.length; i++) {
    const anterior = errores[i - 2];
    const actual = errores[i - 1];
    const siguiente = errores[i];

    if (
      ![anterior, actual, siguiente].every(
        (valor) => Number.isFinite(valor) && valor > 0,
      )
    ) {
      continue;
    }

    if (!(actual < anterior && siguiente < actual)) {
      continue;
    }

    const denominador = Math.log(actual / anterior);

    if (!Number.isFinite(denominador) || denominador === 0) {
      continue;
    }

    const orden = Math.log(siguiente / actual) / denominador;

    if (Number.isFinite(orden) && orden > 0 && orden < 10) {
      ordenes.push(orden);
    }
  }

  return ordenes.length
    ? calcularMediana(ordenes.slice(-3))
    : null;
}

/**
 * Estima el orden empírico mediante refinamiento de resolución.
 *
 * @param {number[]} errores - Errores para resoluciones sucesivas.
 * @param {number} factor - Factor de refinamiento.
 * @returns {number|null} Orden estimado.
 */
function estimarOrdenPorRefinamiento(errores, factor = 2) {
  const ordenes = [];

  if (!(factor > 1)) {
    throw new Error('El factor de refinamiento debe ser mayor que uno.');
  }

  for (let i = 1; i < errores.length; i++) {
    const anterior = errores[i - 1];
    const actual = errores[i];

    if (
      !Number.isFinite(anterior) ||
      !Number.isFinite(actual) ||
      anterior <= 0 ||
      actual <= 0 ||
      actual >= anterior
    ) {
      continue;
    }

    const orden = Math.log(anterior / actual) / Math.log(factor);

    if (Number.isFinite(orden) && orden > 0 && orden < 20) {
      ordenes.push(orden);
    }
  }

  return ordenes.length
    ? calcularMediana(ordenes.slice(-3))
    : null;
}

/**
 * Estima el orden de un método de raíces utilizando sus aproximaciones.
 *
 * @param {Object} resultado - Resultado del método.
 * @param {Function} extraerAproximacion - Extractor de cada iteración.
 * @param {number} valorExacto - Raíz analítica.
 * @returns {number|null} Orden empírico.
 */
function estimarOrdenRaiz(
  resultado,
  extraerAproximacion,
  valorExacto,
) {
  const aproximaciones = resultado.iteraciones.map(extraerAproximacion);
  const ultima = aproximaciones[aproximaciones.length - 1];

  if (ultima !== resultado.resultado) {
    aproximaciones.push(resultado.resultado);
  }

  const errores = aproximaciones.map((valor) =>
    Math.abs(valor - valorExacto),
  );

  return estimarOrdenDesdeErrores(errores);
}

/**
 * Construye un registro comparativo de un método.
 *
 * @param {Object} opciones - Configuración de la medición.
 * @returns {Object} Registro comparativo.
 */
function crearRegistroBenchmark({
  nombre,
  ejecutar,
  extraerValor,
  valorExacto,
  parametros,
  contarIteraciones = contarRegistros,
  estimarOrden = () => null,
}) {
  const medicion = medirMetodo(ejecutar);
  const resultado = medicion.resultado;
  const aproximacion = extraerValor(resultado);

  if (typeof aproximacion !== 'number' || !Number.isFinite(aproximacion)) {
    throw new Error(`El método ${nombre} produjo una aproximación inválida.`);
  }

  const errorAbsoluto = Math.abs(aproximacion - valorExacto);

  const errorRelativo =
    valorExacto === 0
      ? null
      : errorAbsoluto / Math.abs(valorExacto);

  return {
    metodo: nombre,
    iteraciones: contarIteraciones(resultado),
    orden_convergencia: estimarOrden(resultado),
    valor_aproximado: aproximacion,
    valor_exacto: valorExacto,
    error_absoluto: errorAbsoluto,
    error_relativo: errorRelativo,
    tiempo_ms: medicion.tiempo_ms,
    convergio: Boolean(resultado.convergio),
    parametros,
  };
}

/**
 * Describe el problema utilizado en la comparación.
 *
 * @param {Object} problema - Problema analítico.
 * @returns {Object} Descripción del problema.
 */
function describirProblema(problema) {
  return {
    id: problema.id,
    nombre: problema.nombre,
    funcion: problema.parametros.funcion,
    derivada: problema.parametros.derivada ?? null,
    valor_exacto: Number(
      problema.valor_exacto_f64 ?? problema.valor_exacto,
    ),
  };
}

/**
 * Extrae el último valor de una solución de EDO.
 *
 * @param {Object} resultado - Resultado del método.
 * @returns {number} Valor final aproximado.
 */
function extraerUltimoValorEDO(resultado) {
  const puntos = resultado.resultado;

  if (!Array.isArray(puntos) || puntos.length === 0) {
    throw new Error('El método EDO no devolvió puntos de solución.');
  }

  const ultimoPunto = puntos[puntos.length - 1];

  if (!Array.isArray(ultimoPunto) || ultimoPunto.length < 2) {
    throw new Error('El último punto de la solución EDO no es válido.');
  }

  return ultimoPunto[1];
}

/**
 * Cuenta los pasos de una EDO.
 *
 * @param {Object} resultado - Resultado del método EDO.
 * @returns {number} Cantidad de pasos.
 */
function contarPasosEDO(resultado) {
  return Math.max(0, contarRegistros(resultado) - 1);
}

/**
 * Compara Bisección, Newton-Raphson y Secante.
 *
 * @param {Object} problema - Problema NL-01.
 * @returns {Object} Comparación de raíces.
 */
function compararRaices(problema) {
  const { funcion, derivada, a, b, x0 } = problema.parametros;

  const f = parsearExpresion(funcion);
  const df = parsearExpresion(derivada);

  const exacto = Number(
    problema.valor_exacto_f64 ?? problema.valor_exacto,
  );

  const parametrosBiseccion = obtenerParametrosSugeridos(
    problema,
    'biseccion',
  );

  const parametrosNewton = obtenerParametrosSugeridos(
    problema,
    'newtonRaphson',
  );

  const parametrosSecante = {
    x0,
    x1: b,
    tolerancia: parametrosBiseccion.tolerancia,
    maxIter: 100,
  };

  const resultados = [
    crearRegistroBenchmark({
      nombre: 'Bisección',
      ejecutar: () => biseccion({ f, ...parametrosBiseccion }),
      extraerValor: (resultado) => resultado.resultado,
      valorExacto: exacto,
      parametros: parametrosBiseccion,
      estimarOrden: (resultado) =>
        estimarOrdenRaiz(
          resultado,
          (iteracion) => iteracion.c,
          exacto,
        ),
    }),

    crearRegistroBenchmark({
      nombre: 'Newton-Raphson',
      ejecutar: () =>
        newtonRaphson({
          f,
          df,
          ...parametrosNewton,
        }),
      extraerValor: (resultado) => resultado.resultado,
      valorExacto: exacto,
      parametros: parametrosNewton,
      estimarOrden: (resultado) =>
        estimarOrdenRaiz(
          resultado,
          (iteracion) => iteracion.x,
          exacto,
        ),
    }),

    crearRegistroBenchmark({
      nombre: 'Secante',
      ejecutar: () =>
        secante({
          f,
          ...parametrosSecante,
        }),
      extraerValor: (resultado) => resultado.resultado,
      valorExacto: exacto,
      parametros: parametrosSecante,
      estimarOrden: (resultado) =>
        estimarOrdenRaiz(
          resultado,
          (iteracion) => iteracion.xActual,
          exacto,
        ),
    }),
  ];

  return {
    grupo: 'Resolución de raíces',
    problema: describirProblema(problema),
    resultados,
  };
}

/**
 * Compara Trapecio, Simpson compuesto y Romberg.
 *
 * @param {Object} problema - Problema INT-03.
 * @returns {Object} Comparación de integración.
 */
function compararIntegracion(problema) {
  const { funcion, a, b } = problema.parametros;
  const f = parsearExpresion(funcion);

  const exacto = Number(
    problema.valor_exacto_f64 ?? problema.valor_exacto,
  );

  const parametrosTrapecio = obtenerParametrosSugeridos(
    problema,
    'trapecio',
  );

  const parametrosSimpson = {
    n: 1000,
  };

  const parametrosRomberg = {
    nMax: 10,
    tolerancia: 1e-12,
  };

  const resoluciones = [16, 32, 64, 128];
  const nivelesRomberg = [2, 3, 4, 5];

  const erroresTrapecio = resoluciones.map((n) => {
    const resultado = trapecio({ f, a, b, n });
    return Math.abs(resultado.resultado - exacto);
  });

  const erroresSimpson = resoluciones.map((n) => {
    const resultado = simpsonCompuesto(f, a, b, n);
    return Math.abs(resultado.resultado - exacto);
  });

  const resultados = [
    crearRegistroBenchmark({
      nombre: 'Trapecio',
      ejecutar: () =>
        trapecio({
          f,
          a,
          b,
          ...parametrosTrapecio,
        }),
      extraerValor: (resultado) => resultado.resultado,
      valorExacto: exacto,
      parametros: {
        a,
        b,
        ...parametrosTrapecio,
      },
      estimarOrden: () =>
        estimarOrdenPorRefinamiento(erroresTrapecio),
    }),

    crearRegistroBenchmark({
      nombre: 'Simpson 1/3 compuesto',
      ejecutar: () =>
        simpsonCompuesto(
          f,
          a,
          b,
          parametrosSimpson.n,
        ),
      extraerValor: (resultado) => resultado.resultado,
      valorExacto: exacto,
      parametros: {
        a,
        b,
        ...parametrosSimpson,
      },
      contarIteraciones: (resultado) => resultado.meta.parametros.n,
      estimarOrden: () =>
        estimarOrdenPorRefinamiento(erroresSimpson),
    }),

    crearRegistroBenchmark({
      nombre: 'Romberg',
      ejecutar: () =>
        romberg({
          f,
          a,
          b,
          ...parametrosRomberg,
        }),
      extraerValor: (resultado) => resultado.resultado,
      valorExacto: exacto,
      parametros: {
        a,
        b,
        ...parametrosRomberg,
      },
      estimarOrden: () => null,
    }),
  ];

  return {
    grupo: 'Integración numérica',
    problema: describirProblema(problema),
    resultados,
    refinamiento: {
      trapecio_y_simpson: resoluciones,
      romberg_nMax: nivelesRomberg,
    },
  };
}

/**
 * Compila una expresión de EDO con variables x e y.
 *
 * @param {string} expresion - Expresión del dataset.
 * @returns {Function} Función f(x, y).
 */
function crearFuncionEDO(expresion) {
  const compilada = compile(expresion);

  return (x, y) => {
    const valor = compilada.evaluate({ x, y });

    if (typeof valor !== 'number' || !Number.isFinite(valor)) {
      throw new Error(
        `La expresión de la EDO produjo un valor inválido en x=${x}, y=${y}.`,
      );
    }

    return valor;
  };
}

/**
 * Compara Euler y Runge-Kutta de orden 4.
 *
 * @param {Object} problema - Problema EDO-01.
 * @returns {Object} Comparación de EDO.
 */
function compararEDO(problema) {
  const { funcion, x0, y0, xFinal } = problema.parametros;
  const f = crearFuncionEDO(funcion);

  const exacto = Number(
    problema.valor_exacto_f64 ?? problema.valor_exacto,
  );

  const parametrosEuler = obtenerParametrosSugeridos(
    problema,
    'euler',
  );

  const parametrosRK4 = obtenerParametrosSugeridos(
    problema,
    'rungeKutta4',
  );

  const opcionesEuler = {
    x0,
    y0,
    h: parametrosEuler.h,
    xFinal,
  };

  const opcionesRK4 = {
    x0,
    y0,
    h: parametrosRK4.h,
    xFinal,
  };

  const pasosRefinamiento = [
    0.125,
    0.0625,
    0.03125,
    0.015625,
  ];

  const erroresEuler = pasosRefinamiento.map((h) => {
    const resultado = euler({
      f,
      x0,
      y0,
      h,
      xFinal,
    });

    return Math.abs(
      extraerUltimoValorEDO(resultado) - exacto,
    );
  });

  const erroresRK4 = pasosRefinamiento.map((h) => {
    const resultado = rungeKutta4({
      f,
      x0,
      y0,
      h,
      xFinal,
    });

    return Math.abs(
      extraerUltimoValorEDO(resultado) - exacto,
    );
  });

  const resultados = [
    crearRegistroBenchmark({
      nombre: 'Euler',
      ejecutar: () => euler({ f, ...opcionesEuler }),
      extraerValor: extraerUltimoValorEDO,
      valorExacto: exacto,
      parametros: opcionesEuler,
      contarIteraciones: contarPasosEDO,
      estimarOrden: () =>
        estimarOrdenPorRefinamiento(erroresEuler),
    }),

    crearRegistroBenchmark({
      nombre: 'Runge-Kutta 4 (RK4)',
      ejecutar: () => rungeKutta4({ f, ...opcionesRK4 }),
      extraerValor: extraerUltimoValorEDO,
      valorExacto: exacto,
      parametros: opcionesRK4,
      contarIteraciones: contarPasosEDO,
      estimarOrden: () =>
        estimarOrdenPorRefinamiento(erroresRK4),
    }),
  ];

  return {
    grupo: 'Ecuaciones diferenciales',
    problema: describirProblema(problema),
    resultados,
    refinamiento: {
      pasos: pasosRefinamiento,
    },
  };
}

/**
 * Construye el reporte completo.
 *
 * @returns {Promise<Object>} Reporte comparativo.
 */
async function generarReporte() {
  const contenido = await readFile(RUTA_DATASET, 'utf8');
  const dataset = JSON.parse(contenido);

  if (!Array.isArray(dataset.problemas)) {
    throw new Error('El dataset no contiene problemas válidos.');
  }

  const problemaRaices = obtenerProblema(dataset, 'NL-01');
  const problemaIntegracion = obtenerProblema(dataset, 'INT-03');
  const problemaEDO = obtenerProblema(dataset, 'EDO-01');

  return {
    titulo: 'Reporte comparativo de convergencia y tiempos',
    proyecto: 'ChuspaNumeric',
    fuente_datos: 'data/processed/referencia_analitica_metodos.json',

    metodologia: {
      calentamientos: CALENTAMIENTOS,
      repeticiones_tiempo: REPETICIONES,
      estadistico_tiempo: 'mediana',
      fuente_tiempo: 'meta.tiempo_ms de ChuspaNumeric',
      estimacion_raices:
        'Estimación del orden mediante errores sucesivos de las aproximaciones iterativas.',
      estimacion_integracion:
        'Estimación del orden al duplicar la resolución de integración.',
      estimacion_edo:
        'Estimación del orden al reducir el tamaño del paso a la mitad.',
      observacion:
        'Los órdenes son estimaciones empíricas dependientes del problema y de las resoluciones utilizadas. El orden de Romberg se omite para evitar estimaciones afectadas por la precisión de punto flotante.',
    },

    comparaciones: [
      compararRaices(problemaRaices),
      compararIntegracion(problemaIntegracion),
      compararEDO(problemaEDO),
    ],
  };
}

/**
 * Formatea un número para su visualización.
 *
 * @param {number|null} valor - Valor numérico.
 * @returns {string} Texto formateado.
 */
function formatearNumero(valor) {
  if (valor === null || !Number.isFinite(valor)) {
    return 'N/D';
  }

  return valor.toExponential(6);
}

/**
 * Genera el reporte Markdown.
 *
 * @param {Object} reporte - Reporte generado.
 * @returns {string} Markdown.
 */
function generarMarkdown(reporte) {
  const lineas = [
    '# Reporte comparativo de convergencia y tiempos',
    '',
    `**Proyecto:** ${reporte.proyecto}`,
    '',
    `**Dataset:** \`${reporte.fuente_datos}\``,
    '',
    `**Medición:** ${REPETICIONES} repeticiones después de ${CALENTAMIENTOS} calentamientos. Se informa la mediana del tiempo interno de cada método.`,
    '',
    'El orden empírico se estima mediante los errores sucesivos o el refinamiento de la resolución, según el grupo de métodos.',
    '',
  ];

  reporte.comparaciones.forEach((grupo, indice) => {
    lineas.push(`## ${indice + 1}. ${grupo.grupo}`);
    lineas.push('');

    lineas.push(
      `**Problema:** ${grupo.problema.id} — ${grupo.problema.nombre}`,
    );

    lineas.push('');
    lineas.push(`**Función:** \`${grupo.problema.funcion}\``);

    if (grupo.problema.derivada) {
      lineas.push(`**Derivada:** \`${grupo.problema.derivada}\``);
    }

    lineas.push(
      `**Valor exacto:** ${formatearNumero(grupo.problema.valor_exacto)}`,
    );

    lineas.push('');

    lineas.push(
      '| Método | Iteraciones | Orden empírico | Valor aproximado | Error absoluto | Error relativo | Tiempo mediano (ms) | Convergió |',
    );

    lineas.push(
      '|---|---:|---:|---:|---:|---:|---:|:---:|',
    );

    grupo.resultados.forEach((resultado) => {
      lineas.push(
        `| ${resultado.metodo} | ${resultado.iteraciones} | ${formatearNumero(resultado.orden_convergencia)} | ${formatearNumero(resultado.valor_aproximado)} | ${formatearNumero(resultado.error_absoluto)} | ${formatearNumero(resultado.error_relativo)} | ${resultado.tiempo_ms.toFixed(6)} | ${resultado.convergio ? 'Sí' : 'No'} |`,
      );
    });

    lineas.push('');
    lineas.push('**Parámetros utilizados:**');
    lineas.push('');

    grupo.resultados.forEach((resultado) => {
      lineas.push(
        `- **${resultado.metodo}:** \`${JSON.stringify(resultado.parametros)}\``,
      );
    });

    if (grupo.refinamiento) {
      lineas.push('');

      if (grupo.refinamiento.trapecio_y_simpson) {
        lineas.push(
          `**Resoluciones Trapecio y Simpson:** ${grupo.refinamiento.trapecio_y_simpson.join(', ')} subintervalos.`,
        );

        lineas.push(
          `**Niveles Romberg:** ${grupo.refinamiento.romberg_nMax.join(', ')} filas.`,
        );
      }

      if (grupo.refinamiento.pasos) {
        lineas.push(
          `**Pasos utilizados para estimar el orden:** ${grupo.refinamiento.pasos.join(', ')}.`,
        );
      }
    }

    lineas.push('');
  });

  lineas.push('---');
  lineas.push('');

  lineas.push(
    '*Los tiempos dependen del equipo y de la carga del sistema. Se utiliza la mediana para reducir la influencia de variaciones puntuales.*',
  );

  lineas.push(
    '*Los órdenes empíricos son estimaciones experimentales y no garantías teóricas para todos los problemas.*',
  );

  lineas.push('');

  return lineas.join('\n');
}

/**
 * Determina el formato solicitado por CLI.
 *
 * @param {string[]} argumentos - Argumentos recibidos.
 * @returns {'json'|'markdown'|null} Formato.
 */
function obtenerFormato(argumentos) {
  if (argumentos.includes('--help')) {
    if (argumentos.length !== 1) {
      throw new Error('--help no debe combinarse con otras opciones.');
    }

    return null;
  }

  if (argumentos.length === 0) {
    return 'markdown';
  }

  if (argumentos.length !== 2 || argumentos[0] !== '--formato') {
    throw new Error(
      'Argumentos inválidos. Usa --formato json, --formato markdown o --help.',
    );
  }

  const formato = argumentos[1].toLowerCase();

  if (!['json', 'markdown'].includes(formato)) {
    throw new Error(
      `Formato no válido: ${argumentos[1]}. Los formatos permitidos son json y markdown.`,
    );
  }

  return formato;
}

/**
 * Ejecuta la interfaz de línea de comandos.
 */
async function main() {
  const formato = obtenerFormato(process.argv.slice(2));

  if (formato === null) {
    process.stdout.write(`${AYUDA}\n`);
    return;
  }

  const reporte = await generarReporte();

  const salida =
    formato === 'json'
      ? JSON.stringify(reporte, null, 2)
      : generarMarkdown(reporte);

  process.stdout.write(`${salida}\n`);
}

try {
  await main();
} catch (error) {
  const mensaje =
    error instanceof Error ? error.message : String(error);

  process.stderr.write(`Error al generar el reporte: ${mensaje}\n`);
  process.exitCode = 1;
}
