import { crearResultado } from '../core/contrato.js';
import {
  ErrorParametros,
  ErrorTamano,
  ErrorDivergencia,
} from '../core/errores.js';

/**
 * Función sigmoide con protección contra overflow numérico.
 *
 * @param {number} z - Valor de entrada.
 * @returns {number} Valor entre 0 y 1.
 */
function sigmoide(z) {
  if (typeof z !== 'number' || Number.isNaN(z)) {
    throw new ErrorParametros(
      'ChuspaNumeric.sigmoide: z debe ser un número válido.'
    );
  }

  if (z >= 0) {
    return 1 / (1 + Math.exp(-z));
  }

  const expZ = Math.exp(z);
  return expZ / (1 + expZ);
}

/**
 * Valida la matriz de características.
 */
function validarMatriz(X, y) {
  if (!Array.isArray(X) || !Array.isArray(y)) {
    throw new ErrorParametros(
      'ChuspaNumeric.regresionLogistica: X e y deben ser arrays.'
    );
  }

  if (X.length === 0 || y.length === 0) {
    throw new ErrorParametros(
      'ChuspaNumeric.regresionLogistica: X e y no pueden estar vacíos.'
    );
  }

  if (X.length !== y.length) {
    throw new ErrorTamano(
      `ChuspaNumeric.regresionLogistica: X e y deben tener la misma cantidad de elementos. X=${X.length}, y=${y.length}.`
    );
  }

  if (!Array.isArray(X[0]) || X[0].length === 0) {
    throw new ErrorParametros(
      'ChuspaNumeric.regresionLogistica: cada fila de X debe contener características.'
    );
  }

  const cantidadCaracteristicas = X[0].length;

  for (let i = 0; i < X.length; i++) {
    if (!Array.isArray(X[i])) {
      throw new ErrorParametros(
        `ChuspaNumeric.regresionLogistica: X[${i}] debe ser un array.`
      );
    }

    if (X[i].length !== cantidadCaracteristicas) {
      throw new ErrorTamano(
        `ChuspaNumeric.regresionLogistica: todas las filas de X deben tener ${cantidadCaracteristicas} características.`
      );
    }

    for (let j = 0; j < cantidadCaracteristicas; j++) {
      if (!Number.isFinite(X[i][j])) {
        throw new ErrorParametros(
          `ChuspaNumeric.regresionLogistica: X[${i}][${j}] debe ser un número finito.`
        );
      }
    }
  }

  return cantidadCaracteristicas;
}

/**
 * Valida que las etiquetas sean binarias.
 */
function validarEtiquetas(y) {
  for (let i = 0; i < y.length; i++) {
    if (y[i] !== 0 && y[i] !== 1) {
      throw new ErrorParametros(
        `ChuspaNumeric.regresionLogistica: y[${i}] debe ser 0 o 1. Se recibió: ${y[i]}.`
      );
    }
  }
}

/**
 * Valida los parámetros del entrenamiento.
 */
function validarParametros(tasaAprendizaje, maxIter, tolerancia) {
  if (!Number.isFinite(tasaAprendizaje) || tasaAprendizaje <= 0) {
    throw new ErrorParametros(
      'ChuspaNumeric.regresionLogistica: tasaAprendizaje debe ser un número finito mayor que 0.'
    );
  }

  if (!Number.isInteger(maxIter) || maxIter <= 0) {
    throw new ErrorParametros(
      'ChuspaNumeric.regresionLogistica: maxIter debe ser un entero mayor que 0.'
    );
  }

  if (!Number.isFinite(tolerancia) || tolerancia <= 0) {
    throw new ErrorParametros(
      'ChuspaNumeric.regresionLogistica: tolerancia debe ser un número finito mayor que 0.'
    );
  }
}

/**
 * Calcula los gradientes y la pérdida log-loss.
 */
function calcularGradientes(X, y, pesos, sesgo) {
  const n = X.length;
  const cantidadCaracteristicas = pesos.length;
  const gradientePesos = new Array(cantidadCaracteristicas).fill(0);

  let gradienteSesgo = 0;
  let perdida = 0;

  for (let i = 0; i < n; i++) {
    let z = sesgo;

    for (let j = 0; j < cantidadCaracteristicas; j++) {
      z += pesos[j] * X[i][j];
    }

    if (!Number.isFinite(z)) {
      throw new ErrorDivergencia(
        'ChuspaNumeric.regresionLogistica: el valor z excedió el rango numérico.'
      );
    }

    const probabilidad = sigmoide(z);
    const error = probabilidad - y[i];

    // Log-loss estable numéricamente.
    perdida +=
      Math.max(z, 0) -
      y[i] * z +
      Math.log1p(Math.exp(-Math.abs(z)));

    gradienteSesgo += error;

    for (let j = 0; j < cantidadCaracteristicas; j++) {
      gradientePesos[j] += error * X[i][j];
    }
  }

  perdida /= n;
  gradienteSesgo /= n;

  for (let j = 0; j < cantidadCaracteristicas; j++) {
    gradientePesos[j] /= n;
  }

  if (
    !Number.isFinite(perdida) ||
    !Number.isFinite(gradienteSesgo) ||
    !gradientePesos.every(Number.isFinite)
  ) {
    throw new ErrorDivergencia(
      'ChuspaNumeric.regresionLogistica: se detectaron valores numéricos no finitos.'
    );
  }

  return { gradientePesos, gradienteSesgo, perdida };
}

