/**
 * @fileoverview Derivación numérica por diferencias finitas hacia atrás.
 * Incluye la fórmula de dos puntos (orden 1) y la de tres puntos (orden 2).
 */

import { crearResultado, medirTiempo } from "../core/contrato.js";
import { ErrorParametros } from "../core/errores.js";
import { validarFuncion, validarNumero } from "../utils/validaciones.js";

/**
 * Valida los parámetros de entrada comunes a las diferencias hacia atrás.
 *
 * @param {string} metodo - Nombre del método, usado en el mensaje de error de h.
 * @param {Function} f - Función a derivar.
 * @param {number} x - Punto donde se evalúa la derivada.
 * @param {number} h - Paso de aproximación (debe ser positivo).
 * @throws {ErrorParametros} Si algún parámetro no cumple los requisitos.
 */
function validarEntradas(metodo, f, x, h) {
  validarFuncion(f, "f");
  validarNumero(x, "x");
  validarNumero(h, "h");

  if (h <= 0) {
    throw new ErrorParametros(
      `ChuspaNumeric.${metodo}: 'h' debe ser un número positivo. Se recibió: ${h}.`
    );
  }
}

/**
 * Construye el resultado estructurado a partir del valor calculado.
 * El método no itera: se considera convergente si el valor obtenido es finito.
 *
 * @param {string} metodo - Nombre del método ejecutado.
 * @param {number} resultado - Valor de la derivada aproximada.
 * @param {number} tiempo_ms - Tiempo de cálculo en milisegundos.
 * @param {Object} parametros - Parámetros de entrada usados.
 * @returns {Object} Resultado siguiendo el contrato de ChuspaNumeric.
 */
function construirResultado(metodo, resultado, tiempo_ms, parametros) {
  const esFinito = Number.isFinite(resultado);

  return crearResultado({
    resultado,
    iteraciones: [],
    convergio: esFinito,
    mensaje: esFinito
      ? `Derivada calculada con ${metodo} (h = ${parametros.h}).`
      : `El resultado no es finito: f produjo valores no válidos cerca de x = ${parametros.x}.`,
    meta: {
      metodo,
      parametros,
      tiempo_ms,
    },
  });
}

/**
 * Calcula la primera derivada de una función usando el método de diferencias
 * finitas hacia atrás.
 *
 * Fórmula:
 * f'(x) ≈ (f(x) - f(x - h)) / h
 *
 * @param {Function} f - La función objetivo a derivar.
 * @param {number} x - El punto en el cual se evalúa la derivada.
 * @param {number} h - El tamaño del paso (incremento). Debe ser positivo.
 * @returns {Object} Resultado siguiendo el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si f no es una función, si x o h no son números
 * finitos, o si h no es positivo.
 *
 * @example
 * const res = diferenciasAtrasGrado1(x => x ** 2, 2, 0.001);
 * console.log(res.resultado); // ≈ 4
 */
export function diferenciasAtrasGrado1(f, x, h) {
  // ── 1. VALIDACIONES ─────────────────────────────────────────
  validarEntradas("diferenciasAtrasGrado1", f, x, h);

  // ── 2. CÁLCULO (medido con medirTiempo) ─────────────────────
  const { valor, tiempo_ms } = medirTiempo(() => (f(x) - f(x - h)) / h);

  // ── 3. RETORNO ──────────────────────────────────────────────
  return construirResultado("diferenciasAtrasGrado1", valor, tiempo_ms, {
    f,
    x,
    h,
  });
}

/**
 * Calcula la primera derivada de una función usando la fórmula de tres puntos
 * de diferencias finitas hacia atrás, con error de orden O(h²).
 *
 * Fórmula:
 * f'(x) ≈ (3·f(x) - 4·f(x - h) + f(x - 2h)) / (2h)
 *
 * @param {Function} f - La función objetivo a derivar.
 * @param {number} x - El punto en el cual se evalúa la derivada.
 * @param {number} h - El tamaño del paso (incremento). Debe ser positivo.
 * @returns {Object} Resultado siguiendo el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si f no es una función, si x o h no son números
 * finitos, o si h no es positivo.
 *
 * @example
 * const res = derivadaAtrasOrden2(x => x ** 3, 2, 0.001);
 * console.log(res.resultado); // ≈ 12
 */
export function derivadaAtrasOrden2(f, x, h) {
  // ── 1. VALIDACIONES ─────────────────────────────────────────
  validarEntradas("derivadaAtrasOrden2", f, x, h);

  // ── 2. CÁLCULO (medido con medirTiempo) ─────────────────────
  const { valor, tiempo_ms } = medirTiempo(
    () => (3 * f(x) - 4 * f(x - h) + f(x - 2 * h)) / (2 * h)
  );

  // ── 3. RETORNO ──────────────────────────────────────────────
  return construirResultado("derivadaAtrasOrden2", valor, tiempo_ms, {
    f,
    x,
    h,
  });
}
