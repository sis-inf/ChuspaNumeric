/**
 * Declaraciones de tipos de ChuspaNumeric.
 *
 * La librería está escrita en JavaScript (ES Modules). Este archivo describe
 * la API pública que exporta `src/index.js`, para tener autocompletado estricto
 * en VS Code y consumirla desde proyectos TypeScript sin migrar el código fuente.
 *
 * Las firmas y los comentarios de cada función se derivan del JSDoc de su
 * módulo en `src/`.
 */

// ---------------------------------------------------------------------------
// Contrato de resultado (src/core/contrato.js)
// ---------------------------------------------------------------------------

/**
 * Metadatos del cálculo, ya normalizados por crearResultado.
 */
export interface MetaResultado {
  /** Nombre del método numérico. Por defecto "". */
  metodo: string;
  /** Parámetros con los que se llamó al método. Por defecto {}. */
  parametros: Record<string, unknown>;
  /** Tiempo de cálculo en milisegundos. Por defecto 0. */
  tiempo_ms: number;
}

/**
 * Objeto de resultado uniforme que devuelven los métodos numéricos
 * (forma `Resultado` de src/core/contrato.js).
 *
 * @template T Tipo del valor calculado en `resultado`. Por defecto `number`.
 */
export interface ResultadoNumerico<T = number> {
  /** Valor calculado por el método: un número, un array, un objeto con varios valores o null. */
  resultado: T;
  /** Detalle de cada iteración. */
  iteraciones: unknown[];
  /** Indica si el método convergió. */
  convergio: boolean;
  /** Mensaje descriptivo del resultado. */
  mensaje: string;
  /** Metadatos del cálculo. */
  meta: MetaResultado;
  /** Solo está presente si se recibió al menos una advertencia. */
  warnings?: string[];
  /** Solo está presente si se recibió. */
  tiempoMs?: number;
  /** Solo está presente si se recibió. */
  toleranciaFinal?: number;
}

/**
 * Valores posibles de `resultado` según el contrato: un número, un array,
 * un objeto con varios valores (por ejemplo { x, L, U }) o null.
 */
export type ValorResultado = number | unknown[] | Record<string, unknown> | null;

// ---------------------------------------------------------------------------
// Tipos base
// ---------------------------------------------------------------------------

/** Vector de números reales. */
export type Vector = number[];

/** Matriz densa de números reales, como arreglo de filas. */
export type Matriz = number[][];

/** Función real de una variable: f(x). */
export type FuncionReal = (x: number) => number;

/** Función de una EDO de primer orden: dy/dx = f(x, y). */
export type FuncionEDO = (x: number, y: number) => number;

/** Generador de números pseudoaleatorios en [0, 1) (src/utils/prng.js). */
export type GeneradorAleatorio = () => number;

// ---------------------------------------------------------------------------
// Sistemas lineales y determinantes
// ---------------------------------------------------------------------------

/**
 * Resolución de sistemas de ecuaciones lineales Ax = b
 * mediante eliminación gaussiana con sustitución hacia atrás.
 *
 * @param {Object} opciones
 * @param {number[][]} opciones.A - Matriz de coeficientes cuadrada (n x n), con valores finitos
 * @param {number[]}   opciones.b - Vector de términos independientes (n), con valores finitos
 * @returns {Object} Objeto de resultado uniforme según el contrato de ChuspaNumeric
 * @throws {ErrorParametros} Si opciones no es un objeto, o A/b tienen tipos inválidos,
 *   valores no finitos o dimensiones incompatibles
 * @throws {ErrorDominio} Si se detecta un pivote nulo que impide la operación
 * @throws {ErrorDivergencia} Si la solución contiene valores no finitos
 */
export declare function gauss(opciones: {
  A: number[][];
  b: number[];
}): ResultadoNumerico<ValorResultado>;

/**
 * Resuelve el sistema lineal Ax = b por eliminación gaussiana con pivoteo parcial.
 *
 * @param params - Parámetros del método.
 * @param params.A - Matriz de coeficientes cuadrada (n x n) de números finitos.
 * @param params.b - Vector de términos independientes (n).
 * @returns Objeto de resultado uniforme según el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si los parámetros no son un objeto, si A no es una matriz
 *   cuadrada de números finitos o si b no es un vector finito de la dimensión de A.
 * @throws {ErrorDominio} Si el sistema no puede resolverse por pivote nulo.
 */
export declare function gaussPivoteoParcial(params: { A: number[][]; b: number[] }): ResultadoNumerico<ValorResultado>;

/**
 * Resuelve un sistema lineal A·x = b mediante el Método de Gauss-Jordan.
 * Lleva la matriz aumentada a la forma identidad eliminando hacia adelante y hacia atrás.
 *
 * @param {Object}     opciones
 * @param {number[][]} opciones.A - Matriz de coeficientes cuadrada (n×n) con valores finitos.
 * @param {number[]}   opciones.b - Vector de términos independientes (longitud n) con valores finitos.
 * @returns {Object} Resultado siguiendo el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si A o b no son válidos o sus dimensiones son incompatibles.
 * @throws {ErrorDominio} Si se encuentra un pivote nulo y no puede resolverse.
 * @throws {ErrorDivergencia} Si la solución contiene valores no finitos.
 *
 * @example
 * const A = [[2,1,-1],[-3,-1,2],[-2,1,2]];
 * const b = [8, -11, -3];
 * const { resultado } = gaussJordan({ A, b });
 * // resultado ≈ [2, 3, -1]
 */
export declare function gaussJordan(opciones: {
  A: number[][];
  b: number[];
}): ResultadoNumerico<ValorResultado>;

/**
 * Resuelve un sistema lineal A·x = b mediante el Método iterativo de Jacobi.
 * Converge para matrices diagonalmente dominantes.
 *
 * @param {Object}     opciones
 * @param {number[][]} opciones.A                  - Matriz de coeficientes cuadrada (n×n), con valores finitos.
 * @param {number[]}   opciones.b                  - Vector de términos independientes (longitud n).
 * @param {number[]}   [opciones.x0]               - Vector inicial. Por defecto vector de ceros.
 * @param {number}     [opciones.tolerancia=1e-6]  - Criterio de parada (norma euclidiana del error), > 0.
 * @param {number}     [opciones.maxIter=100]      - Número máximo de iteraciones (entero ≥ 1).
 * @returns {Object} Resultado siguiendo el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si opciones no es un objeto, o A, b, x0, tolerancia o maxIter son inválidos
 *                           (tipos, valores no finitos o dimensiones incompatibles).
 * @throws {ErrorDominio} Si algún elemento de la diagonal de A es cero.
 * @throws {ErrorDivergencia} Si la solución contiene valores no finitos (el método diverge).
 */
export declare function jacobi(opciones: {
  A: number[][];
  b: number[];
  x0?: number[];
  tolerancia?: number;
  maxIter?: number;
}): ResultadoNumerico<ValorResultado>;

/**
 * Resuelve un sistema lineal A·x = b mediante el método iterativo de Gauss-Seidel.
 * Converge para matrices diagonalmente dominantes.
 *
 * En cada iteración utiliza los valores ya actualizados x_j^(k+1) para j < i
 * y los valores anteriores x_j^(k) para j > i.
 *
 * @param {Object} opciones
 * @param {number[][]} opciones.A                 - Matriz de coeficientes cuadrada (n×n), con valores finitos.
 * @param {number[]} opciones.b                   - Vector de términos independientes (longitud n).
 * @param {number[]} [opciones.x0]                - Vector inicial (longitud n). Por defecto vector de ceros.
 * @param {number} [opciones.tolerancia=1e-6]     - Criterio de parada (norma euclidiana del error). Debe ser > 0.
 * @param {number} [opciones.maxIter=100]         - Número máximo de iteraciones (entero >= 1).
 * @returns {Object} Resultado siguiendo el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si `opciones` no es un objeto o algún parámetro tiene tipo, valor o dimensión inválidos.
 * @throws {ErrorDominio} Si algún elemento de la diagonal de A es cero.
 * @throws {ErrorDivergencia} Si la solución resultante contiene valores no finitos.
 */
export declare function gaussSeidel(opciones: {
  A: number[][];
  b: number[];
  x0?: number[];
  tolerancia?: number;
  maxIter?: number;
}): ResultadoNumerico<ValorResultado>;

/**
 * Resuelve un sistema lineal A·x = b mediante el método de sobre-relajación
 * sucesiva (SOR).
 *
 * Es una variante de Gauss-Seidel que pondera cada actualización con un factor
 * de relajación omega:
 *
 *   x_i^(k+1) = (1 - omega) · x_i^(k) + omega · x_i^(GS)
 *
 * donde x_i^(GS) es el valor que calcularía Gauss-Seidel en ese paso.
 * Con omega = 1 el método coincide con Gauss-Seidel; con 1 < omega < 2 se
 * sobre-relaja y puede acelerar la convergencia; con 0 < omega < 1 se
 * sub-relaja. Fuera del intervalo (0, 2) el método no converge.
 *
 * @param {Object} opciones
 * @param {number[][]} opciones.A                 - Matriz de coeficientes cuadrada (n×n) de valores finitos.
 * @param {number[]} opciones.b                   - Vector de términos independientes (longitud n, valores finitos).
 * @param {number[]} [opciones.x0]                - Vector inicial (longitud n). Por defecto vector de ceros.
 * @param {number} [opciones.omega=1]             - Factor de relajación, en el intervalo abierto (0, 2).
 * @param {number} [opciones.tolerancia=1e-6]     - Criterio de parada (> 0) basado en la norma euclidiana del error.
 * @param {number} [opciones.maxIter=100]         - Número máximo de iteraciones (entero ≥ 1).
 * @returns {Object} Resultado siguiendo el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si opciones no es un objeto, algún parámetro tiene tipo incorrecto,
 *   valores no finitos, dimensiones incompatibles u omega fuera de (0, 2).
 * @throws {ErrorDominio} Si algún elemento de la diagonal de A es cero.
 * @throws {ErrorDivergencia} Si la solución obtenida contiene valores no finitos.
 */
export declare function sor(opciones: {
  A: number[][];
  b: number[];
  x0?: number[];
  omega?: number;
  tolerancia?: number;
  maxIter?: number;
}): ResultadoNumerico<ValorResultado>;

/**
 * Resuelve un sistema lineal A·x = b mediante Descomposición LU (Doolittle).
 * Factoriza A = L·U donde L es triangular inferior unitaria y U triangular superior,
 * luego resuelve L·y = b (sustitución adelante) y U·x = y (sustitución atrás).
 *
 * @param {Object}     opciones - Opciones del método.
 * @param {number[][]} opciones.A - Matriz de coeficientes cuadrada (n×n) con valores finitos.
 * @param {number[]}   opciones.b - Vector de términos independientes (longitud n) con valores finitos.
 * @returns {Object} Resultado siguiendo el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si `opciones` no es un objeto, o `A`/`b` tienen tipo, valores o dimensiones inválidos.
 * @throws {ErrorDominio} Si aparece un pivote nulo durante la descomposición.
 * @throws {ErrorDivergencia} Si la solución obtenida no es finita.
 *
 * @example
 * const A = [[4,3],[6,3]];
 * const b = [10, 12];
 * const { resultado } = lu({ A, b });
 * // resultado.x ≈ [1, 2]
 * // resultado.L · resultado.U ≈ A
 */
export declare function lu(opciones: {
  A: number[][];
  b: number[];
}): ResultadoNumerico<ValorResultado>;

/**
 * Calcula el determinante de una matriz 2x2.
 *
 * El valor del determinante se obtiene en la propiedad `resultado` del objeto
 * devuelto (antes la función devolvía directamente el número).
 *
 * @param {number[][]} m Matriz 2x2 de números finitos.
 * @returns {Object} Resultado según el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si m no es una matriz, no es 2x2 o contiene valores no finitos.
 * @throws {ErrorDivergencia} Si el resultado no es finito.
 */
export declare function det2x2(m: number[][]): ResultadoNumerico<ValorResultado>;

/**
 * Calcula el determinante de una matriz 3x3 (regla de Sarrus / cofactores).
 *
 * El valor del determinante se obtiene en la propiedad `resultado` del objeto
 * devuelto (antes la función devolvía directamente el número).
 *
 * @param {number[][]} m Matriz 3x3 de números finitos.
 * @returns {Object} Resultado según el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si m no es una matriz, no es 3x3 o contiene valores no finitos.
 * @throws {ErrorDivergencia} Si el resultado no es finito.
 */
export declare function det3x3(m: number[][]): ResultadoNumerico<ValorResultado>;

/**
 * Factoriza una matriz simétrica definida positiva A = L·Lᵀ
 * usando la descomposición de Cholesky.
 *
 * @param {number[][]} A - Matriz simétrica definida positiva (n×n).
 * @returns {Object} Resultado siguiendo el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si A no es cuadrada, contiene valores no finitos o no es simétrica.
 * @throws {ErrorDominio}    Si A no es definida positiva.
 *
 * @example
 * const { resultado } = descomposicionCholesky([[4,2],[2,3]]);
 * // resultado.L ≈ [[2,0],[1,1.414]]
 */
export declare function descomposicionCholesky(A: number[][]): ResultadoNumerico<ValorResultado>;

/**
 * Resuelve el sistema A·x = b dado la factorización A = L·Lᵀ.
 *
 * @param {number[][]} L - Matriz triangular inferior de Cholesky (n×n).
 * @param {number[]}   b - Vector de términos independientes (longitud n).
 * @returns {Object} Resultado siguiendo el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si L no es cuadrada o contiene valores no finitos, o si b no es un vector finito de su misma dimensión.
 *
 * @example
 * const { resultado } = resolverCholesky([[2,0],[1,1.414]], [8, 7]);
 * // resultado.x ≈ [1, 2]
 */
export declare function resolverCholesky(L: number[][], b: number[]): ResultadoNumerico<ValorResultado>;

