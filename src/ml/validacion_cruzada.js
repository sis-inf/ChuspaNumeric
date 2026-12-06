/**
 * Validación cruzada k-fold y métricas de error para regresión.
 *
 * @module ml/validacion_cruzada
 */

import { ErrorParametros } from '../core/errores.js';

/**
 * Verifica que `valores` sea un arreglo no vacío de números finitos.
 *
 * @param {string} nombre - Nombre del parámetro (para el mensaje de error).
 * @param {unknown} valores - Valor a validar.
 * @throws {ErrorParametros} Si no es un arreglo válido.
 */
function validarArregloFinito(nombre, valores) {
  if (!Array.isArray(valores) || valores.length === 0) {
    throw new ErrorParametros(`ChuspaNumeric: ${nombre} debe ser un arreglo no vacío`);
  }
  for (let i = 0; i < valores.length; i++) {
    if (typeof valores[i] !== 'number' || !Number.isFinite(valores[i])) {
      throw new ErrorParametros(
        `ChuspaNumeric: ${nombre}[${i}] debe ser un número finito`
      );
    }
  }
}

/**
 * Calcula las métricas estándar de error de regresión.
 *
 * Si `yReal` es constante (varianza total nula), R² no está definido:
 * se devuelve 1 cuando la predicción es exacta y 0 en caso contrario.
 *
 * @param {number[]} yReal - Valores observados.
 * @param {number[]} yPred - Valores predichos (misma longitud que yReal).
 * @returns {{ mse: number, rmse: number, mae: number, r2: number }}
 * @throws {ErrorParametros} Si las entradas no son válidas.
 */
export function calcularMetricasRegresion(yReal, yPred) {
  validarArregloFinito('yReal', yReal);
  validarArregloFinito('yPred', yPred);

  if (yReal.length !== yPred.length) {
    throw new ErrorParametros(
      'ChuspaNumeric: yReal y yPred deben tener la misma longitud'
    );
  }

  const n = yReal.length;
  const media = yReal.reduce((acc, v) => acc + v, 0) / n;

  let sse = 0;
  let sae = 0;
  let sst = 0;
  for (let i = 0; i < n; i++) {
    const error = yReal[i] - yPred[i];
    sse += error * error;
    sae += Math.abs(error);
    sst += (yReal[i] - media) * (yReal[i] - media);
  }

  const mse = sse / n;
  const rmse = Math.sqrt(mse);
  const mae = sae / n;
  const r2 = sst === 0 ? (sse === 0 ? 1 : 0) : 1 - sse / sst;

  return { mse, rmse, mae, r2 };
}

/**
 * Divide los índices `0..n-1` en `k` particiones de entrenamiento/prueba.
 *
 * Los bloques de prueba son consecutivos, disjuntos y cubren todos los
 * índices; los primeros `n % k` bloques llevan un elemento extra.
 *
 * @param {number} n - Cantidad de muestras (entero).
 * @param {number} k - Cantidad de particiones (entero, 2 <= k <= n).
 * @returns {{ entrenamiento: number[], prueba: number[] }[]}
 * @throws {ErrorParametros} Si n o k no son válidos.
 */
export function generarFolds(n, k) {
  if (!Number.isInteger(n) || !Number.isInteger(k)) {
    throw new ErrorParametros('ChuspaNumeric: n y k deben ser enteros');
  }
  if (k < 2 || k > n) {
    throw new ErrorParametros('ChuspaNumeric: k debe cumplir 2 <= k <= n');
  }

  const base = Math.floor(n / k);
  const extra = n % k;
  const folds = [];
  let inicio = 0;

  for (let f = 0; f < k; f++) {
    const tamano = base + (f < extra ? 1 : 0);
    const prueba = [];
    for (let i = inicio; i < inicio + tamano; i++) {
      prueba.push(i);
    }

    const entrenamiento = [];
    for (let i = 0; i < n; i++) {
      if (i < inicio || i >= inicio + tamano) {
        entrenamiento.push(i);
      }
    }

    folds.push({ entrenamiento, prueba });
    inicio += tamano;
  }

  return folds;
}