/**
 * Calcula la norma del gradiente.
 */
function calcularNormaGradiente(gradientePesos, gradienteSesgo) {
  const sumaCuadrados = gradientePesos.reduce(
    (suma, valor) => suma + valor * valor,
    0
  );

  const norma = Math.sqrt(sumaCuadrados + gradienteSesgo * gradienteSesgo);

  if (!Number.isFinite(norma)) {
    throw new ErrorDivergencia(
      'ChuspaNumeric.regresionLogistica: la norma del gradiente no es finita.'
    );
  }

  return norma;
}

/**
 * Entrena el modelo mediante gradiente descendente.
 */
function entrenarModelo(X, y, tasaAprendizaje, maxIter, tolerancia) {
  const cantidadCaracteristicas = X[0].length;
  const pesos = new Array(cantidadCaracteristicas).fill(0);
  let sesgo = 0;

  const iteraciones = [];
  let convergio = false;

  for (let iter = 0; iter < maxIter; iter++) {
    const gradientes = calcularGradientes(X, y, pesos, sesgo);

    iteraciones.push({
      iteracion: iter + 1,
      perdida: gradientes.perdida,
    });

    const normaGradiente = calcularNormaGradiente(
      gradientes.gradientePesos,
      gradientes.gradienteSesgo
    );

    if (normaGradiente <= tolerancia) {
      convergio = true;
      break;
    }

    for (let j = 0; j < cantidadCaracteristicas; j++) {
      pesos[j] -= tasaAprendizaje * gradientes.gradientePesos[j];
    }

    sesgo -= tasaAprendizaje * gradientes.gradienteSesgo;

    if (!pesos.every(Number.isFinite) || !Number.isFinite(sesgo)) {
      throw new ErrorDivergencia(
        'ChuspaNumeric.regresionLogistica: los parámetros del modelo divergieron.'
      );
    }
  }

  return { pesos, sesgo, iteraciones, convergio };
}

/**
 * Crea la función para clasificar nuevas observaciones.
 */
function crearPredictor(pesos, sesgo) {
  return (x) => {
    if (!Array.isArray(x) || x.length !== pesos.length) {
      throw new ErrorTamano(
        `ChuspaNumeric.regresionLogistica.predecir: se esperaban ${pesos.length} características.`
      );
    }

    if (!x.every(Number.isFinite)) {
      throw new ErrorParametros(
        'ChuspaNumeric.regresionLogistica.predecir: las características deben ser números finitos.'
      );
    }

    let z = sesgo;

    for (let j = 0; j < pesos.length; j++) {
      z += pesos[j] * x[j];
    }

    if (!Number.isFinite(z)) {
      throw new ErrorDivergencia(
        'ChuspaNumeric.regresionLogistica.predecir: el valor calculado excedió el rango numérico.'
      );
    }

    return sigmoide(z) >= 0.5 ? 1 : 0;
  };
}

/**
 * Entrena un modelo de regresión logística binaria.
 *
 * @param {Object} opciones - Parámetros del entrenamiento.
 * @param {number[][]} opciones.X - Matriz de características.
 * @param {number[]} opciones.y - Etiquetas binarias (0 o 1).
 * @param {number} [opciones.tasaAprendizaje=0.1] - Tasa de aprendizaje.
 * @param {number} [opciones.maxIter=1000] - Máximo de iteraciones.
 * @param {number} [opciones.tolerancia=1e-6] - Tolerancia del gradiente.
 * @returns {Object} Resultado con pesos, sesgo y función predecir.
 */
function regresionLogistica({
  X,
  y,
  tasaAprendizaje = 0.1,
  maxIter = 1000,
  tolerancia = 1e-6,
}) {
  const inicio = performance.now();

  const cantidadCaracteristicas = validarMatriz(X, y);
  validarEtiquetas(y);
  validarParametros(tasaAprendizaje, maxIter, tolerancia);

  const modelo = entrenarModelo(
    X,
    y,
    tasaAprendizaje,
    maxIter,
    tolerancia
  );

  const predecir = crearPredictor(modelo.pesos, modelo.sesgo);

  return {
    ...crearResultado({
      resultado: {
        pesos: modelo.pesos,
        sesgo: modelo.sesgo,
      },
      iteraciones: modelo.iteraciones,
      convergio: modelo.convergio,
      mensaje: modelo.convergio
        ? 'Regresión logística completada: se alcanzó la tolerancia.'
        : 'Regresión logística finalizada: se alcanzó el máximo de iteraciones.',
      meta: {
        metodo: 'regresion-logistica',
        parametros: {
          n: X.length,
          cantidadCaracteristicas,
          tasaAprendizaje,
          maxIter,
          tolerancia,
        },
        tiempo_ms: performance.now() - inicio,
      },
    }),
    pesos: modelo.pesos,
    sesgo: modelo.sesgo,
    predecir,
  };
}

export { sigmoide, regresionLogistica };