/**
 * Calcula la matriz inversa A^-1 resolviendo A·x = e_i para cada columna
 * de la matriz identidad.
 *
 * Esta implementación reutiliza el método público `gaussJordan`, evitando
 * duplicar la lógica de eliminación. Para cada columna e_i de la identidad,
 * se resuelve el sistema A·x = e_i; cada solución x forma una columna de A^-1.
 *
 * @param {Object|number[][]} entrada - Objeto { A } o matriz A directamente.
 * @param {number[][]} entrada.A - Matriz cuadrada a invertir (valores finitos).
 * @returns {Object} Resultado siguiendo el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si la entrada no es objeto/matriz, o A no es una
 *   matriz cuadrada no vacía de números finitos.
 * @throws {ErrorDominio} Si A es singular y no tiene inversa.
 * @throws {ErrorDivergencia} Si la inversa calculada contiene valores no finitos.
 *
 * @example
 * const { resultado } = calcularInversa({
 *   A: [
 *     [4, 7],
 *     [2, 6],
 *   ],
 * });
 *
 * // resultado ≈ [
 * //   [0.6, -0.7],
 * //   [-0.2, 0.4],
 * // ]
 */
export declare function calcularInversa(entrada: Object | number[][]): ResultadoNumerico<ValorResultado>;

// ---------------------------------------------------------------------------
// Ecuaciones no lineales
// ---------------------------------------------------------------------------

/**
 * Encuentra una raíz de f(x) = 0 en [a, b] usando el Método de Bisección.
 *
 * @param {Object} opciones - Parámetros de entrada del método.
 * @param {Function} opciones.f - Función continua a evaluar. Debe recibir un número y devolver un número.
 * @param {number} opciones.a - Extremo izquierdo del intervalo inicial (finito, a < b).
 * @param {number} opciones.b - Extremo derecho del intervalo inicial (finito).
 * @param {number} [opciones.tolerancia=1e-6] - Criterio de parada basado en el error absoluto (> 0).
 * @param {number} [opciones.maxIter=100] - Número máximo de iteraciones permitidas (entero >= 1).
 * @param {number|null} [opciones.timeoutMs=null] - Tiempo máximo de ejecución en milisegundos.
 * @returns {{
 *   resultado: number,
 *   iteraciones: Array<{
 *     n: number,
 *     a: number,
 *     b: number,
 *     c: number,
 *     fa: number,
 *     fb: number,
 *     fc: number,
 *     error: number
 *   }>,
 *   convergio: boolean,
 *   mensaje: string,
 *   meta: {
 *     metodo: string,
 *     parametros: {
 *       a: number,
 *       b: number,
 *       tolerancia: number,
 *       maxIter: number,
 *       timeoutMs: number|null
 *     },
 *     tiempo_ms: number
 *   }
 * }} Objeto de resultado siguiendo el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si `opciones` no es un objeto, si f no es función, si el intervalo,
 * la tolerancia, maxIter o timeoutMs no son válidos, si f(a) o f(b) no son finitos, o si f(a) · f(b) >= 0.
 * @throws {ErrorTimeout} Si se excede el tiempo máximo de ejecución configurado.
 * @throws {ErrorDivergencia} Si el resultado calculado no es finito.
 */
export declare function biseccion(opciones: {
  f: Function;
  a: number;
  b: number;
  tolerancia?: number;
  maxIter?: number;
  timeoutMs?: number | null;
}): {
  resultado: number;
  iteraciones: Array<{
      n: number;
      a: number;
      b: number;
      c: number;
      fa: number;
      fb: number;
      fc: number;
      error: number;
  }>;
  convergio: boolean;
  mensaje: string;
  meta: {
      metodo: string;
      parametros: {
          a: number;
          b: number;
          tolerancia: number;
          maxIter: number;
          timeoutMs: number | null;
      };
      tiempo_ms: number;
  };
};

/**
 * Encuentra la raíz de una función en un intervalo utilizando el método de falsa posición.
 *
 * @param {Object} opciones
 * @param {Function} opciones.f - Función no lineal a evaluar
 * @param {number} opciones.a - Extremo izquierdo del intervalo (finito)
 * @param {number} opciones.b - Extremo derecho del intervalo (finito)
 * @param {number} [opciones.tolerancia=1e-6] - Criterio de parada (finito, > 0)
 * @param {number} [opciones.maxIter=100] - Máximo de iteraciones (entero >= 1)
 * @returns {Object} Resultado uniforme según el contrato de ChuspaNumeric
 * @throws {ErrorParametros} Si opciones no es un objeto, si f no es función, si a, b o
 *   tolerancia no son números finitos válidos, si maxIter no es entero >= 1 o si
 *   f(a) * f(b) >= 0
 * @throws {ErrorDominio} Si f(a) o f(b) no son números finitos
 * @throws {ErrorConvergencia} Si se alcanza maxIter sin lograr la convergencia
 * @throws {ErrorDivergencia} Si el resultado no es finito
 */
export declare function falsaPosicion(opciones: {
  f: Function;
  a: number;
  b: number;
  tolerancia?: number;
  maxIter?: number;
}): ResultadoNumerico<ValorResultado>;

/**
 * Encuentra una raíz mediante el método de Newton-Raphson.
 *
 * @param {Object} opciones
 * @param {Function} opciones.f Función objetivo.
 * @param {Function} opciones.df Derivada de la función.
 * @param {number} opciones.x0 Aproximación inicial.
 * @param {number} [opciones.tolerancia=1e-6]
 * @param {number} [opciones.maxIter=100]
 * @param {number|null} [opciones.timeoutMs=null] - Tiempo máximo de ejecución en milisegundos.
 * @returns {Object} Resultado siguiendo el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si `f` o `df` no son funciones, o si `x0`, `tolerancia`, `maxIter` o `timeoutMs` no son válidos.
 * @throws {ErrorDominio} Si la derivada es cero en alguna iteración.
 * @throws {ErrorTimeout} Si se excede el tiempo máximo de ejecución configurado.
 * @throws {ErrorDivergencia} Si los valores se vuelven NaN o Infinity durante la iteración.
 */
export declare function newtonRaphson({ f, df, x0, tolerancia, maxIter, timeoutMs, }: {
  f: Function;
  df: Function;
  x0: number;
  tolerancia?: number;
  maxIter?: number;
  timeoutMs?: number | null;
}): ResultadoNumerico<ValorResultado>;

/**
 * Encuentra una raíz mediante el método de la secante.
 *
 * @param {Object} opciones
 * @param {Function} opciones.f Función objetivo.
 * @param {number} opciones.x0 Primera aproximación inicial (finita).
 * @param {number} opciones.x1 Segunda aproximación inicial (finita).
 * @param {number} [opciones.tolerancia=1e-6] Tolerancia (> 0).
 * @param {number} [opciones.maxIter=100] Máximo de iteraciones (entero >= 1).
 * @returns {Object} Resultado siguiendo el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si opciones no es un objeto o algún parámetro es inválido.
 * @throws {ErrorDominio} Si el denominador se anula (división por cero).
 * @throws {ErrorDivergencia} Si el resultado no es finito.
 */
export declare function secante(opciones: {
  f: Function;
  x0: number;
  x1: number;
  tolerancia?: number;
  maxIter?: number;
}): ResultadoNumerico<ValorResultado>;

/**
 * Encuentra la raíz de una función utilizando el método de punto fijo.
 *
 * @param {Object} params - Parámetros de entrada del método.
 * @param {(x: number) => number} params.g - Función de iteración g(x).
 * @param {number} params.x0 - Aproximación inicial finita.
 * @param {number} [params.tolerancia=1e-6] - Tolerancia finita y positiva.
 * @param {number} [params.maxIter=100] - Número máximo de iteraciones, entero positivo.
 * @returns {Object} Objeto de resultado uniforme según el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si los parámetros de entrada no son válidos.
 * @throws {ErrorDivergencia} Si una iteración produce un valor que no es un número finito.
 * @throws {ErrorConvergencia} Si se alcanza maxIter sin lograr la convergencia.
 */
export declare function puntoFijo(params: {
  g: (x: number) => number;
  x0: number;
  tolerancia?: number;
  maxIter?: number;
}): ResultadoNumerico<ValorResultado>;

/**
 * Encuentra una raíz real de f usando el método de Müller.
 * Ajusta una parábola por tres puntos y toma la raíz más cercana
 * al último punto como nueva aproximación.
 *
 * @param {Object} opciones - Configuración del método.
 * @param {Function} opciones.f - Función a evaluar.
 * @param {number} opciones.x0 - Primera aproximación inicial.
 * @param {number} opciones.x1 - Segunda aproximación inicial.
 * @param {number} opciones.x2 - Tercera aproximación inicial.
 * @param {number} [opciones.tolerancia=1e-6] - Criterio de parada por convergencia.
 * @param {number} [opciones.maxIter=100] - Máximo de iteraciones permitidas.
 * @returns {Object} Objeto con la forma uniforme de resultados de ChuspaNumeric.
 * @throws {ErrorParametros} Si las opciones o los valores de f no son válidos.
 * @throws {ErrorDominio} Si el discriminante es negativo o hay división por cero.
 * @throws {ErrorDivergencia} Si el cálculo produce un valor no finito.
 * @throws {ErrorConvergencia} Si no converge en maxIter iteraciones.
 */
export declare function muller(opciones: {
  f: Function;
  x0: number;
  x1: number;
  x2: number;
  tolerancia?: number;
  maxIter?: number;
}): ResultadoNumerico<ValorResultado>;

/**
 * Encuentra una raíz mediante el método de Halley.
 *
 * Fórmula:
 * xₙ₊₁ = xₙ − 2 · f · f′ / (2 · f′² − f · f″)
 *
 * @param {Object} opciones
 * @param {Function} opciones.f Función objetivo.
 * @param {Function} opciones.df Primera derivada de la función.
 * @param {Function} opciones.d2f Segunda derivada de la función.
 * @param {number} opciones.x0 Aproximación inicial.
 * @param {number} [opciones.tolerancia=1e-6]
 * @param {number} [opciones.maxIter=100]
 * @returns {Object} Resultado siguiendo el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si los parámetros no son válidos.
 * @throws {ErrorDominio} Si el denominador de la actualización es cero.
 * @throws {ErrorDivergencia} Si f, sus derivadas o la iteración no son finitas.
 */
export declare function halley(opciones: {
  f: Function;
  df: Function;
  d2f: Function;
  x0: number;
  tolerancia?: number;
  maxIter?: number;
}): ResultadoNumerico<ValorResultado>;

// ---------------------------------------------------------------------------
// Interpolación
// ---------------------------------------------------------------------------

/**
 * Interpolación de Lagrange para estimar el valor de un polinomio en x.
 *
 * @param {Object} parametros - Parámetros de la interpolación.
 * @param {Array<[number, number]>} parametros.puntos - Al menos dos pares finitos [xi, yi] con xi únicos.
 * @param {number} parametros.x - Valor finito donde se evalúa el polinomio interpolante.
 * @returns {Object} Resultado siguiendo el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si los parámetros son inválidos o hay valores de xi repetidos.
 * @throws {ErrorNumerico} Si el cálculo produce un valor no finito.
 */
export declare function lagrange(parametros: {
  puntos: Array<[number, number]>;
  x: number;
}): ResultadoNumerico<ValorResultado>;

/**
 * Interpolación de Newton mediante diferencias divididas.
 *
 * @param {Object} opciones
 * @param {Array}  opciones.puntos - Array de pares [xi, yi] finitos, con al menos dos puntos
 *   y xi únicos.
 * @param {number} opciones.x      - Valor finito donde se evalúa el polinomio interpolante.
 * @returns {Object} Resultado siguiendo el contrato de ChuspaNumeric, con dos campos adicionales:
 *   - `tabla`: tabla de diferencias divididas (un arreglo por nivel; el nivel 0 son los yi).
 *   - `evaluar(x)`: función que evalúa el polinomio interpolante en cualquier x con el
 *     esquema anidado de Horner; en los nodos originales devuelve exactamente su yi y lanza
 *     ErrorParametros si x no es un número finito o si la evaluación desborda.
 *   Si x está fuera de [min(xi), max(xi)] se extrapola y se agrega una advertencia en `warnings`.
 * @throws {ErrorParametros} Si opciones no es un objeto (los arreglos se rechazan), si puntos no
 *   es válido (menos de dos puntos, un punto que no es un par, valores no finitos, Symbol u
 *   objetos como coordenadas, o x's repetidos), si x no es un número finito o si una diferencia
 *   dividida o la evaluación exceden el rango numérico representable.
 */
export declare function newtonDD(opciones: {
  puntos: any[];
  x: number;
}): ResultadoNumerico<ValorResultado>;

/**
 * Calcula la interpolación por trazadores cúbicos (splines cúbicos naturales).
 *
 * Construye los coeficientes de cada tramo resolviendo el sistema tridiagonal de
 * los splines naturales y evalúa el trazador en el punto solicitado.
 *
 * @param {Object} params - Parámetros del método.
 * @param {Array<Array<number>>} params.puntos - Array de pares [[xi, yi], ...] con al menos tres puntos y abscisas en orden estrictamente creciente.
 * @param {number} params.x - El punto a evaluar, dentro del rango de las abscisas.
 * @returns {Object} Objeto de resultado uniforme según el contrato de ChuspaNumeric, con el valor interpolado en 'resultado' y los coeficientes de cada tramo en 'iteraciones'.
 * @throws {ErrorParametros} Si los parámetros son inválidos, si x queda fuera del rango de los puntos o si los cálculos producen valores no finitos.
 *
 * @example
 * const r = splines({ puntos: [[0, 0], [1, 1], [2, 8]], x: 1.5 });
 * // r.resultado → valor del trazador cúbico natural en x = 1.5
 */
export declare function splines(params: {
  puntos: Array<Array<number>>;
  x: number;
}): ResultadoNumerico<ValorResultado>;

/**
 * Interpolación lineal.
 *
 * Admite dos formas de uso:
 * - linearInterpolation(x0, y0, x1, y1, x)
 * - linearInterpolation(puntos, x)
 *
 * @returns {Object} Resultado según el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si los parámetros son inválidos.
 * @throws {ErrorNumerico} Si el cálculo produce un valor no finito.
 */
export declare function linearInterpolation(x0: any, y0: any, x1: any, y1: any, x: any): ResultadoNumerico<ValorResultado>;

/**
 * Evalúa un polinomio usando el algoritmo de Horner.
 *
 * @param {number[]} coefficients - Coeficientes del polinomio.
 * @param {number} x - Valor donde evaluar.
 * @returns {Object} Resultado según el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si los parámetros son inválidos.
 * @throws {ErrorNumerico} Si el cálculo produce un valor no finito.
 */
