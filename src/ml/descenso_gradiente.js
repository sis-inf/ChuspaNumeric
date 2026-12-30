import { crearResultado } from '../core/contrato.js';
import {
  ErrorParametros,
  ErrorTamano,
  ErrorDivergencia,
} from '../core/errores.js';

/**
 * Valida los parámetros del algoritmo.
 */
function validarParametros(f, grad, tasaAprendizaje, tolerancia, maxIter) {
  if (typeof f !== 'function' || typeof grad !== 'function') {
    throw new ErrorParametros(
      'ChuspaNumeric.descensoGradiente: f y grad deben ser funciones.'
    );
  }

  if (!Number.isFinite(tasaAprendizaje) || tasaAprendizaje <= 0) {
    throw new ErrorParametros(
      'ChuspaNumeric.descensoGradiente: tasaAprendizaje debe ser un número finito mayor que 0.'
    );
  }

  if (!Number.isFinite(tolerancia) || tolerancia <= 0) {
    throw new ErrorParametros(
      'ChuspaNumeric.descensoGradiente: tolerancia debe ser un número finito mayor que 0.'
    );
  }

  if (!Number.isInteger(maxIter) || maxIter <= 0) {
    throw new ErrorParametros(
      'ChuspaNumeric.descensoGradiente: maxIter debe ser un entero mayor que 0.'
    );
  }
}

/**
 * Valida el punto inicial y determina si es escalar o vector.
 */
function validarPuntoInicial(x0) {
  if (typeof x0 === 'number' && Number.isFinite(x0)) {
    return { esEscalar: true, dimension: 1 };
  }

  if (!Array.isArray(x0) || x0.length === 0) {
    throw new ErrorParametros(
      'ChuspaNumeric.descensoGradiente: x0 debe ser un número o un vector no vacío.'
    );
  }

  if (!x0.every(Number.isFinite)) {
    throw new ErrorParametros(
      'ChuspaNumeric.descensoGradiente: todos los componentes de x0 deben ser números finitos.'
    );
  }

  return { esEscalar: false, dimension: x0.length };
}

/**
 * Calcula la norma euclidiana de un vector.
 */
function calcularNorma(vector) {
  const sumaCuadrados = vector.reduce(
    (suma, valor) => suma + valor * valor,
    0
  );

  const norma = Math.sqrt(sumaCuadrados);

  if (!Number.isFinite(norma)) {
    throw new ErrorDivergencia(
      'ChuspaNumeric.descensoGradiente: la norma del gradiente no es finita.'
    );
  }

  return norma;
}

/**
 * Evalúa el gradiente y valida su dimensión y sus componentes.
 */
function evaluarGradiente(grad, x, esEscalar, dimension) {
  const resultado = grad(escalarOVector(x, esEscalar));

  if (esEscalar) {
    if (typeof resultado !== 'number' || !Number.isFinite(resultado)) {
      throw new ErrorParametros(
        'ChuspaNumeric.descensoGradiente: grad debe devolver un número finito para entradas escalares.'
      );
    }

    return [resultado];
  }

  if (!Array.isArray(resultado)) {
    throw new ErrorParametros(
      'ChuspaNumeric.descensoGradiente: grad debe devolver un vector.'
    );
  }

  if (resultado.length !== dimension) {
    throw new ErrorTamano(
      `ChuspaNumeric.descensoGradiente: el gradiente debe tener ${dimension} componentes.`
    );
  }

  if (!resultado.every(Number.isFinite)) {
    throw new ErrorParametros(
      'ChuspaNumeric.descensoGradiente: el gradiente debe contener números finitos.'
    );
  }

  return resultado;
}

/**
 * Convierte la representación interna al tipo original.
 */
function escalarOVector(x, esEscalar) {
  return esEscalar ? x[0] : [...x];
}

/**
 * Evalúa la función objetivo.
 */
function evaluarFuncion(f, x, esEscalar) {
  const valor = f(escalarOVector(x, esEscalar));

  if (typeof valor !== 'number' || !Number.isFinite(valor)) {
    throw new ErrorDivergencia(
      'ChuspaNumeric.descensoGradiente: la función objetivo debe devolver un número finito.'
    );
  }

  return valor;
}

/**
 * Ejecuta el algoritmo de descenso de gradiente.
 */
function ejecutarDescenso(
  f,
  grad,
  x0,
  esEscalar,
  dimension,
  tasaAprendizaje,
  tolerancia,
  maxIter
) {
  const x = escalarOVector(
    typeof x0 === 'number' ? [x0] : x0,
    false
  );

  const iteraciones = [];
  let convergio = false;

  for (let iter = 0; iter < maxIter; iter++) {
    const valor = evaluarFuncion(f, x, esEscalar);
    const gradiente = evaluarGradiente(grad, x, esEscalar, dimension);
    const normaGradiente = calcularNorma(gradiente);

    iteraciones.push({
      iteracion: iter + 1,
      x: escalarOVector(x, esEscalar),
      valor,
      normaGradiente,
    });

    if (normaGradiente <= tolerancia) {
      convergio = true;
      break;
    }

    for (let j = 0; j < dimension; j++) {
      x[j] -= tasaAprendizaje * gradiente[j];
    }

    if (!x.every(Number.isFinite)) {
      throw new ErrorDivergencia(
        'ChuspaNumeric.descensoGradiente: los valores de x divergieron.'
      );
    }
  }

  return {
    x: escalarOVector(x, esEscalar),
    valor: evaluarFuncion(f, x, esEscalar),
    iteraciones,
    convergio,
  };
}

/**
 * Minimiza una función mediante descenso de gradiente.
 *
 * @param {Object} opciones - Opciones del algoritmo.
 * @param {Function} opciones.f - Función objetivo escalar.
 * @param {Function} opciones.grad - Gradiente de la función.
 * @param {number|number[]} opciones.x0 - Punto inicial escalar o vectorial.
 * @param {number} [opciones.tasaAprendizaje=0.01] - Tasa de aprendizaje.
 * @param {number} [opciones.tolerancia=1e-6] - Tolerancia de convergencia.
 * @param {number} [opciones.maxIter=1000] - Máximo de iteraciones.
 * @returns {Object} Resultado uniforme de ChuspaNumeric.
 */
function descensoGradiente({
  f,
  grad,
  x0,
  tasaAprendizaje = 0.01,
  tolerancia = 1e-6,
  maxIter = 1000,
}) {
  const inicio = performance.now();

  validarParametros(f, grad, tasaAprendizaje, tolerancia, maxIter);

  const { esEscalar, dimension } = validarPuntoInicial(x0);

  const modelo = ejecutarDescenso(
    f,
    grad,
    x0,
    esEscalar,
    dimension,
    tasaAprendizaje,
    tolerancia,
    maxIter
  );

  return crearResultado({
    resultado: {
      x: modelo.x,
      valor: modelo.valor,
    },
    iteraciones: modelo.iteraciones,
    convergio: modelo.convergio,
    mensaje: modelo.convergio
      ? 'Descenso de gradiente completado: se alcanzó la tolerancia.'
      : 'Descenso de gradiente finalizado: se alcanzó el máximo de iteraciones.',
    meta: {
      metodo: 'descenso-gradiente',
      parametros: {
        tasaAprendizaje,
        tolerancia,
        maxIter,
        dimension,
        tipoEntrada: esEscalar ? 'escalar' : 'vector',
      },
      tiempo_ms: performance.now() - inicio,
    },
  });
}

export { descensoGradiente };