export declare function polyEval(coefficients: number[], x: number): ResultadoNumerico<ValorResultado>;

/**
 * Implementa interpolación por splines cúbicos naturales.
 * Condiciones de frontera naturales: segunda derivada = 0 en los extremos.
 *
 * @param {number[]} xs - Arreglo de nodos x, finitos y estrictamente crecientes.
 * @param {number[]} ys - Arreglo de valores y correspondientes a cada x (finitos).
 * @param {number}   x  - Punto finito donde se desea interpolar.
 * @returns {Object} Objeto con la forma definida en contrato.js. Si x está fuera de
 *   [xs[0], xs[n-1]] se extrapola y se agrega una advertencia en `warnings`.
 * @throws {ErrorParametros} Si xs o ys no son arreglos, si xs.length < 3, si las
 *   longitudes no coinciden, si hay valores no finitos, si x no es finito o si xs
 *   no es estrictamente creciente.
 *
 * @example
 * const res = splineCubicoNatural([0, 1, 2], [0, 1, 4], 1.5);
 * // res.resultado ≈ 2.3125
 */
export declare function splineCubicoNatural(xs: number[], ys: number[], x: number): ResultadoNumerico<ValorResultado>;

/**
 * Evalúa el interpolante de Lagrange con la forma baricéntrica.
 *
 * Fórmula:
 * wᵢ = 1 / Πⱼ≠ᵢ (xᵢ − xⱼ)
 * P(x) = Σ (wᵢ · yᵢ / (x − xᵢ)) / Σ (wᵢ / (x − xᵢ))
 *
 * Si x coincide con un nodo se devuelve directamente su valor.
 *
 * @param {Object} opciones - Parámetros de configuración.
 * @param {number[]} opciones.nodos - Abscisas xᵢ finitas, distintas entre sí (al menos dos).
 * @param {number[]} opciones.valores - Ordenadas yᵢ finitas, de la misma longitud que nodos.
 * @param {number} opciones.x - Punto finito donde se evalúa el interpolante.
 * @returns {Object} Resultado del contrato de ChuspaNumeric. `iteraciones` es un
 *   arreglo con un registro por nodo: `{ i, xi, yi, peso }`.
 * @throws {ErrorParametros} Si los parámetros no son válidos, las longitudes no
 *   coinciden o hay nodos repetidos.
 * @throws {ErrorDivergencia} Si el resultado no es finito.
 *
 * @example
 * const res = lagrangeBaricentrica({ nodos: [0, 1, 2], valores: [0, 1, 4], x: 1.5 });
 * console.log(res.resultado); // 2.25
 */
export declare function lagrangeBaricentrica(opciones: {
  nodos: number[];
  valores: number[];
  x: number;
}): ResultadoNumerico<ValorResultado>;

// ---------------------------------------------------------------------------
// Integración y derivación numérica
// ---------------------------------------------------------------------------

/**
 * @fileoverview Implementación de la regla del trapecio para integración numérica.
 * Aproxima la integral definida de una función dividiendo el intervalo [a, b]
 * en n subintervalos iguales y sumando el área de los trapecios formados.
 */
/**
 * Calcula la integral definida de una función usando la regla del trapecio compuesta.
 *
 * Fórmula:
 * I ≈ (h / 2) · (f(x₀) + 2 · Σᵢ₌₁ⁿ⁻¹ f(xᵢ) + f(xₙ))
 * donde h = (b − a) / n
 *
 * Casos especiales:
 * - Si a === b, retorna 0.
 * - Si b < a, calcula la integral en [b, a] e invierte el signo.
 *
 * @param {Object} params - Parámetros de configuración.
 * @param {(x: number) => number} params.f - Función a integrar, con valores finitos.
 * @param {number} params.a - Límite de integración inicial, finito.
 * @param {number} params.b - Límite de integración final, finito.
 * @param {number} [params.n=100] - Número de subintervalos (entero >= 1).
 * @returns {Object} Resultado siguiendo el contrato de ChuspaNumeric.
 * @throws {ErrorParametros} Si los parámetros no son válidos.
 * @throws {ErrorNumerico} Si una evaluación o un valor del cálculo no es un número finito.
 *
 * @example
 * const res = trapecio({ f: x => x ** 2, a: 0, b: 1, n: 100 });
 * console.log(res.resultado); // ≈ 0.3333
 */
export declare function trapecio(params: {
  f: (x: number) => number;
  a: number;
  b: number;
  n?: number;
}): ResultadoNumerico<ValorResultado>;

/**
 * Regla de Simpson 1/3 para aproximacion de integrales.
 *
 * @param {Object} params Parametros del metodo.
 * @param {Function} params.f Funcion a integrar.
 * @param {number} params.a Extremo inferior.
 * @param {number} params.b Extremo superior.
 * @param {number} [params.n=100] Numero de subintervalos (par).
 * @returns {Object} Resultado siguiendo el contrato definido por crearResultado.
 * @throws {ErrorParametros} Si f no es funcion, [a, b] es invalido o n no es entero positivo y par.
 */
export declare function simpson13({ f, a, b, n }: {
  f: Function;
  a: number;
  b: number;
  n?: number;
}): ResultadoNumerico<ValorResultado>;

/**
 * Aproxima una integral definida usando la regla de Simpson 3/8.
 * Requiere que el número de subintervalos sea múltiplo de 3.
 *
 * @param {Object} opciones
 * @param {Function} opciones.f - Función que devuelve un número finito.
 * @param {number} opciones.a - Límite inferior finito.
 * @param {number} opciones.b - Límite superior finito, mayor que a.
 * @param {number} [opciones.n=99] - Entero positivo seguro y múltiplo de 3.
 * @returns {Object} Resultado estructurado de la integración.
 * @throws {ErrorParametros} Si los parámetros son inválidos.
 * @throws {ErrorDivergencia} Si el paso es cero o el cálculo produce un valor que no es un número finito.
 *
 * @example
 * const res = simpson38({ f: (x) => x ** 2, a: 0, b: 1, n: 9 });
 * // res.resultado ≈ 0.3333
 */
export declare function simpson38(opciones: {
  f: Function;
  a: number;
  b: number;
  n?: number;
}): ResultadoNumerico<ValorResultado>;

/**
 * Derivada numérica por diferencias finitas centradas:
 * f'(x) ≈ (f(x + h) - f(x - h)) / (2h).
 *
 * @param {Function} f - Función a derivar.
 * @param {number} x - Punto de evaluación (número finito).
 * @param {number} [h=1e-5] - Paso (número finito > 0).
 * @returns {number} Aproximación de f'(x). Se conserva el retorno numérico
 *   porque los tests existentes lo comprueban con toBeCloseTo (ver PR).
 * @throws {ErrorParametros} Si f no es función, x no es finito o h no es
 *   finito y positivo.
 */
export declare function derivative(f: Function, x: number, h?: number): number;

/**
 * Aproxima una integral definida usando la regla de Simpson 1/3 compuesta.
 * Aplica el método a n subintervalos para mayor precisión.
 * La fórmula es: h/3 * [f(x0) + 4f(x1) + 2f(x2) + ... + 4f(x_{n-1}) + f(xn)]
 *
 * @param {(x: number) => number} f - Función a integrar, con valores reales finitos.
 * @param {number} a - Extremo inferior finito del intervalo.
 * @param {number} b - Extremo superior finito, estrictamente mayor que a.
 * @param {number} n - Número de subintervalos (entero seguro, par y >= 2).
 * @returns {Object} Objeto con la forma definida en contrato.js.
 * @throws {ErrorParametros} Si alguno de los argumentos es inválido.
 * @throws {ErrorDivergencia} Si el paso es cero o el cálculo produce un valor no finito o no numérico.
 *
 * @example
 * const res = simpsonCompuesto(x => x**4, 0, 1, 4);
 * // res.resultado ≈ 0.2
 */
export declare function simpsonCompuesto(f: (x: number) => number, a: number, b: number, n: number): ResultadoNumerico<ValorResultado>;

/**
 * Aproxima una integral definida usando cuadratura adaptativa de Simpson.
 *
 * A diferencia de Simpson compuesto, este método no usa un número fijo de
 * subintervalos. En su lugar, compara la aproximación de Simpson sobre el
 * intervalo completo con la suma de las aproximaciones en las dos mitades.
 * Si la diferencia excede la tolerancia, subdivide recursivamente solo esa
 * región.
 *
 * Esto es útil para funciones con comportamiento no uniforme, como picos
 * localizados. Por ejemplo, para una gaussiana estrecha:
 *
 * const f = x => Math.exp(-1000 * (x - 0.5) ** 2);
 * const res = simpsonAdaptativo({ f, a: 0, b: 1, tolerancia: 1e-6 });
 *
 * @param {Object} opciones
 * @param {Function} opciones.f - Función a integrar.
 * @param {number} opciones.a - Extremo inferior del intervalo (finito, a < b).
 * @param {number} opciones.b - Extremo superior del intervalo (finito).
 * @param {number} [opciones.tolerancia=1e-6] - Tolerancia de error aceptada (finita y > 0).
 * @param {number} [opciones.profundidadMaxima=20] - Profundidad máxima de recursión (entero >= 0).
 * @param {number} [opciones.maxProfundidad] - Alias de profundidadMaxima, se mantiene por compatibilidad.
 *   Si se indican ambos, los dos se validan y maxProfundidad tiene prioridad.
 * @returns {Object} Objeto de crearResultado (contrato.js). `iteraciones` es un arreglo con un
 *   registro por subintervalo evaluado: { profundidad, a, b, medio, simpsonCompleto,
 *   simpsonIzquierdo, simpsonDerecho, errorEstimado, tolerancia, aceptado, terminoPorProfundidad }.
 *   `aceptado` es true solo si el subintervalo cumplió la tolerancia; `terminoPorProfundidad` es true
 *   si se detuvo por alcanzar la profundidad máxima sin cumplirla.
 *   `convergio` es false si se alcanzó la profundidad máxima (se agregan `warnings`).
 * @throws {ErrorParametros} Si las opciones, f, a, b, tolerancia, profundidadMaxima o maxProfundidad
 *   no son válidos, o si f devuelve un valor no numérico o no finito.
 * @throws {ErrorDivergencia} Si el resultado final no es finito.
 */
export declare function simpsonAdaptativo(opciones: {
  f: Function;
  a: number;
  b: number;
  tolerancia?: number;
  profundidadMaxima?: number;
  maxProfundidad?: number;
}): ResultadoNumerico<ValorResultado>;

/**
 * Integración numérica por el método de Romberg.
 *
 * @param {Object} opciones
 * @param {Function} opciones.f - Función a integrar (number -> number).
 * @param {number} opciones.a - Límite inferior (finito).
 * @param {number} opciones.b - Límite superior (finito, b > a).
 * @param {number} [opciones.nMax=10] - Máximo de filas de la tabla (entero >= 1).
 * @param {number} [opciones.tolerancia=1e-8] - Tolerancia de convergencia (> 0).
 * @returns {Object} Resultado estructurado (ver crearResultado).
 * @throws {ErrorParametros} Si opciones no es un objeto o algún parámetro es inválido.
 * @throws {ErrorDivergencia} Si el resultado no es finito.
 */
export declare function romberg(opciones: {
  f: Function;
  a: number;
  b: number;
  nMax?: number;
  tolerancia?: number;
}): ResultadoNumerico<ValorResultado>;

/**
 * @file monte_carlo.js
 * @description Integración numérica por el método de Monte Carlo.
 *
 * ## ¿Por qué Monte Carlo para integración?
 *
 * Los métodos de cuadratura clásicos (trapecio, Simpson, Gauss-Legendre)
 * funcionan bien para integrales de una sola variable, pero su costo
 * computacional crece **exponencialmente** con la dimensión del dominio:
 * para una cuadrícula de N puntos por dimensión, una integral d-dimensional
 * requiere N^d evaluaciones de f. Esto se conoce como la "maldición de la
 * dimensionalidad".
 *
 * Monte Carlo resuelve este problema usando muestreo aleatorio: evalúa f en N
 * puntos aleatorios dentro del dominio de integración y promedia los valores.
 * Su costo es O(N) independientemente de la dimensión — el mismo número de
 * muestras para d=1 que para d=100.
 *
 * ## Convergencia
 *
 * A diferencia de los métodos de cuadratura (que convergen como O(h^p) con
 * h el tamaño del paso y p el orden del método), Monte Carlo converge como
 * **O(1/√N)** — para duplicar la precisión hay que cuadruplicar el número de
 * muestras. Esto lo hace más lento que los métodos clásicos para integrales
 * 1D, pero es la única opción práctica para integrales de alta dimensión
 * (d ≥ 4) donde los métodos de cuadratura son computacionalmente inviables.
 *
 * ## Reproducibilidad
 *
 * Se incluye un PRNG (Generador de Números Pseudoaleatorios) con semilla
 * basado en el algoritmo mulberry32 (fuente: https://github.com/bryc/code/blob/master/jshash/PRNGs.md),
 * un PRNG de 32 bits con buen período y distribución uniforme. Con la misma
 * semilla, la función produce **exactamente el mismo resultado** en cualquier
 * entorno JavaScript, sin depender de Math.random().
 */
export declare function integracionMonteCarlo(f: Function, a: number, b: number, n?: number): Object;
export declare function integracionMonteCarlo(params: {
  f: Function;
  limitesInferiores: number[];
  limitesSuperiores: number[];
  nMuestras?: number;
  semilla?: number | null;
}): ResultadoNumerico<ValorResultado>;

/**
 * @fileoverview Implementación de la regla compuesta del punto medio.
 * Aproxima la integral definida dividiendo el intervalo en n subintervalos
 * iguales y sumando el área de los rectángulos de altura f(punto medio).
 */
/**
 * Calcula la integral definida de una función con la regla compuesta del punto medio.
 *
 * Fórmula:
 * I ≈ h · Σᵢ₌₁ⁿ f(a + (i − 1/2) · h)
 * donde h = (b − a) / n
 *
 * Si a > b, h es negativo y el resultado cambia de signo.
 *
 * @param {Object} params - Parámetros de configuración.
 * @param {Function} params.f - Función a integrar.
 * @param {number} params.a - Límite de integración inicial.
 * @param {number} params.b - Límite de integración final (distinto de a).
 * @param {number} [params.n=100] - Número de subintervalos.
 * @returns {Object} Resultado del contrato de ChuspaNumeric. `iteraciones` es un
 *   arreglo con un registro por subintervalo: `{ i, xi, fxi, area }`.
 * @throws {ErrorParametros} Si los parámetros no son válidos.
 * @throws {ErrorDominio} Si f devuelve un valor no numérico o no finito.
 * @throws {ErrorDivergencia} Si el cálculo desborda (área o resultado no finitos).
 *
 * @example
 * const res = puntoMedio({ f: x => x ** 2, a: 0, b: 1, n: 100 });
 * console.log(res.resultado); // ≈ 0.3333
 */
export declare function puntoMedio(params: {
  f: Function;
  a: number;
  b: number;
  n?: number;
}): ResultadoNumerico<ValorResultado>;

/**
 * Aproxima la integral de f en [a, b] con cuadratura de Gauss-Legendre.
 *
 * @param {Function} f - Función a integrar (recibe un número y devuelve un número finito).
 * @param {number} a - Límite inferior (finito).
 * @param {number} b - Límite superior (finito).
 * @param {number} puntos - Número de nodos: 2, 3, 4 o 5.
 * @returns {Object} Resultado estructurado creado con crearResultado. `iteraciones` es un
 *   arreglo con un registro por nodo: { nodo, peso, x, fx, aporte }.
 * @throws {ErrorParametros} Si f, a, b o puntos no son válidos.
 * @throws {ErrorDominio} Si f devuelve un valor no numérico o no finito en algún nodo.
 * @throws {ErrorDivergencia} Si el resultado final no es finito.
 */
export declare function gaussLegendre(f: Function, a: number, b: number, puntos: number): ResultadoNumerico<ValorResultado>;

// ---------------------------------------------------------------------------
// Ecuaciones diferenciales ordinarias (EDO)
// ---------------------------------------------------------------------------

/**
 * Resuelve una EDO y' = f(x, y) mediante el método de Euler.
 *
 * @param {Object} opciones - Parámetros del método.
 * @returns {Object} Resultado estructurado.
 * @throws {ErrorParametros} Si los parámetros o cálculos no son válidos.
 */
export declare function euler(opciones?: Object): ResultadoNumerico<ValorResultado>;

/**
 * Resuelve una EDO dy/dx = f(x, y) usando el método de Euler mejorado (Heun).
 * Promedia la pendiente al inicio y al final de cada paso para mayor precisión.
 *
 * @param {Object}   opciones        - Configuración del método.
 * @param {Function} opciones.f      - Función f(x, y) que devuelve una derivada finita.
 * @param {number}   opciones.x0     - Valor inicial de x.
 * @param {number}   opciones.y0     - Valor inicial de y.
 * @param {number}   opciones.h      - Paso nominal positivo. El último se ajusta a xFinal.
 * @param {number}   opciones.xFinal - Valor final de x (debe ser > x0).
 * @returns {Object} Objeto con la forma uniforme de resultados de ChuspaNumeric.
 * @throws {ErrorParametros} Si los parámetros son inválidos o el paso no permite recorrer el intervalo.
 * @throws {ErrorDivergencia} Si la derivada o algún valor calculado no es finito.
 */
export declare function eulerMejorado(opciones: {
  f: Function;
  x0: number;
  y0: number;
  h: number;
  xFinal: number;
}): ResultadoNumerico<ValorResultado>;

/**
 * Resuelve una EDO de primer orden usando Runge-Kutta de orden 4 (RK4).
 *
 * @param {Object} opciones
 * @param {Function} opciones.f Función f(x, y)
 * @param {number} opciones.x0 Valor inicial de x
 * @param {number} opciones.y0 Valor inicial de y
 * @param {number} opciones.h Tamaño del paso
 * @param {number} opciones.xFinal Valor final de x
 * @returns {Object} Resultado siguiendo el contrato definido por crearResultado
 *
 * @example
 * const res = rungeKutta4({
 *   f: (x, y) => y,
 *   x0: 0,
 *   y0: 1,
 *   h: 0.1,
 *   xFinal: 1
 * });
 */
export declare function rungeKutta4(opciones?: {
  f: Function;
  x0: number;
  y0: number;
  h: number;
  xFinal: number;
}): ResultadoNumerico<ValorResultado>;

/**
 * Método de Heun (RK2 predictor-corrector)
 */
export declare function metodHeun(f: any, y0: any, t0: any, tFinal: any, h: any): {
  t: any;
  y: any;
}[];

/**
 * Método del Punto Medio (RK2)
 */
export declare function metodoPuntoMedio(f: any, y0: any, t0: any, tFinal: any, h: any): {
  t: any;
  y: any;
}[];

// ---------------------------------------------------------------------------
// Ajuste y análisis
// ---------------------------------------------------------------------------

/**
 * Regresión lineal por mínimos cuadrados.
 * Ajusta una recta y = pendiente*x + intercepto a los datos (xs, ys).
 *
 * @param {number[]} xs - Array de valores independientes (al menos 2, números finitos, no todos iguales).
 * @param {number[]} ys - Array de valores dependientes (misma longitud que xs, números finitos).
 * @returns {Object} Objeto de resultado uniforme según el contrato de ChuspaNumeric:
 *   - `resultado`: { pendiente, intercepto, r2 }.
 *   - `convergio`: true (es un cálculo directo, sin iteraciones).
 *   - `mensaje`: descripción del resultado.
 *   - `meta`: { metodo: 'regresion-lineal', parametros: { n }, tiempo_ms }.
 *   Además conserva en el primer nivel los campos de siempre: m, b, pendiente,
 *   intercepto, r2, residuos, desviacionError y prediccion (función x => y).
 * @throws {ErrorParametros} Si xs o ys no son arrays, si hay menos de 2 puntos, si las
 *   longitudes no coinciden, si hay valores no finitos, si todos los xs son iguales o si
 *   el ajuste excede el rango numérico representable.
 *
 * @example
 * const { pendiente, intercepto, r2, prediccion } = regresionLineal([1,2,3], [2,4,6]);
 * // pendiente=2, intercepto=0, r2=1.0
 * prediccion(4); // 8
 */
export declare function regresionLineal(xs: number[], ys: number[]): ResultadoNumerico<ValorResultado>;

/**
 * Regresión polinomial por mínimos cuadrados de grado k.
 * Ajusta un polinomio de grado k a los datos (xs, ys) usando el método de
 * ecuaciones normales.
 *
 * @param {number[]} xs    - Array de valores independientes (números finitos, al menos grado+1 valores distintos).
 * @param {number[]} ys    - Array de valores dependientes (misma longitud que xs, números finitos).
 * @param {number}   grado - Grado del polinomio (entero >= 1).
 * @returns {Object} Objeto de resultado uniforme según el contrato de ChuspaNumeric:
 *   - `resultado`: { coeficientes, r2 }.
 *   - `convergio`: true (es un cálculo directo, sin iteraciones).
 *   - `mensaje`: descripción del resultado.
 *   - `meta`: { metodo: 'regresion-polinomial', parametros: { n, grado }, tiempo_ms }.
 *   Además conserva en el primer nivel los campos de siempre:
 *   - `coeficientes`: [a0, a1, ..., ak] donde y = a0 + a1*x + a2*x² + ...
 *   - `r2`: coeficiente de determinación.
 *   - `prediccion`: función (x) que evalúa el polinomio en x.
 * @throws {ErrorParametros} Si xs o ys no son arrays, si el grado no es válido, si los
 *   datos son insuficientes, si las longitudes no coinciden, si hay valores no finitos,
 *   si hay menos de grado+1 valores distintos en xs o si el ajuste excede el rango
 *   numérico representable.
 *
 * @example
 * const { coeficientes, prediccion } = regresionPolinomial([0,1,2,3], [1,3,9,19], 2);
 * prediccion(4); // valor estimado en x=4
 */
export declare function regresionPolinomial(xs: number[], ys: number[], grado: number): ResultadoNumerico<ValorResultado>;

/**
 * @file regresion_no_lineal.js
 * @description Regresión no lineal por mínimos cuadrados mediante el método
 * iterativo de Gauss-Newton.
 *
 * A diferencia de regresionLineal y regresionPolinomial (que solo cubren modelos
 * lineales en los parámetros), este método ajusta cualquier modelo no lineal
 * de la forma y = modelo(x, θ) donde θ es el vector de parámetros a estimar.
 *
 * El paso de actualización de parámetros en cada iteración resuelve el sistema
 * lineal J^T·J·Δθ = J^T·r usando `gauss` del módulo lineales/, en cumplimiento
 * con el criterio de reutilización de métodos existentes del proyecto.
 */
/**
 * Ajusta un modelo no lineal a datos mediante el método de Gauss-Newton.
 *
 * El método resuelve el problema de mínimos cuadrados no lineales:
 *   min_θ Σ [yi - modelo(xi, θ)]²
 *
 * En cada iteración k:
 *  1. Calcula el residuo r = y - f(x, θ_k)
 *  2. Construye el Jacobiano J (matriz de derivadas parciales)
 *  3. Resuelve el sistema lineal (J^T·J)·Δθ = J^T·r usando gauss()
 *  4. Actualiza θ_{k+1} = θ_k + Δθ
 *
 * @param {Object}   params
 * @param {number[][]} params.puntos - Array de pares [[x0,y0],[x1,y1],...].
 *   Debe tener al menos tantos puntos como parámetros.
 * @param {Function} params.modelo - Función (x, parametros) → y predicho.
 *   Recibe el valor escalar x y el array de parámetros actuales, devuelve el
 *   valor predicho del modelo en x.
 * @param {Function} params.jacobianoModelo - Función (x, parametros) → número[].
 *   Recibe el valor escalar x y el array de parámetros actuales; devuelve el
 *   array de derivadas parciales [∂f/∂θ₀, ∂f/∂θ₁, ...] evaluadas en (x, θ).
 * @param {number[]} params.parametrosIniciales - Estimación inicial del vector
 *   de parámetros θ₀. Su longitud determina el número de parámetros a ajustar.
 * @param {number}   [params.tolerancia=1e-6] - Criterio de parada: el método
 *   converge cuando la norma euclideana de Δθ cae por debajo de este valor.
 * @param {number}   [params.maxIter=100] - Número máximo de iteraciones.
 *
 * @returns {Object} Objeto de resultado uniforme según el contrato de ChuspaNumeric:
 *   - `resultado`: array de parámetros ajustados θ*, o null si no convergió.
 *   - `iteraciones`: historial con { n, parametros, normaResiduo, normaDelta } por paso.
 *   - `convergio`: true si la norma de Δθ cayó por debajo de tolerancia.
 *   - `mensaje`: descripción del resultado.
 *   - `meta.metodo`: 'gauss-newton'.
 *
 * @throws {ErrorParametros} Si los datos de entrada son inválidos: puntos que no son
 *   pares [x, y] de números finitos, parámetros iniciales no finitos, menos puntos que
 *   parámetros, tolerancia o maxIter fuera de rango, un jacobianoModelo que no devuelve
 *   una derivada por parámetro, o un modelo o jacobianoModelo que devuelve valores no
 *   finitos en alguna iteración.
 * @throws {ErrorDominio} Si el sistema J^T·J es singular (Jacobiano rank-deficiente) o
 *   el paso Δθ resultante no es finito.
 *
 * @example
 * // Ajustar y = a·e^(b·x) a datos de crecimiento exponencial
 * import { regresionNoLineal } from 'chuspanumeric/src/analisis/regresion_no_lineal.js';
 *
 * const puntos = [[0,2.1],[1,4.9],[2,10.8],[3,22.1],[4,47.3]];
 *
 * const modelo = (x, [a, b]) => a * Math.exp(b * x);
 * const jacobiano = (x, [a, b]) => [
 *   Math.exp(b * x),       // ∂f/∂a
 *   a * x * Math.exp(b * x), // ∂f/∂b
 * ];
 *
 * const resultado = regresionNoLineal({
 *   puntos,
 *   modelo,
 *   jacobianoModelo: jacobiano,
 *   parametrosIniciales: [1, 1],
 *   tolerancia: 1e-8,
 * });
 *
 * console.log(resultado.resultado); // [~2.0, ~0.776]
 * console.log(resultado.convergio); // true
 */
export declare function regresionNoLineal(params: {
  puntos: number[][];
  modelo: Function;
  jacobianoModelo: Function;
  parametrosIniciales: number[];
  tolerancia?: number;
  maxIter?: number;
}): ResultadoNumerico<ValorResultado>;

/**
 * Ajusta el modelo exponencial y = a · e^(b·x) por mínimos cuadrados sobre ln(y).
 *
 * @param x - Abscisas de los datos.
 * @param y - Ordenadas de los datos (positivas).
 * @returns Objeto de resultado cuyo `resultado` es `{ a, b }`.
 * @throws {ErrorParametros} Si los datos no son válidos o los parámetros exceden el rango representable.
 */
export declare function ajusteExponencial(x: number[], y: number[]): ResultadoNumerico<{ a: number; b: number }>;

/**
 * Ajusta el modelo potencial y = a · x^b por mínimos cuadrados sobre ln(x) y ln(y).
 *
 * @param x - Abscisas de los datos (positivas).
 * @param y - Ordenadas de los datos (positivas).
 * @returns Objeto de resultado cuyo `resultado` es `{ a, b }`.
 * @throws {ErrorParametros} Si los datos no son válidos o los parámetros exceden el rango representable.
 */
export declare function ajustePotencial(x: number[], y: number[]): ResultadoNumerico<{ a: number; b: number }>;

/**
 * Construye la tabla de diferencias finitas progresivas (hacia adelante) de una serie.
 *
 * La fila 0 es la serie original y la fila k contiene las diferencias de orden k.
 *
 * @param ys - Serie de valores (al menos 2 números finitos).
 * @returns Matriz triangular de diferencias progresivas.
 * @throws {ErrorParametros} Si ys no es un arreglo de al menos 2 números finitos.
 */
export declare function construirTablaAdelante(ys: number[]): number[][];

/**
 * Construye la tabla de diferencias finitas regresivas (hacia atrás) de una serie.
 *
 * La fila 0 es la serie original y la fila k contiene las diferencias de orden k.
 *
 * @param ys - Serie de valores (al menos 2 números finitos).
 * @returns Matriz triangular de diferencias regresivas.
 * @throws {ErrorParametros} Si ys no es un arreglo de al menos 2 números finitos.
 */
export declare function construirTablaAtras(ys: number[]): number[][];

/**
 * Genera la tabla de diferencias finitas de una serie de datos equiespaciados.
 *
 * El campo `resultado` es la matriz triangular de órdenes de diferencia: la fila 0
 * es la serie original y la fila k contiene las diferencias de orden k (n - k valores),
 * hasta el orden n - 1.
 *
 * @param {number[]} y - Valores de la serie (al menos 2, números finitos).
 * @param {string} [tipo='adelante'] - 'adelante' (progresivas) o 'atras' (regresivas).
 * @returns {Object} Objeto de resultado uniforme según el contrato de ChuspaNumeric:
 *   - `resultado`: matriz triangular de diferencias finitas (number[][]).
 *   - `convergio`: true (es un cálculo directo, sin iteraciones).
 *   - `mensaje`: descripción del resultado.
 *   - `meta.metodo`: 'tabla-diferencias-adelante' o 'tabla-diferencias-atras'.
 *   - `meta.parametros`: { tipo, n, ordenMaximo }.
 * @throws {ErrorParametros} Si y no es válido, tipo no es 'adelante' ni 'atras', o
 *   alguna diferencia desborda el rango numérico (deja de ser finita).
 *
 * @example
 * generarTablaDiferencias([1, 4, 9, 16]).resultado;
 * // [[1, 4, 9, 16], [3, 5, 7], [2, 2], [0]]
 */
export declare function generarTablaDiferencias(y: number[], tipo?: string): ResultadoNumerico<ValorResultado>;

/**
 * Da formato de texto a una tabla de diferencias: una fila por línea y los valores
 * separados por tabuladores.
 *
 * @param tabla - Arreglo no vacío de filas de números finitos.
 * @returns Texto de la tabla (por ejemplo "1\t4\t9\n3\t5\n2").
 * @throws {ErrorParametros} Si tabla no es un arreglo no vacío de filas numéricas finitas.
 */
export declare function formatearTabla(tabla: number[][]): string;

// ---------------------------------------------------------------------------
// Diferencias finitas y Richardson
// ---------------------------------------------------------------------------

/**
 * Calcula la primera derivada mediante diferencias centradas.
 *
 * Fórmula:
 * f'(x) ≈ (f(x+h) - f(x-h)) / (2h)
 *
 * @returns {Object} Resultado estructurado de ChuspaNumeric.
 */
export declare function diferenciaCentrada(f: any, x: any, h?: number): ResultadoNumerico<ValorResultado>;

/**
 * Calcula la segunda derivada mediante diferencias centradas.
 *
 * Fórmula:
 * f''(x) ≈ (f(x+h) - 2f(x) + f(x-h)) / h²
 *
 * @returns {Object} Resultado estructurado de ChuspaNumeric.
 */
export declare function diferenciaCentradaSegundaDerivada(f: any, x: any, h?: number): ResultadoNumerico<ValorResultado>;

/**
 * Calcula la derivada numérica usando diferencias finitas hacia adelante.
 *
 * Fórmula:
 * f'(x) ≈ (f(x + h) - f(x)) / h
 *
 * @param {Function} f Función a derivar.
 * @param {number} x Punto donde se evalúa la derivada.
 * @param {number} h Paso de aproximación (finito y distinto de 0).
 * @returns {number} Aproximación de la derivada. Si f produce un desbordamiento,
 * se devuelve Infinity o NaN sin lanzar error (comportamiento original conservado).
 *
 * @throws {ErrorParametros} Si f no es una función, si x o h no son números
 * finitos, o si h es igual a 0. Los mensajes llevan el prefijo
 * "ChuspaNumeric.diferenciasAdelanteGrado1:" e indican esperado y recibido.
 *
 * @example
 * const resultado = diferenciasAdelanteGrado1(x => x ** 2, 2, 0.001);
 * console.log(resultado);
 */
export declare function diferenciasAdelanteGrado1(f: Function, x: number, h: number): number;

/**
 * Calcula la derivada numérica usando la fórmula de tres puntos de
 * diferencias finitas hacia adelante, con error de orden O(h²).
 *
 * Fórmula:
 * f'(x) ≈ (-3·f(x) + 4·f(x + h) - f(x + 2h)) / (2h)
 *
 * @param {Function} f Función a derivar.
 * @param {number} x Punto donde se evalúa la derivada.
 * @param {number} h Paso de aproximación (finito y distinto de 0).
 * @returns {number} Aproximación de la derivada. Si f produce un desbordamiento,
 * se devuelve Infinity o NaN sin lanzar error (comportamiento original conservado).
 *
 * @throws {ErrorParametros} Si f no es una función, si x o h no son números
 * finitos, o si h es igual a 0. Los mensajes llevan el prefijo
 * "ChuspaNumeric.derivadaAdelanteOrden2:" e indican esperado y recibido.
 *
 * @example
 * const resultado = derivadaAdelanteOrden2(x => x ** 3, 2, 0.001);
 * console.log(resultado); // ≈ 12
 */
export declare function derivadaAdelanteOrden2(f: Function, x: number, h: number): number;

/**
 * @fileoverview Derivación numérica por diferencias finitas hacia atrás.
 * Incluye la fórmula de dos puntos (orden 1) y la de tres puntos (orden 2).
 */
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
export declare function diferenciasAtrasGrado1(f: Function, x: number, h: number): ResultadoNumerico<ValorResultado>;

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
export declare function derivadaAtrasOrden2(f: Function, x: number, h: number): ResultadoNumerico<ValorResultado>;

/**
 * @fileoverview Primera derivada por diferencias centradas con extrapolación
 * de Richardson. Combina estimaciones con pasos h y h/2 para cancelar el
 * término de error O(h²) de la fórmula centrada.
 */
/**
 * Estima la primera derivada de f en x con extrapolación de Richardson.
 *
 * Fórmula:
 * R(h) = (4 · D(h / 2) - D(h)) / 3
 *
 * @param {Object} params - Parámetros de configuración.
 * @param {Function} params.f - Función a derivar.
 * @param {number} params.x - Punto donde se estima la derivada.
 * @param {number} [params.h=0.1] - Paso inicial.
 * @param {number} [params.tolerancia=1e-8] - Diferencia máxima entre estimaciones.
 * @param {number} [params.maxIter=10] - Número máximo de refinamientos.
 * @returns {Object} Resultado estructurado de ChuspaNumeric.
 * @throws {ErrorParametros} Si los parámetros o resultados no son válidos.
 */
export declare function derivadaRichardson(params?: {
  f: Function;
  x: number;
  h?: number;
  tolerancia?: number;
  maxIter?: number;
}): ResultadoNumerico<ValorResultado>;

// ---------------------------------------------------------------------------
// Operaciones y normas matriciales
// ---------------------------------------------------------------------------

/**
 * Calcula el determinante de una matriz 3x3 mediante la regla de Sarrus.
 *
 * @param {number[][]} A - Matriz 3x3 de números finitos.
 * @returns {Object} Resultado uniforme del contrato de ChuspaNumeric:
 *   `resultado` es el determinante, `convergio` es true (cálculo directo)
 *   y `meta.metodo` es 'sarrus'.
 * @throws {ErrorParametros} Si A no es una matriz 3x3 de números finitos.
 */
export declare function determinanteSarrus(A: number[][]): ResultadoNumerico<ValorResultado>;

/**
 * Norma euclideana de un vector.
 * ||v|| = sqrt(sum(v_i^2))
 *
 * @param {number[]} v - Vector de números finitos, no vacío.
 * @returns {Object} Resultado uniforme del contrato de ChuspaNumeric:
 *   `resultado` es la norma, `convergio` es true (cálculo directo) y
 *   `meta.metodo` es 'norma-euclideana'.
 * @throws {ErrorParametros} Si v no es un vector no vacío de números finitos.
 */
export declare function normaEuclideana(v: number[]): ResultadoNumerico<ValorResultado>;

/**
 * Norma infinita de un vector.
 * max(|v_i|)
 *
 * @param {number[]} v - Vector de números finitos, no vacío.
 * @returns {Object} Resultado uniforme del contrato de ChuspaNumeric:
 *   `resultado` es la norma, `convergio` es true (cálculo directo) y
 *   `meta.metodo` es 'norma-infinita'.
 * @throws {ErrorParametros} Si v no es un vector no vacío de números finitos.
 */
export declare function normaInfinita(v: number[]): ResultadoNumerico<ValorResultado>;

/**
 * Norma de Frobenius de una matriz.
 * sqrt(sum(a_ij^2))
 *
 * @param {number[][]} A - Matriz de números finitos, no vacía.
 * @returns {Object} Resultado uniforme del contrato de ChuspaNumeric:
 *   `resultado` es la norma, `convergio` es true (cálculo directo) y
 *   `meta.metodo` es 'norma-frobenius'.
 * @throws {ErrorParametros} Si A no es una matriz válida.
 */
export declare function normaFrobenius(A: number[][]): ResultadoNumerico<ValorResultado>;

/**
 * Norma 1 de una matriz (máxima suma de columnas en valor absoluto).
 * max_j(sum_i |a_ij|)
 *
 * @param {number[][]} A - Matriz
 * @returns {Object} Resultado uniforme del contrato de ChuspaNumeric:
 *   `resultado` es la norma 1, `convergio` es true (cálculo directo) y
 *   `meta.metodo` es 'norma-1-matriz'.
 * @throws {ErrorParametros} Si la matriz no es válida
 *
 * @example
 * norma1Matriz([[1, -2], [-3, 4]]).resultado // 6
 */
export declare function norma1Matriz(A: number[][]): ResultadoNumerico<ValorResultado>;

/**
 * Norma infinito de una matriz (máxima suma de filas en valor absoluto).
 * max_i(sum_j |a_ij|)
 *
 * @param {number[][]} A - Matriz
 * @returns {Object} Resultado uniforme del contrato de ChuspaNumeric:
 *   `resultado` es la norma infinito, `convergio` es true (cálculo directo) y
 *   `meta.metodo` es 'norma-infinita-matriz'.
 * @throws {ErrorParametros} Si la matriz no es válida
 *
 * @example
 * normaInfinitaMatriz([[1, -2], [-3, 4]]).resultado // 7
 */
export declare function normaInfinitaMatriz(A: number[][]): ResultadoNumerico<ValorResultado>;

/**
 * Suma dos matrices de las mismas dimensiones (A + B).
 *
 * @param A - Primera matriz.
 * @param B - Segunda matriz, de las mismas dimensiones que A.
 * @returns Objeto de resultado cuyo `resultado` es la matriz suma.
 * @throws {ErrorParametros} Si A o B no son matrices numéricas válidas o sus dimensiones difieren.
 */
export declare function sumaMatrices(A: number[][], B: number[][]): ResultadoNumerico<number[][]>;

/**
 * Resta dos matrices de las mismas dimensiones (A - B).
 *
 * @param A - Matriz minuendo.
 * @param B - Matriz sustraendo, de las mismas dimensiones que A.
 * @returns Objeto de resultado cuyo `resultado` es la matriz diferencia.
 * @throws {ErrorParametros} Si A o B no son matrices numéricas válidas o sus dimensiones difieren.
 */
export declare function restaMatrices(A: number[][], B: number[][]): ResultadoNumerico<number[][]>;

/**
 * Multiplica dos matrices (A · B).
 *
 * @param A - Matriz de m x n.
 * @param B - Matriz de n x p (sus filas deben igualar las columnas de A).
 * @returns Objeto de resultado cuyo `resultado` es la matriz producto (m x p).
 * @throws {ErrorParametros} Si A o B no son válidas o sus dimensiones son incompatibles.
 */
export declare function multiplicarMatrices(A: number[][], B: number[][]): ResultadoNumerico<number[][]>;

/**
 * Calcula la transpuesta de una matriz.
 *
 * @param A - Matriz de m x n.
 * @returns Objeto de resultado cuyo `resultado` es la matriz transpuesta (n x m).
 * @throws {ErrorParametros} Si A no es una matriz numérica válida.
 */
export declare function transpuesta(A: number[][]): ResultadoNumerico<number[][]>;

/**
 * Multiplica cada elemento de una matriz por un escalar.
 *
 * @param escalar - Número finito.
 * @param A - Matriz a escalar.
 * @returns Objeto de resultado cuyo `resultado` es la matriz escalada.
 * @throws {ErrorParametros} Si escalar no es un número finito o A no es una matriz válida.
 */
export declare function multiplicarEscalar(escalar: number, A: number[][]): ResultadoNumerico<number[][]>;

/**
 * Calcula la traza (suma de la diagonal principal) de una matriz cuadrada.
 *
 * @param A - Matriz cuadrada.
 * @returns Objeto de resultado cuyo `resultado` es la traza.
 * @throws {ErrorParametros} Si A no es una matriz válida o no es cuadrada.
 */
export declare function trazaMatriz(A: number[][]): ResultadoNumerico<number>;

/**
 * Eleva una matriz cuadrada a una potencia entera no negativa (A^n).
 *
 * @param A - Matriz cuadrada.
 * @param n - Exponente entero mayor o igual a 0 (con un máximo definido por la librería).
 * @returns Objeto de resultado cuyo `resultado` es la matriz A^n.
 * @throws {ErrorParametros} Si A no es cuadrada, o si n no es un entero válido o excede el máximo.
 */
export declare function potenciaMatriz(A: number[][], n: number): ResultadoNumerico<number[][]>;

/**
 * Calcula el rango de una matriz mediante eliminación gaussiana.
 *
 * @param {Object} params
 * @param {number[][]} params.A - Matriz de m filas por n columnas (puede ser rectangular).
 * @returns {object} Resultado estructurado: resultado (rango de la matriz),
 *   iteraciones, convergio y meta con metodo, parametros y tiempo_ms.
 * @throws {ErrorParametros} Si los parámetros no son un objeto o A no es una
 *   matriz rectangular válida con valores finitos.
 */
export declare function calcularRango(parametros: any): object;

/**
 * Calcula el número de condición de una matriz.
 *
 * cond(A) = ||A|| * ||A^-1||
 *
 * @param {number[][]} A Matriz original (cuadrada, valores finitos)
 * @param {number[][]} inversaA Matriz inversa de A (mismas dimensiones que A)
 * @returns {object} Resultado estructurado: resultado (número de condición),
 *   iteraciones, convergio y meta con metodo, parametros y tiempo_ms
 * @throws {ErrorParametros} Si las entradas no son matrices cuadradas válidas,
 *   tienen valores no finitos o dimensiones incompatibles
 */
export declare function calcularNumeroCondicion(A: number[][], inversaA: number[][]): object;

// ---------------------------------------------------------------------------
// Polinomios
// ---------------------------------------------------------------------------

/**
 * Evalúa un polinomio en un punto x usando el esquema de Horner.
 * Es más eficiente y numéricamente estable que la evaluación directa.
 *
 * El esquema aplicado es:
 *   b_n = a_n
 *   b_k = a_k + x * b_{k+1}
 *
 * @param {number[]} coeficientes - Coeficientes del polinomio, donde
 *   coeficientes[0] corresponde al término de mayor grado.
 *   Ejemplo: [1, -3, 2] representa x² - 3x + 2.
 * @param {number} x - Punto en el que se evalúa el polinomio.
 * @returns {number} Valor del polinomio evaluado en x.
 * @throws {ErrorParametros} Si coeficientes está vacío o no es un array, si x no es un
 *   número finito o si algún coeficiente no es un número finito.
 *
 * @example
 * evaluarHorner([1, -3, 2], 2); // 0  (raíces en 1 y 2)
 * evaluarHorner([1], 5);        // 1  (polinomio constante)
 */
export declare function evaluarHorner(coeficientes: number[], x: number): number;

// ---------------------------------------------------------------------------
// Estadística descriptiva
// ---------------------------------------------------------------------------

/**
 * Módulo de estadística descriptiva básica.
 *
 * Proporciona funciones para el análisis de medidas estadísticas,
 * incluyendo medidas de tendencia central y dispersión. Puede utilizarse
 * de forma independiente o en métodos estocásticos (ej. Monte Carlo).
 *
 * @module utils/estadistica
 */
/**
 * Calcula la media aritmética de un conjunto de datos.
 *
 * @param {number[]} datos - Array no vacío de números finitos.
 * @returns {number} La media aritmética del conjunto de datos.
 * @throws {Error} Si los datos no son un array válido o están vacíos.
 *
 * @example
 * media([1, 2, 3, 4, 5]) // 3
 * media([10, 20, 30]) // 20
 */
export declare function media(datos: number[]): number;

/**
 * Calcula la varianza de un conjunto de datos.
 *
 * @param {number[]} datos - Array no vacío de números finitos.
 * @param {boolean} [poblacional=false] - Indica el tipo de varianza:
 *   true para poblacional (divisor n) y false para muestral (divisor n - 1).
 * @returns {number} La varianza poblacional o muestral, según el parámetro indicado.
 * @throws {Error} Si los datos no son válidos o si se solicita varianza muestral con menos de dos elementos.
 *
 * @example
 * varianza([1, 2, 3, 4, 5]) // 2.5 (muestral)
 * varianza([1, 2, 3, 4, 5], true) // 2 (poblacional)
 */
export declare function varianza(datos: number[], poblacional?: boolean): number;

/**
 * Calcula la desviación estándar de un conjunto de datos.
 *
 * @param {number[]} datos - Array no vacío de números finitos.
 * @param {boolean} [poblacional=false] - Indica el tipo de desviación estándar:
 *   true para poblacional y false para muestral.
 * @returns {number} La desviación estándar poblacional o muestral.
 * @throws {Error} Si los datos no son válidos o si se solicita el cálculo muestral con menos de dos elementos.
 *
 * @example
 * desviacionEstandar([1, 2, 3, 4, 5]) // ≈ 1.581 (muestral)
 * desviacionEstandar([1, 2, 3, 4, 5], true) // ≈ 1.414 (poblacional)
 */
export declare function desviacionEstandar(datos: number[], poblacional?: boolean): number;

/**
 * Calcula la mediana de un conjunto de datos.
 *
 * Los datos se ordenan internamente sin modificar el array original.
 * Si la cantidad de elementos es par, devuelve el promedio de los dos
 * valores centrales.
 *
 * @param {number[]} datos - Array no vacío de números finitos.
 * @returns {number} La mediana del conjunto de datos.
 * @throws {Error} Si los datos no son un array válido o están vacíos.
 *
 * @example
 * mediana([1, 2, 3, 4, 5]) // 3
 * mediana([1, 2, 3, 4]) // 2.5
 * mediana([5, 2, 1, 3, 4]) // 3
 */
export declare function mediana(datos: number[]): number;

// ---------------------------------------------------------------------------
// Generadores de matrices de prueba
// ---------------------------------------------------------------------------

/**
 * @fileoverview Generadores de matrices de prueba con propiedades matematicas garantizadas.
 * Utiles para tests, ejemplos y validacion de metodos numericos.
 */
/**
 * Crea una matriz identidad de tamano n*n.
 * @param {number} n - Dimension de la matriz (entero positivo).
 * @returns {number[][]} Matriz identidad I_n.
 * @throws {ErrorDominio} Si n no es un entero positivo.
 */
export declare function matrizIdentidad(n: number): number[][];

/**
 * Crea una matriz de Hilbert de tamano n*n.
 * Clasico ejemplo de matriz mal condicionada.
 * H[i][j] = 1 / (i + j + 1)
 *
 * @param {number} n - Dimension de la matriz (entero positivo).
 * @returns {number[][]} Matriz de Hilbert.
 * @throws {ErrorDominio} Si n no es un entero positivo.
 */
export declare function matrizHilbert(n: number): number[][];

/**
 * Crea una matriz aleatoria diagonalmente dominante de tamano n*n.
 * Util para garantizar convergencia de Jacobi y Gauss-Seidel.
 *
 * @param {number} n - Dimension de la matriz (entero positivo).
 * @param {number|null} [semilla=null] - Semilla para reproducibilidad.
 * @returns {number[][]} Matriz diagonalmente dominante.
 * @throws {ErrorDominio} Si n no es un entero positivo.
 */
export declare function matrizDiagonalDominante(n: number, semilla?: number | null): number[][];

/**
 * Crea una matriz simetrica definida positiva de tamano n*n.
 * Util para Cholesky (requiere A = A^T y x^T A x > 0).
 * Construida como A = B^T * B + n * I, garantizando definida positiva.
 *
 * @param {number} n - Dimension de la matriz (entero positivo).
 * @param {number|null} [semilla=null] - Semilla para reproducibilidad.
 * @returns {number[][]} Matriz simetrica definida positiva.
 * @throws {ErrorDominio} Si n no es un entero positivo.
 */
export declare function matrizSimetricaDefinidaPositiva(n: number, semilla?: number | null): number[][];

/**
 * Verifica si una matriz es diagonalmente dominante.
 * @param {number[][]} A - Matriz que se desea verificar.
 * @returns {boolean} true si la matriz es diagonalmente dominante;
 * false en caso contrario.
 */
export declare function esDiagonalDominante(A: number[][]): boolean;

/**
 * Verifica si una matriz es simetrica.
 * @param {number[][]} A - Matriz que se desea verificar.
 * @returns {boolean} true si la matriz es simetrica;
 * false en caso contrario.
 */
export declare function esSimetrica(A: number[][]): boolean;

// ---------------------------------------------------------------------------
// Utilidades (unidades, complejos, vectores, exportación y PRNG)
// ---------------------------------------------------------------------------

/**
 * @file unidades.js
 * @description Utilidades de conversión de unidades físicas para aplicaciones
 * de ingeniería. Cubre 4 categorías iniciales: longitud, temperatura, presión
 * y energía.
 *
 * El diseño usa una tabla de factores de conversión hacia una unidad base por
 * categoría (metro, kelvin, pascal, julio), lo que permite agregar nuevas
 * unidades fácilmente sin tocar la función de conversión.
 *
 * Para agregar una nueva unidad a una categoría existente, agregar una entrada
 * al objeto correspondiente en FACTORES con su factor de conversión a la unidad
 * base. Para agregar una nueva categoría, agregar una nueva función conversora
 * siguiendo el mismo patrón.
 */
/**
 * Convierte una longitud de una unidad a otra.
 *
 * Unidades soportadas: `m`, `km`, `cm`, `mm`, `ft`, `in`, `yd`, `mi`.
 *
 * @param {number} valor - Valor numérico a convertir.
 * @param {string} desde - Unidad de origen.
 * @param {string} hasta - Unidad de destino.
 * @returns {number} Valor convertido en las unidades de destino.
 * @throws {ErrorParametros} Si el valor no es un número finito o las unidades
 *   no están soportadas.
 *
 * @example
 * convertirLongitud(1, 'ft', 'm');   // 0.3048
 * convertirLongitud(1, 'm', 'ft');   // 3.2808398950131235
 * convertirLongitud(1, 'mi', 'km');  // 1.609344
 */
export declare function convertirLongitud(valor: number, desde: string, hasta: string): number;

/**
 * Convierte una temperatura de una escala a otra.
 *
 * Escalas soportadas: `C` (Celsius), `F` (Fahrenheit), `K` (Kelvin).
 *
 * Las conversiones de temperatura no son lineales simples (involucran un
 * desplazamiento además del factor), por lo que se implementan explícitamente
 * en lugar de usar la tabla de factores.
 *
 * @param {number} valor - Valor numérico a convertir.
 * @param {string} desde - Escala de origen: `'C'`, `'F'` o `'K'`.
 * @param {string} hasta - Escala de destino: `'C'`, `'F'` o `'K'`.
 * @returns {number} Valor convertido en la escala de destino.
 * @throws {ErrorParametros} Si el valor no es un número finito, las escalas no
 *   están soportadas, o el valor resulta en una temperatura por debajo del
 *   cero absoluto en la escala de destino.
 *
 * @example
 * convertirTemperatura(100, 'C', 'F');  // 212
 * convertirTemperatura(32, 'F', 'C');   //   0
 * convertirTemperatura(0, 'C', 'K');    // 273.15
 * convertirTemperatura(300, 'K', 'C'); //  26.85
 */
export declare function convertirTemperatura(valor: number, desde: string, hasta: string): number;

/**
 * Convierte una presión de una unidad a otra.
 *
 * Unidades soportadas: `Pa`, `kPa`, `MPa`, `bar`, `atm`, `psi`, `mmHg`, `torr`.
 *
 * @param {number} valor - Valor numérico a convertir. Debe ser ≥ 0 (no existe
 *   presión negativa en términos absolutos, aunque se acepta para presiones
 *   manométricas relativas).
 * @param {string} desde - Unidad de origen.
 * @param {string} hasta - Unidad de destino.
 * @returns {number} Valor convertido en las unidades de destino.
 * @throws {ErrorParametros} Si el valor no es un número finito o las unidades
 *   no están soportadas.
 *
 * @example
 * convertirPresion(1, 'atm', 'Pa');   // 101325
 * convertirPresion(1, 'atm', 'psi');  // 14.695948775513449
 * convertirPresion(101325, 'Pa', 'bar'); // 1.01325
 */
export declare function convertirPresion(valor: number, desde: string, hasta: string): number;

/**
 * Convierte una energía de una unidad a otra.
 *
 * Unidades soportadas: `J`, `kJ`, `MJ`, `cal`, `kcal`, `kWh`, `Wh`, `eV`, `BTU`.
 *
 * @param {number} valor - Valor numérico a convertir.
 * @param {string} desde - Unidad de origen.
 * @param {string} hasta - Unidad de destino.
 * @returns {number} Valor convertido en las unidades de destino.
 * @throws {ErrorParametros} Si el valor no es un número finito o las unidades
 *   no están soportadas.
 *
 * @example
 * convertirEnergia(1, 'kWh', 'J');    // 3600000
 * convertirEnergia(1, 'kcal', 'J');   // 4184
 * convertirEnergia(1, 'BTU', 'kJ');   // 1.05505585262
 */
export declare function convertirEnergia(valor: number, desde: string, hasta: string): number;

/**
 * Devuelve las unidades disponibles para cada categoría.
 *
 * Útil para validar dinámicamente qué unidades acepta cada función antes
 * de llamarla, o para construir menús de selección en una interfaz de usuario.
 *
 * @returns {{ longitud: string[], temperatura: string[], presion: string[], energia: string[] }}
 *   Objeto con la lista de unidades soportadas de cada categoría.
 *
 * @example
 * const { longitud } = unidadesDisponibles();
 * console.log(longitud); // ['m', 'km', 'cm', 'mm', 'ft', 'in', 'yd', 'mi']
 */
export declare function unidadesDisponibles(): {
  longitud: string[];
  temperatura: string[];
  presion: string[];
  energia: string[];
};

/**
 * @file numeros_complejos.js
 * @description Utilidades básicas para operar con números complejos en ChuspaNumeric.
 *
 * Un número complejo se representa como un objeto plano { re, im } donde:
 * - `re` es la parte real (número)
 * - `im` es la parte imaginaria (número)
 *
 * Por ejemplo, el número complejo 3 + 4i se representa como { re: 3, im: 4 }.
 * Un número real puro n se representa como { re: n, im: 0 }.
 * La unidad imaginaria i se representa como { re: 0, im: 1 }.
 *
 * ## Motivación
 *
 * El método de Müller (`src/no-lineales/muller.js`) puede encontrar raíces
 * complejas de polinomios, pero en su implementación actual usa
 * `Math.abs(discriminante)` cuando el discriminante es negativo, devolviendo
 * solo la parte real de la raíz compleja y perdiendo la parte imaginaria.
 * Extender muller.js para retornar números complejos correctamente requeriría
 * cambiar el tipo de `resultado` de `number` a `{ re, im }`, lo que rompe el
 * contrato actual del método. Esa extensión queda como trabajo futuro (ver
 * issue de seguimiento en el repositorio).
 *
 * Este módulo provee las utilidades de aritmética compleja necesarias para
 * cuando esa extensión se implemente, y para cualquier otro uso en el proyecto
 * que requiera aritmética compleja.
 */
/**
 * Suma dos números complejos: (a + bi) + (c + di) = (a+c) + (b+d)i
 *
 * @param {{ re: number, im: number }} z1 - Primer operando.
 * @param {{ re: number, im: number }} z2 - Segundo operando.
 * @returns {{ re: number, im: number }} La suma z1 + z2.
 * @throws {ErrorParametros} Si algún operando no es un complejo válido.
 *
 * @example
 * sumaComplejos({ re: 3, im: 2 }, { re: 1, im: -5 });
 * // { re: 4, im: -3 }
 *
 * sumaComplejos({ re: 0, im: 1 }, { re: 0, im: 1 });
 * // { re: 0, im: 2 }  (i + i = 2i)
 */
export declare function sumaComplejos(z1: {
  re: number;
  im: number;
}, z2: {
  re: number;
  im: number;
}): {
  re: number;
  im: number;
};

/**
 * Multiplica dos números complejos:
 * (a + bi)(c + di) = (ac - bd) + (ad + bc)i
 *
 * @param {{ re: number, im: number }} z1 - Primer operando.
 * @param {{ re: number, im: number }} z2 - Segundo operando.
 * @returns {{ re: number, im: number }} El producto z1 · z2.
 * @throws {ErrorParametros} Si algún operando no es un complejo válido.
 *
 * @example
 * productoComplejos({ re: 0, im: 1 }, { re: 0, im: 1 });
 * // { re: -1, im: 0 }  (i · i = -1)
 *
 * productoComplejos({ re: 3, im: 2 }, { re: 1, im: -1 });
 * // { re: 5, im: 1 }
 */
export declare function productoComplejos(z1: {
  re: number;
  im: number;
}, z2: {
  re: number;
  im: number;
}): {
  re: number;
  im: number;
};

/**
 * Calcula el módulo (valor absoluto) de un número complejo:
 * |a + bi| = sqrt(a² + b²)
 *
 * @param {{ re: number, im: number }} z - El número complejo.
 * @returns {number} El módulo de z (siempre ≥ 0).
 * @throws {ErrorParametros} Si z no es un complejo válido.
 *
 * @example
 * moduloComplejo({ re: 3, im: 4 });  // 5
 * moduloComplejo({ re: 1, im: 0 });  // 1
 * moduloComplejo({ re: 0, im: 1 });  // 1
 * moduloComplejo({ re: 0, im: 0 });  // 0
 */
export declare function moduloComplejo(z: {
  re: number;
  im: number;
}): number;

/**
 * Calcula el conjugado de un número complejo:
 * conj(a + bi) = a - bi
 *
 * @param {{ re: number, im: number }} z - El número complejo.
 * @returns {{ re: number, im: number }} El conjugado de z.
 * @throws {ErrorParametros} Si z no es un complejo válido.
 *
 * @example
 * conjugadoComplejo({ re: 3, im: 4 });   // { re: 3, im: -4 }
 * conjugadoComplejo({ re: 5, im: 0 });   // { re: 5, im: 0 }
 * conjugadoComplejo({ re: 0, im: -2 });  // { re: 0, im: 2 }
 */
export declare function conjugadoComplejo(z: {
  re: number;
  im: number;
}): {
  re: number;
  im: number;
};

/**
 * Divide dos números complejos:
 * (a + bi) / (c + di) = [(ac + bd) + (bc - ad)i] / (c² + d²)
 *
 * La división se implementa multiplicando numerador y denominador por el
 * conjugado del denominador, lo que garantiza un denominador real.
 *
 * @param {{ re: number, im: number }} z1 - Numerador.
 * @param {{ re: number, im: number }} z2 - Denominador.
 * @returns {{ re: number, im: number }} El cociente z1 / z2.
 * @throws {ErrorParametros} Si algún operando no es un complejo válido.
 * @throws {ErrorParametros} Si z2 es el complejo cero (módulo = 0).
 *
 * @example
 * divisionComplejos({ re: 1, im: 0 }, { re: 0, im: 1 });
 * // { re: 0, im: -1 }  (1 / i = -i)
 *
 * divisionComplejos({ re: 4, im: 2 }, { re: 3, im: -1 });
 * // { re: 1, im: 1 }
 */
export declare function divisionComplejos(z1: {
  re: number;
  im: number;
}, z2: {
  re: number;
  im: number;
}): {
  re: number;
  im: number;
};

/**
 * exportar_markdown.js
 * ChuspaNumeric — Librería de Métodos Numéricos
 *
 * Genera un reporte en formato Markdown a partir del resultado
 * de cualquier método numérico de ChuspaNumeric, listo para pegar en
 * un PR, informe o entrega académica.
 */
/**
 * Genera un reporte Markdown estructurado a partir del resultado
 * de un método numérico de ChuspaNumeric.
 *
 * @param {Object} resultado              - Objeto resultado siguiendo el contrato de ChuspaNumeric.
 * @param {*}      resultado.resultado    - Valor o vector solución.
 * @param {Array}  resultado.iteraciones  - Historial de iteraciones.
 * @param {boolean} resultado.convergio   - Indica si el método convergió.
 * @param {string}  resultado.mensaje     - Mensaje informativo.
 * @param {Object}  resultado.meta        - Metadatos (metodo, parametros, tiempo_ms).
 * @param {Object}  [opciones={}]         - Opciones de configuración.
 * @param {string}  [opciones.titulo]     - Título del reporte. Por defecto usa meta.metodo.
 * @returns {string} Documento Markdown completo.
 * @throws {Error} Si resultado no es un objeto válido.
 *
 * @example
 * import { biseccion } from 'chuspanumeric';
 * import { exportarMarkdown } from 'chuspanumeric';
 *
 * const res = biseccion({ f: x => x**2 - 4, a: 0, b: 3 });
 * const md  = exportarMarkdown(res, { titulo: 'Reporte Bisección' });
 * console.log(md);
 */
export declare function exportarMarkdown(resultado: {
  resultado: any;
  iteraciones: any[];
  convergio: boolean;
  mensaje: string;
  meta: Object;
}, opciones?: {
  titulo?: string;
}): string;

/**
 * Función generadora devuelta por crearGeneradorAleatorio.
 *
 * @typedef {() => number} GeneradorAleatorio
 */
/**
 * Crea un generador de números pseudoaleatorios con semilla.
 *
 * Devuelve una función que, al llamarse, produce el siguiente número de la
 * secuencia en el intervalo `[0, 1)`. Con la misma semilla, la secuencia es
 * **siempre idéntica** independientemente del entorno o la hora de ejecución.
 *
 * @param {number|null} [semilla=null] - Semilla inicial para el generador.
 *   - Si es un número, el generador es **determinista y reproducible**.
 *   - Si es `null` o se omite, se usa `Date.now()` como semilla (no
 *     reproducible entre ejecuciones).
 * @returns {GeneradorAleatorio} Función sin argumentos que devuelve el siguiente
 *   número pseudoaleatorio en `[0, 1)`.
 * @throws {ErrorParametros} Si se pasa una semilla que no es un número
 *   finito (excepto `null`).
 *
 * @example
 * import { crearGeneradorAleatorio } from 'chuspanumeric/src/utils/prng.js';
 *
 * // Reproducible: misma semilla → misma secuencia
 * const r1 = crearGeneradorAleatorio(42);
 * const r2 = crearGeneradorAleatorio(42);
 * console.log(r1() === r2()); // true
 * console.log(r1() === r2()); // true
 *
 * // Secuencia diferente con distinta semilla
 * const r3 = crearGeneradorAleatorio(99);
 * console.log(r1() === r3()); // false (casi siempre)
 *
 * // No reproducible (sin semilla)
 * const rnd = crearGeneradorAleatorio();
 * console.log(rnd()); // valor distinto en cada ejecución
 */
export declare function crearGeneradorAleatorio(semilla?: number | null): GeneradorAleatorio;

/**
 * Suma dos vectores de la misma dimensión.
 *
 * @param {number[]} v1 - Primer vector (no vacío, con números finitos).
 * @param {number[]} v2 - Segundo vector, de la misma dimensión que v1.
 * @returns {number[]} Vector suma, elemento a elemento.
 * @throws {ErrorParametros} Si algún vector no es válido o las dimensiones no coinciden.
 */
export declare function sumaVectores(v1: number[], v2: number[]): number[];

/**
 * Resta dos vectores de la misma dimensión.
 *
 * @param {number[]} v1 - Vector minuendo (no vacío, con números finitos).
 * @param {number[]} v2 - Vector sustraendo, de la misma dimensión que v1.
 * @returns {number[]} Vector diferencia, elemento a elemento.
 * @throws {ErrorParametros} Si algún vector no es válido o las dimensiones no coinciden.
 */
export declare function restaVectores(v1: number[], v2: number[]): number[];

/**
 * Calcula el producto punto entre dos vectores de la misma dimensión.
 *
 * @param {number[]} v1 - Primer vector (no vacío, con números finitos).
 * @param {number[]} v2 - Segundo vector, de la misma dimensión que v1.
 * @returns {number} Producto punto de v1 y v2.
 * @throws {ErrorParametros} Si algún vector no es válido o las dimensiones no coinciden.
 */
export declare function productoPunto(v1: number[], v2: number[]): number;

/**
 * Calcula el producto cruz entre dos vectores de dimensión 3.
 *
 * @param {number[]} v1 - Primer vector de dimensión 3.
 * @param {number[]} v2 - Segundo vector de dimensión 3.
 * @returns {number[]} Vector de dimensión 3 con el producto cruz de v1 y v2.
 * @throws {ErrorParametros} Si algún vector no es válido o no tiene dimensión 3.
 */
export declare function productoCruz(v1: number[], v2: number[]): number[];

/**
 * Calcula la magnitud o norma euclidiana de un vector.
 *
 * @param {number[]} v - Vector (no vacío, con números finitos).
 * @returns {number} Magnitud (norma euclidiana) de v.
 * @throws {ErrorParametros} Si v no es un vector válido.
 */
export declare function magnitudVector(v: number[]): number;

/**
 * Normaliza un vector dividiéndolo entre su magnitud.
 *
 * @param {number[]} v - Vector (no vacío, con números finitos).
 * @returns {number[]} Vector unitario en la dirección de v.
 * @throws {ErrorParametros} Si v no es un vector válido o es el vector cero.
 */
export declare function normalizarVector(v: number[]): number[];

/**
 * Multiplica un vector por un escalar.
 *
 * @param {number} escalar - Número finito por el que se multiplica.
 * @param {number[]} v - Vector (no vacío, con números finitos).
 * @returns {number[]} Vector con cada elemento de v multiplicado por escalar.
 * @throws {ErrorParametros} Si escalar no es un número finito o v no es un vector válido.
 */
export declare function escalarPorVector(escalar: number, v: number[]): number[];

// ---------------------------------------------------------------------------
// Tipos de parámetros por categoría
// ---------------------------------------------------------------------------

/** Parámetros aceptados por los métodos de la categoría `no-lineales` (tuplas de argumentos). */
export type ParametrosNoLineales =
  | Parameters<typeof biseccion>
  | Parameters<typeof falsaPosicion>
  | Parameters<typeof newtonRaphson>
  | Parameters<typeof secante>
  | Parameters<typeof puntoFijo>
  | Parameters<typeof muller>
  | Parameters<typeof halley>;

/** Parámetros aceptados por los métodos de la categoría `lineales` (tuplas de argumentos). */
export type ParametrosLineales =
  | Parameters<typeof gauss>
  | Parameters<typeof gaussPivoteoParcial>
  | Parameters<typeof gaussJordan>
  | Parameters<typeof jacobi>
  | Parameters<typeof gaussSeidel>
  | Parameters<typeof sor>
  | Parameters<typeof lu>
  | Parameters<typeof det2x2>
  | Parameters<typeof det3x3>
  | Parameters<typeof descomposicionCholesky>
  | Parameters<typeof resolverCholesky>
  | Parameters<typeof calcularInversa>;

/** Parámetros aceptados por los métodos de la categoría `integracion` (tuplas de argumentos). */
export type ParametrosIntegracion =
  | Parameters<typeof trapecio>
  | Parameters<typeof simpson13>
  | Parameters<typeof simpson38>
  | Parameters<typeof derivative>
  | Parameters<typeof simpsonCompuesto>
  | Parameters<typeof simpsonAdaptativo>
  | Parameters<typeof romberg>
  | Parameters<typeof integracionMonteCarlo>
  | Parameters<typeof puntoMedio>
  | Parameters<typeof gaussLegendre>;

/** Parámetros aceptados por los métodos de la categoría `edo` (tuplas de argumentos). */
export type ParametrosEdo =
  | Parameters<typeof euler>
  | Parameters<typeof eulerMejorado>
  | Parameters<typeof rungeKutta4>
  | Parameters<typeof metodHeun>
  | Parameters<typeof metodoPuntoMedio>;

/** Parámetros aceptados por los métodos de la categoría `interpolacion` (tuplas de argumentos). */
export type ParametrosInterpolacion =
  | Parameters<typeof lagrange>
  | Parameters<typeof newtonDD>
  | Parameters<typeof splines>
  | Parameters<typeof linearInterpolation>
  | Parameters<typeof polyEval>
  | Parameters<typeof splineCubicoNatural>
  | Parameters<typeof lagrangeBaricentrica>;

/** Parámetros aceptados por los métodos de la categoría `matricial` (tuplas de argumentos). */
export type ParametrosMatricial =
  | Parameters<typeof determinanteSarrus>
  | Parameters<typeof normaEuclideana>
  | Parameters<typeof normaInfinita>
  | Parameters<typeof normaFrobenius>
  | Parameters<typeof norma1Matriz>
  | Parameters<typeof normaInfinitaMatriz>
  | Parameters<typeof sumaMatrices>
  | Parameters<typeof restaMatrices>
  | Parameters<typeof multiplicarMatrices>
  | Parameters<typeof transpuesta>
  | Parameters<typeof multiplicarEscalar>
  | Parameters<typeof trazaMatriz>
  | Parameters<typeof potenciaMatriz>
  | Parameters<typeof calcularRango>
  | Parameters<typeof calcularNumeroCondicion>
  | Parameters<typeof evaluarHorner>;

/** Parámetros aceptados por los métodos de la categoría `analisis` (tuplas de argumentos). */
export type ParametrosAnalisis =
  | Parameters<typeof regresionLineal>
  | Parameters<typeof regresionPolinomial>
  | Parameters<typeof regresionNoLineal>
  | Parameters<typeof ajusteExponencial>
  | Parameters<typeof ajustePotencial>
  | Parameters<typeof construirTablaAdelante>
  | Parameters<typeof construirTablaAtras>
  | Parameters<typeof generarTablaDiferencias>
  | Parameters<typeof formatearTabla>
  | Parameters<typeof diferenciaCentrada>
  | Parameters<typeof diferenciaCentradaSegundaDerivada>
  | Parameters<typeof diferenciasAdelanteGrado1>
  | Parameters<typeof derivadaAdelanteOrden2>
  | Parameters<typeof diferenciasAtrasGrado1>
  | Parameters<typeof derivadaAtrasOrden2>
  | Parameters<typeof derivadaRichardson>;

/** Parámetros aceptados por las utilidades (`utils`): estadística, generadores, unidades, complejos, vectores, exportación y PRNG. */
export type ParametrosUtils =
  | Parameters<typeof media>
  | Parameters<typeof varianza>
  | Parameters<typeof desviacionEstandar>
  | Parameters<typeof mediana>
  | Parameters<typeof matrizIdentidad>
  | Parameters<typeof matrizHilbert>
  | Parameters<typeof matrizDiagonalDominante>
  | Parameters<typeof matrizSimetricaDefinidaPositiva>
  | Parameters<typeof esDiagonalDominante>
  | Parameters<typeof esSimetrica>
  | Parameters<typeof convertirLongitud>
  | Parameters<typeof convertirTemperatura>
  | Parameters<typeof convertirPresion>
  | Parameters<typeof convertirEnergia>
  | Parameters<typeof unidadesDisponibles>
  | Parameters<typeof sumaComplejos>
  | Parameters<typeof productoComplejos>
  | Parameters<typeof moduloComplejo>
  | Parameters<typeof conjugadoComplejo>
  | Parameters<typeof divisionComplejos>
  | Parameters<typeof exportarMarkdown>
  | Parameters<typeof crearGeneradorAleatorio>
  | Parameters<typeof sumaVectores>
  | Parameters<typeof restaVectores>
  | Parameters<typeof productoPunto>
  | Parameters<typeof productoCruz>
  | Parameters<typeof magnitudVector>
  | Parameters<typeof normalizarVector>
  | Parameters<typeof escalarPorVector>;

// ---------------------------------------------------------------------------
// Namespaces y API pública
// ---------------------------------------------------------------------------

/** Sistemas lineales y determinantes. */
export declare const lineales: {
  gauss: typeof gauss;
  gaussPivoteoParcial: typeof gaussPivoteoParcial;
  gaussJordan: typeof gaussJordan;
  jacobi: typeof jacobi;
  gaussSeidel: typeof gaussSeidel;
  sor: typeof sor;
  lu: typeof lu;
  det2x2: typeof det2x2;
  det3x3: typeof det3x3;
  descomposicionCholesky: typeof descomposicionCholesky;
  resolverCholesky: typeof resolverCholesky;
  calcularInversa: typeof calcularInversa;
};

/** Ecuaciones no lineales. */
export declare const noLineales: {
  biseccion: typeof biseccion;
  falsaPosicion: typeof falsaPosicion;
  newtonRaphson: typeof newtonRaphson;
  secante: typeof secante;
  puntoFijo: typeof puntoFijo;
  muller: typeof muller;
  halley: typeof halley;
};

/** Interpolación. */
export declare const interpolacion: {
  lagrange: typeof lagrange;
  newtonDD: typeof newtonDD;
  splines: typeof splines;
  linearInterpolation: typeof linearInterpolation;
  polyEval: typeof polyEval;
  splineCubicoNatural: typeof splineCubicoNatural;
  lagrangeBaricentrica: typeof lagrangeBaricentrica;
};

/** Integración y derivación numérica. */
export declare const integracion: {
  trapecio: typeof trapecio;
  simpson13: typeof simpson13;
  simpson38: typeof simpson38;
  derivative: typeof derivative;
  simpsonCompuesto: typeof simpsonCompuesto;
  simpsonAdaptativo: typeof simpsonAdaptativo;
  romberg: typeof romberg;
  integracionMonteCarlo: typeof integracionMonteCarlo;
  puntoMedio: typeof puntoMedio;
  gaussLegendre: typeof gaussLegendre;
};

/** Ecuaciones diferenciales ordinarias (EDO). */
export declare const edo: {
  euler: typeof euler;
  eulerMejorado: typeof eulerMejorado;
  rungeKutta4: typeof rungeKutta4;
  metodHeun: typeof metodHeun;
  metodoPuntoMedio: typeof metodoPuntoMedio;
};

/** Ajuste y análisis. */
export declare const analisis: {
  regresionLineal: typeof regresionLineal;
  regresionPolinomial: typeof regresionPolinomial;
  regresionNoLineal: typeof regresionNoLineal;
  ajusteExponencial: typeof ajusteExponencial;
  ajustePotencial: typeof ajustePotencial;
  construirTablaAdelante: typeof construirTablaAdelante;
  construirTablaAtras: typeof construirTablaAtras;
  generarTablaDiferencias: typeof generarTablaDiferencias;
  formatearTabla: typeof formatearTabla;
};

/** Diferencias finitas y Richardson. */
export declare const diferencias: {
  diferenciaCentrada: typeof diferenciaCentrada;
  diferenciaCentradaSegundaDerivada: typeof diferenciaCentradaSegundaDerivada;
  diferenciasAdelanteGrado1: typeof diferenciasAdelanteGrado1;
  derivadaAdelanteOrden2: typeof derivadaAdelanteOrden2;
  diferenciasAtrasGrado1: typeof diferenciasAtrasGrado1;
  derivadaAtrasOrden2: typeof derivadaAtrasOrden2;
  derivadaRichardson: typeof derivadaRichardson;
};

/** Operaciones y normas matriciales. */
export declare const matricial: {
  determinanteSarrus: typeof determinanteSarrus;
  normaEuclideana: typeof normaEuclideana;
  normaInfinita: typeof normaInfinita;
  normaFrobenius: typeof normaFrobenius;
  norma1Matriz: typeof norma1Matriz;
  normaInfinitaMatriz: typeof normaInfinitaMatriz;
  sumaMatrices: typeof sumaMatrices;
  restaMatrices: typeof restaMatrices;
  multiplicarMatrices: typeof multiplicarMatrices;
  transpuesta: typeof transpuesta;
  multiplicarEscalar: typeof multiplicarEscalar;
  trazaMatriz: typeof trazaMatriz;
  potenciaMatriz: typeof potenciaMatriz;
  calcularRango: typeof calcularRango;
  calcularNumeroCondicion: typeof calcularNumeroCondicion;
};

/** Polinomios. */
export declare const polinomios: {
  evaluarHorner: typeof evaluarHorner;
};

/** Estadística descriptiva. */
export declare const estadistica: {
  media: typeof media;
  varianza: typeof varianza;
  desviacionEstandar: typeof desviacionEstandar;
  mediana: typeof mediana;
};

/** Generadores de matrices de prueba. */
export declare const generadoresMatrices: {
  matrizIdentidad: typeof matrizIdentidad;
  matrizHilbert: typeof matrizHilbert;
  matrizDiagonalDominante: typeof matrizDiagonalDominante;
  matrizSimetricaDefinidaPositiva: typeof matrizSimetricaDefinidaPositiva;
  esDiagonalDominante: typeof esDiagonalDominante;
  esSimetrica: typeof esSimetrica;
};

/** Objeto agrupado de namespaces de ChuspaNumeric. */
export interface LibreriaChuspaNumeric {
  /** Sistemas lineales y determinantes. */
  lineales: typeof lineales;
  /** Ecuaciones no lineales. */
  noLineales: typeof noLineales;
  /** Interpolación. */
  interpolacion: typeof interpolacion;
  /** Integración y derivación numérica. */
  integracion: typeof integracion;
  /** Ecuaciones diferenciales ordinarias (EDO). */
  edo: typeof edo;
  /** Ajuste y análisis. */
  analisis: typeof analisis;
  /** Diferencias finitas y Richardson. */
  diferencias: typeof diferencias;
  /** Operaciones y normas matriciales. */
  matricial: typeof matricial;
  /** Polinomios. */
  polinomios: typeof polinomios;
  /** Estadística descriptiva. */
  estadistica: typeof estadistica;
  /** Generadores de matrices de prueba. */
  generadoresMatrices: typeof generadoresMatrices;
}

/**
 * Construye el objeto agrupado de namespaces de ChuspaNumeric.
 *
 * @returns Objeto con todos los namespaces de la librería.
 */
export declare function crearNamespacesChuspaNumeric(): LibreriaChuspaNumeric;

/**
 * Exportación por defecto: los namespaces más todos los métodos y utilidades
 * en acceso plano (por ejemplo `chuspanumeric.biseccion` o `chuspanumeric.noLineales.biseccion`).
 */
declare const apiPublica: LibreriaChuspaNumeric & {
  gauss: typeof gauss;
  gaussPivoteoParcial: typeof gaussPivoteoParcial;
  gaussJordan: typeof gaussJordan;
  jacobi: typeof jacobi;
  gaussSeidel: typeof gaussSeidel;
  sor: typeof sor;
  lu: typeof lu;
  det2x2: typeof det2x2;
  det3x3: typeof det3x3;
  descomposicionCholesky: typeof descomposicionCholesky;
  resolverCholesky: typeof resolverCholesky;
  calcularInversa: typeof calcularInversa;
  biseccion: typeof biseccion;
  falsaPosicion: typeof falsaPosicion;
  newtonRaphson: typeof newtonRaphson;
  secante: typeof secante;
  puntoFijo: typeof puntoFijo;
  muller: typeof muller;
  halley: typeof halley;
  lagrange: typeof lagrange;
  newtonDD: typeof newtonDD;
  splines: typeof splines;
  linearInterpolation: typeof linearInterpolation;
  polyEval: typeof polyEval;
  splineCubicoNatural: typeof splineCubicoNatural;
  lagrangeBaricentrica: typeof lagrangeBaricentrica;
  trapecio: typeof trapecio;
  simpson13: typeof simpson13;
  simpson38: typeof simpson38;
  derivative: typeof derivative;
  simpsonCompuesto: typeof simpsonCompuesto;
  simpsonAdaptativo: typeof simpsonAdaptativo;
  romberg: typeof romberg;
  integracionMonteCarlo: typeof integracionMonteCarlo;
  puntoMedio: typeof puntoMedio;
  gaussLegendre: typeof gaussLegendre;
  euler: typeof euler;
  eulerMejorado: typeof eulerMejorado;
  rungeKutta4: typeof rungeKutta4;
  metodHeun: typeof metodHeun;
  metodoPuntoMedio: typeof metodoPuntoMedio;
  regresionLineal: typeof regresionLineal;
  regresionPolinomial: typeof regresionPolinomial;
  regresionNoLineal: typeof regresionNoLineal;
  ajusteExponencial: typeof ajusteExponencial;
  ajustePotencial: typeof ajustePotencial;
  construirTablaAdelante: typeof construirTablaAdelante;
  construirTablaAtras: typeof construirTablaAtras;
  generarTablaDiferencias: typeof generarTablaDiferencias;
  formatearTabla: typeof formatearTabla;
  diferenciaCentrada: typeof diferenciaCentrada;
  diferenciaCentradaSegundaDerivada: typeof diferenciaCentradaSegundaDerivada;
  diferenciasAdelanteGrado1: typeof diferenciasAdelanteGrado1;
  derivadaAdelanteOrden2: typeof derivadaAdelanteOrden2;
  diferenciasAtrasGrado1: typeof diferenciasAtrasGrado1;
  derivadaAtrasOrden2: typeof derivadaAtrasOrden2;
  derivadaRichardson: typeof derivadaRichardson;
  determinanteSarrus: typeof determinanteSarrus;
  normaEuclideana: typeof normaEuclideana;
  normaInfinita: typeof normaInfinita;
  normaFrobenius: typeof normaFrobenius;
  norma1Matriz: typeof norma1Matriz;
  normaInfinitaMatriz: typeof normaInfinitaMatriz;
  sumaMatrices: typeof sumaMatrices;
  restaMatrices: typeof restaMatrices;
  multiplicarMatrices: typeof multiplicarMatrices;
  transpuesta: typeof transpuesta;
  multiplicarEscalar: typeof multiplicarEscalar;
  trazaMatriz: typeof trazaMatriz;
  potenciaMatriz: typeof potenciaMatriz;
  calcularRango: typeof calcularRango;
  calcularNumeroCondicion: typeof calcularNumeroCondicion;
  evaluarHorner: typeof evaluarHorner;
  media: typeof media;
  varianza: typeof varianza;
  desviacionEstandar: typeof desviacionEstandar;
  mediana: typeof mediana;
  matrizIdentidad: typeof matrizIdentidad;
  matrizHilbert: typeof matrizHilbert;
  matrizDiagonalDominante: typeof matrizDiagonalDominante;
  matrizSimetricaDefinidaPositiva: typeof matrizSimetricaDefinidaPositiva;
  esDiagonalDominante: typeof esDiagonalDominante;
  esSimetrica: typeof esSimetrica;
  convertirLongitud: typeof convertirLongitud;
  convertirTemperatura: typeof convertirTemperatura;
  convertirPresion: typeof convertirPresion;
  convertirEnergia: typeof convertirEnergia;
  unidadesDisponibles: typeof unidadesDisponibles;
  sumaComplejos: typeof sumaComplejos;
  productoComplejos: typeof productoComplejos;
  moduloComplejo: typeof moduloComplejo;
  conjugadoComplejo: typeof conjugadoComplejo;
  divisionComplejos: typeof divisionComplejos;
  exportarMarkdown: typeof exportarMarkdown;
  crearGeneradorAleatorio: typeof crearGeneradorAleatorio;
  sumaVectores: typeof sumaVectores;
  restaVectores: typeof restaVectores;
  productoPunto: typeof productoPunto;
  productoCruz: typeof productoCruz;
  magnitudVector: typeof magnitudVector;
  normalizarVector: typeof normalizarVector;
  escalarPorVector: typeof escalarPorVector;
};

export default apiPublica;
