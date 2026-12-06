/**
 * @file Comparación lado a lado de métodos de búsqueda de raíces del playground.
 *
 * Se carga como script clásico (playground.js lo agrega con un elemento script),
 * por eso no usa export de ESM. Las funciones puras se publican así:
 *   - En el navegador: window.ChuspaNumericComparacion
 *   - En entornos CommonJS (bundlers que definen module): module.exports
 * La interfaz (panel, tabla y gráfica) solo se inicializa si existe document.
 *
 * La API principal es `compararMetodos`, que ejecuta dos o más métodos sobre la
 * misma entrada y devuelve filas homogéneas con las claves `metodo`, `resultado`,
 * `iteraciones`, `convergio`, `tiempo_ms` y `error`. Un fallo en un método no
 * aborta la comparación: se registra en su fila y se continúa con los demás.
 */
/* global window, document, module, require */
(function () {
  'use strict';

  /**
   * Método de ChuspaNumeric que se puede comparar.
   *
   * @typedef {Object} MetodoComparable
   * @property {string} id - Identificador interno, por ejemplo 'biseccion'.
   * @property {string} label - Nombre que se muestra en la interfaz.
   * @property {'intervalo'|'newton'|'secante'} familia - Firma de parámetros que usa el método.
   * @property {string[]} exports - Nombres con los que se busca la función en la librería.
   */

  /**
   * Punto de la serie de error que se grafica.
   *
   * @typedef {Object} PuntoError
   * @property {number} iteracion - Número de iteración, empezando en 1.
   * @property {number} error - Error absoluto en esa iteración.
   */

  /**
   * Parámetros comunes con los que se ejecutan los métodos.
   *
   * `f` y `df` pueden ser funciones o expresiones en `x`. Los métodos de
   * intervalo usan `a` y `b`; Newton-Raphson usa `x0` (por defecto `a`);
   * Secante usa `x0` y `x1` (por defecto `a` y `b`).
   *
   * @typedef {Object} ParametrosComparacion
   * @property {((x: number) => number)|string} f - Función o expresión cuya raíz se busca.
   * @property {((x: number) => number)|string} [df] - Derivada opcional para Newton-Raphson.
   * @property {number} a - Extremo izquierdo del intervalo.
   * @property {number} b - Extremo derecho del intervalo.
   * @property {number} tolerancia - Tolerancia de parada.
   * @property {number} [maxIteraciones] - Máximo de iteraciones (nombre del formulario).
   * @property {number} [maxIter] - Máximo de iteraciones (nombre del contrato de la librería).
   * @property {number} [x0] - Aproximación inicial para Newton-Raphson y Secante.
   * @property {number} [x1] - Segunda aproximación inicial para Secante.
   */

  /**
   * Fila homogénea que devuelve la comparación.
   *
   * @typedef {Object} FilaComparacion
   * @property {string} metodo - Nombre visible del método.
   * @property {number|null} resultado - Raíz encontrada, o null si el método falló.
   * @property {number} iteraciones - Cantidad de iteraciones realizadas.
   * @property {boolean} convergio - Si el método alcanzó la convergencia.
   * @property {number} tiempo_ms - Tiempo de cálculo en milisegundos.
   * @property {string|null} error - Mensaje de error individual, o null si no falló.
   */

  /** @type {MetodoComparable[]} */
  const metodosCompatibles = [
    {
      id: 'biseccion',
      label: 'Bisección',
      familia: 'intervalo',
      exports: ['biseccion', 'bisection', 'metodoBiseccion', 'resolverBiseccion']
    },
    {
      id: 'falsaPosicion',
      label: 'Falsa posición',
      familia: 'intervalo',
      exports: ['falsaPosicion', 'regulaFalsi', 'metodoFalsaPosicion', 'reglaFalsaPosicion']
    },
    {
      id: 'newton',
      label: 'Newton-Raphson',
      familia: 'newton',
      exports: [
        'newtonRaphson',
        'newton',
        'metodoNewtonRaphson',
        'resolverNewtonRaphson',
        'newton-raphson'
      ]
    },
    {
      id: 'secante',
      label: 'Secante',
      familia: 'secante',
      exports: ['secante', 'secant', 'metodoSecante', 'resolverSecante']
    }
  ];

  /**
   * Funciones matemáticas permitidas en las expresiones del playground.
   * La evaluación es propia y se restringe a esta lista blanca.
   */
  const FUNCIONES_MATEMATICAS = {
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan,
    asin: Math.asin,
    acos: Math.acos,
    atan: Math.atan,
    exp: Math.exp,
    log: Math.log,
    ln: Math.log,
    log10: Math.log10,
    sqrt: Math.sqrt,
    abs: Math.abs,
    pow: Math.pow
  };

  /** Constantes matemáticas permitidas en las expresiones. */
  const CONSTANTES_MATEMATICAS = {
    pi: Math.PI,
    e: Math.E
  };

  /**
   * Devuelve el instante actual en milisegundos.
   *
   * @returns {number} Marca de tiempo monótona si performance está disponible.
   */
  function ahora() {
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
      return performance.now();
    }
    return Date.now();
  }

  /**
   * Devuelve los objetos donde puede estar cargada la librería.
   *
   * Usa globalThis (en el navegador es window) para no fallar fuera del
   * navegador. En CommonJS también intenta cargar el paquete con require.
   *
   * @returns {Object[]} Objetos que existen (ChuspaNumeric y variantes).
   */
  function getLibraryRoots() {
    const global = typeof globalThis !== 'undefined' ? globalThis : {};
    const roots = [
      global.ChuspaNumeric,
      global.chuspanumeric,
      global.ChuspaNumericMath,
      global.chuspanumericMath,
      global.ChuspaNumericJS,
      global.chuspanumericjs
    ];

    if (typeof module !== 'undefined' && module.exports && typeof require === 'function') {
      try {
        roots.push(require('chuspanumeric'));
      } catch {
        // El paquete no está instalado o compilado: solo se usan los globales.
      }
    }

    return roots.filter(Boolean);
  }

  /**
   * Busca en la librería cargada una función con alguno de los nombres dados.
   *
   * @param {string[]} names - Nombres posibles de la función (sin distinguir mayúsculas).
   * @param {Object} [libreria] - Librería donde buscar primero (por ejemplo, la de require).
   * @returns {Function|null} La primera función encontrada, o null.
   */
  function findExport(names, libreria) {
    const roots = [libreria, ...getLibraryRoots()].filter(Boolean);
    const lowerNames = names.map((name) => name.toLowerCase());

    for (const root of roots) {
      const found = findInObject(root, lowerNames, new Set(), 0);
      if (found) return found;
    }

    return null;
  }

  /**
   * Búsqueda recursiva de una función por nombre dentro de un objeto.
   *
   * @param {Object} obj - Objeto donde buscar.
   * @param {string[]} lowerNames - Nombres buscados, en minúsculas.
   * @param {Set<Object>} visited - Objetos ya visitados (evita ciclos).
   * @param {number} depth - Profundidad actual; se corta pasando 4.
   * @returns {Function|null} La función encontrada, o null.
   */
  function findInObject(obj, lowerNames, visited, depth) {
    if (!obj || visited.has(obj) || depth > 4) return null;
    visited.add(obj);

    for (const key of Object.keys(obj)) {
      if (lowerNames.includes(key.toLowerCase()) && typeof obj[key] === 'function') {
        return obj[key];
      }
    }

    for (const key of Object.keys(obj)) {
      const value = obj[key];

      if (value && typeof value === 'object') {
        const found = findInObject(value, lowerNames, visited, depth + 1);
        if (found) return found;
      }
    }

    return null;
  }

  /**
   * Convierte la notación de potencia ^ en el operador ** de JavaScript.
   *
   * Se conserva por compatibilidad con consumidores anteriores. El compilador
   * seguro acepta tanto `^` como `**`.
   *
   * @param {string} expression - Expresión escrita por el usuario.
   * @returns {string} Expresión normalizada.
   */
  function normalizeExpression(expression) {
    return String(expression).replace(/\^/g, '**');
  }

  /**
   * Divide una expresión matemática en tokens.
   *
   * Solo admite números, la variable `x`, constantes/funciones de la lista
   * blanca, paréntesis, comas y los operadores + - * / ^ (y **).
   *
   * @param {string} expresion - Expresión a tokenizar.
   * @returns {Object[]} Tokens de la expresión.
   * @throws {Error} Si aparece un carácter no permitido o un número inválido.
   */
  function tokenizar(expresion) {
    const texto = String(expresion);
    const tokens = [];
    let posicion = 0;

    while (posicion < texto.length) {
      const caracter = texto[posicion];

      if (/\s/.test(caracter)) {
        posicion += 1;
        continue;
      }

      if (/[0-9]/.test(caracter) || (caracter === '.' && /[0-9]/.test(texto[posicion + 1]))) {
        const resto = texto.slice(posicion);
        const coincidencia = resto.match(/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/);

        if (!coincidencia) {
          throw new Error(`Número inválido en la posición ${posicion}.`);
        }

        tokens.push({ tipo: 'numero', valor: Number(coincidencia[0]) });
        posicion += coincidencia[0].length;
        continue;
      }

      if (/[a-zA-Z_]/.test(caracter)) {
        const resto = texto.slice(posicion);
        const coincidencia = resto.match(/^[a-zA-Z_][a-zA-Z0-9_]*/);
        tokens.push({ tipo: 'identificador', valor: coincidencia[0].toLowerCase() });
        posicion += coincidencia[0].length;
        continue;
      }

      if (caracter === '*' && texto[posicion + 1] === '*') {
        tokens.push({ tipo: '^' });
        posicion += 2;
        continue;
      }

      if ('+-*/^(),'.includes(caracter)) {
        tokens.push({ tipo: caracter });
        posicion += 1;
        continue;
      }

      throw new Error(`Carácter no permitido en la expresión: '${caracter}'.`);
    }

    return tokens;
  }

  /**
   * Valida la cantidad de argumentos de una función matemática.
   *
   * @param {string} nombre - Nombre de la función.
   * @param {number} cantidad - Argumentos recibidos.
   * @returns {void}
   * @throws {Error} Si la aridad no coincide.
   */
  function validarAridad(nombre, cantidad) {
    const esperados = nombre === 'pow' ? 2 : 1;

    if (cantidad !== esperados) {
      throw new Error(
        `La función '${nombre}' espera ${esperados} argumento(s) y recibió ${cantidad}.`
      );
    }
  }

  /**
   * Convierte una expresión en un árbol de sintaxis abstracta.
   *
   * Gramática (precedencia habitual):
   *   expresion := termino (('+'|'-') termino)*
   *   termino   := unario (('*'|'/') unario)*
   *   unario    := ('+'|'-') unario | potencia
   *   potencia  := primario ('^' unario)?
   *   primario  := numero | 'x' | constante | funcion '(' expresion (',' expresion)* ')' | '(' expresion ')'
   *
   * @param {string} expresion - Expresión matemática.
   * @returns {Object} Árbol de sintaxis abstracta.
   * @throws {Error} Si la expresión es inválida o contiene identificadores no permitidos.
   */
  function parsearExpresion(expresion) {
    const tokens = tokenizar(expresion);
    let posicion = 0;

    /**
     * @returns {Object|undefined} Token actual.
     */
    function actual() {
      return tokens[posicion];
    }

    /**
     * @returns {Object} Token actual y avanza.
     */
    function avanzar() {
      posicion += 1;
      return tokens[posicion - 1];
    }

    /**
     * @param {string} tipo - Tipo de token esperado.
     * @returns {Object} Token consumido.
     */
    function esperar(tipo) {
      const token = actual();

      if (!token || token.tipo !== tipo) {
        throw new Error(`Se esperaba '${tipo}' en la expresión.`);
      }

      return avanzar();
    }

    /**
     * @returns {Object} Nodo de suma o resta.
     */
    function parseExpresion() {
      let nodo = parseTermino();

      while (actual() && (actual().tipo === '+' || actual().tipo === '-')) {
        const operador = avanzar().tipo;
        nodo = { tipo: 'binario', operador, izquierda: nodo, derecha: parseTermino() };
      }

      return nodo;
    }

    /**
     * @returns {Object} Nodo de multiplicación o división.
     */
    function parseTermino() {
      let nodo = parseUnario();

      while (actual() && (actual().tipo === '*' || actual().tipo === '/')) {
        const operador = avanzar().tipo;
        nodo = { tipo: 'binario', operador, izquierda: nodo, derecha: parseUnario() };
      }

      return nodo;
    }

    /**
     * @returns {Object} Nodo unario o de potencia.
     */
    function parseUnario() {
      if (actual() && (actual().tipo === '+' || actual().tipo === '-')) {
        const operador = avanzar().tipo;
        return { tipo: 'unario', operador, argumento: parseUnario() };
      }

      return parsePotencia();
    }

    /**
     * @returns {Object} Nodo de potencia, asociativa por la derecha.
     */
    function parsePotencia() {
      const base = parsePrimario();

      if (actual() && actual().tipo === '^') {
        avanzar();
        return { tipo: 'binario', operador: '^', izquierda: base, derecha: parseUnario() };
      }

      return base;
    }

    /**
     * @param {string} nombre - Identificador ya tokenizado.
     * @returns {Object} Nodo de variable, constante o función.
     */
    function parseIdentificador(nombre) {
      if (nombre === 'x') {
        return { tipo: 'variable' };
      }

      if (Object.prototype.hasOwnProperty.call(CONSTANTES_MATEMATICAS, nombre)) {
        return { tipo: 'numero', valor: CONSTANTES_MATEMATICAS[nombre] };
      }

      if (!Object.prototype.hasOwnProperty.call(FUNCIONES_MATEMATICAS, nombre)) {
        throw new Error(`Identificador no permitido: '${nombre}'.`);
      }

      esperar('(');
      const argumentos = [parseExpresion()];

      while (actual() && actual().tipo === ',') {
        avanzar();
        argumentos.push(parseExpresion());
      }

      esperar(')');
      validarAridad(nombre, argumentos.length);

      return { tipo: 'funcion', nombre, argumentos };
    }

    /**
     * @returns {Object} Nodo primario.
     */
    function parsePrimario() {
      const token = actual();

      if (!token) {
        throw new Error('La expresión está incompleta.');
      }

      if (token.tipo === 'numero') {
        avanzar();
        return { tipo: 'numero', valor: token.valor };
      }

      if (token.tipo === 'identificador') {
        avanzar();
        return parseIdentificador(token.valor);
      }

      if (token.tipo === '(') {
        avanzar();
        const nodo = parseExpresion();
        esperar(')');
        return nodo;
      }

      throw new Error(`Token inesperado en la expresión: '${token.tipo}'.`);
    }

    const arbol = parseExpresion();

    if (posicion !== tokens.length) {
      throw new Error('La expresión contiene tokens sobrantes.');
    }

    return arbol;
  }

  /**
   * Evalúa un árbol de expresión en un valor de x.
   *
   * @param {Object} nodo - Nodo del árbol.
   * @param {number} x - Valor de la variable independiente.
   * @returns {number} Resultado numérico.
   * @throws {Error} Si el nodo o el operador no están soportados.
   */
  function evaluarExpresion(nodo, x) {
    switch (nodo.tipo) {
      case 'numero':
        return nodo.valor;

      case 'variable':
        return x;

      case 'unario': {
        const valor = evaluarExpresion(nodo.argumento, x);
        return nodo.operador === '-' ? -valor : valor;
      }

      case 'binario': {
        const izquierda = evaluarExpresion(nodo.izquierda, x);
        const derecha = evaluarExpresion(nodo.derecha, x);

        switch (nodo.operador) {
          case '+':
            return izquierda + derecha;
          case '-':
            return izquierda - derecha;
          case '*':
            return izquierda * derecha;
          case '/':
            return izquierda / derecha;
          case '^':
            return Math.pow(izquierda, derecha);
          default:
            throw new Error(`Operador no soportado: '${nodo.operador}'.`);
        }
      }

      case 'funcion': {
        const argumentos = nodo.argumentos.map((argumento) => evaluarExpresion(argumento, x));

        if (nodo.nombre === 'pow') {
          return Math.pow(argumentos[0], argumentos[1]);
        }

        return FUNCIONES_MATEMATICAS[nodo.nombre](argumentos[0]);
      }

      default:
        throw new Error(`Nodo de expresión no soportado: '${nodo.tipo}'.`);
    }
  }

  /**
   * Compila una expresión en x a una función mediante un parser y una lista
   * blanca de operadores, constantes y funciones, sin ejecutar código arbitrario.
   *
   * Admite números, `x`, paréntesis, `+ - * / ^`, `**`, constantes `pi` y `e`,
   * y las funciones sin, cos, tan, asin, acos, atan, exp, log, ln, log10,
   * sqrt, abs y pow (de dos argumentos).
   *
   * @param {string} expression - Expresión en x, por ejemplo 'x^3 - x - 2'.
   * @returns {(x: number) => number} Función que evalúa la expresión.
   * @throws {Error} Si la expresión es inválida o usa identificadores no permitidos.
   */
  function compileExpression(expression) {
    const arbol = parsearExpresion(expression);

    return function evaluarFuncion(x) {
      if (typeof x !== 'number' || !Number.isFinite(x)) {
        throw new Error(`La expresión solo puede evaluarse en números finitos. Se recibió: ${x}.`);
      }

      const valor = evaluarExpresion(arbol, x);

      if (typeof valor !== 'number' || !Number.isFinite(valor)) {
        throw new Error(`La expresión produjo un valor no finito en x=${x}.`);
      }

      return valor;
    };
  }

  /**
   * Crea una derivada numérica por diferencias centrales para Newton-Raphson.
   *
   * @param {(x: number) => number} f - Función a derivar.
   * @returns {(x: number) => number} Aproximación de la derivada.
   */
  function crearDerivadaNumerica(f) {
    return function derivada(x) {
      const h = Math.max(1e-6, Math.abs(x) * 1e-6);
      return (f(x + h) - f(x - h)) / (2 * h);
    };
  }

  /**
   * Normaliza los parámetros de entrada: compila las expresiones de texto y
   * mantiene funciones ya compiladas.
   *
   * @param {ParametrosComparacion} params - Parámetros de la comparación.
   * @returns {ParametrosComparacion} Parámetros con `f` y `df` como funciones.
   * @throws {Error} Si `params` no es un objeto o una expresión es inválida.
   */
  function normalizarParametros(params) {
    if (!params || typeof params !== 'object' || Array.isArray(params)) {
      throw new Error('Los parámetros de la comparación deben ser un objeto.');
    }

    return {
      ...params,
      f: typeof params.f === 'string' ? compileExpression(params.f) : params.f,
      df: typeof params.df === 'string' ? compileExpression(params.df) : params.df
    };
  }

  /**
   * Construye los argumentos que espera cada familia de método.
   *
   * @param {MetodoComparable} metodo - Método a ejecutar.
   * @param {ParametrosComparacion} params - Parámetros normalizados.
   * @returns {Object} Opciones listas para la función de la librería.
   */
  function construirParametros(metodo, params) {
    const maxIter = params.maxIter ?? params.maxIteraciones ?? 100;
    const base = {
      f: params.f,
      tolerancia: params.tolerancia,
      maxIter
    };

    if (metodo.familia === 'intervalo') {
      return { ...base, a: params.a, b: params.b };
    }

    if (metodo.familia === 'newton') {
      const df = typeof params.df === 'function' ? params.df : crearDerivadaNumerica(params.f);
      return { ...base, df, x0: params.x0 ?? params.a };
    }

    if (metodo.familia === 'secante') {
      return { ...base, x0: params.x0 ?? params.a, x1: params.x1 ?? params.b };
    }

    return { ...params, maxIter };
  }

  /**
   * Ejecuta un método de la librería con la firma que corresponde a su familia.
   *
   * Mantiene un respaldo posicional para los métodos de intervalo, por
   * compatibilidad con implementaciones antiguas.
   *
   * @param {MetodoComparable} metodo - Método a ejecutar.
   * @param {ParametrosComparacion} params - Parámetros de entrada.
   * @param {Object} [libreria] - Librería a usar fuera del navegador; si se omite,
   *   se busca en los globales (y con require en CommonJS).
   * @returns {*} Lo que devuelve el método de la librería.
   * @throws {Error} Si el método no está cargado o no se puede ejecutar.
   */
  function ejecutarMetodo(metodo, params, libreria) {
    const fn = findExport(metodo.exports, libreria);

    if (!fn) {
      throw new Error(`No se encontró el método exportado: ${metodo.label}`);
    }

    const parametros = construirParametros(metodo, params);

    try {
      return fn(parametros);
    } catch (error) {
      if (metodo.familia !== 'intervalo') {
        throw error;
      }

      try {
        return fn(params.f, params.a, params.b, params.tolerancia, parametros.maxIter);
      } catch {
        throw error;
      }
    }
  }

  /**
   * Obtiene la tabla de iteraciones de un resultado, sea cual sea su forma.
   *
   * @param {*} resultado - Resultado devuelto por un método.
   * @returns {Object[]} Lista de iteraciones, o [] si no hay.
   */
  function extraerIteraciones(resultado) {
    if (Array.isArray(resultado)) return resultado;

    const claves = [
      'iteraciones',
      'iterations',
      'tabla',
      'table',
      'historial',
      'pasos',
      'steps'
    ];

    for (const clave of claves) {
      if (resultado && Array.isArray(resultado[clave])) return resultado[clave];
    }

    if (resultado && resultado.resultado) {
      for (const clave of claves) {
        if (Array.isArray(resultado.resultado[clave])) return resultado.resultado[clave];
      }
    }

    return [];
  }

  /**
   * Devuelve el primer valor numérico finito del objeto entre las claves dadas.
   *
   * @param {Object} obj - Objeto donde buscar.
   * @param {string[]} claves - Claves a probar, en orden.
   * @returns {number|null} El valor encontrado, o null.
   */
  function obtenerNumeroDesdeObjeto(obj, claves) {
    if (!obj || typeof obj !== 'object') return null;

    for (const clave of claves) {
      const valor = obj[clave];

      if (typeof valor === 'number' && Number.isFinite(valor)) {
        return valor;
      }
    }

    return null;
  }

  /**
   * Obtiene la aproximación de la raíz en una iteración.
   *
   * @param {Object} iteracion - Fila de la tabla de iteraciones.
   * @returns {number|null} La aproximación, o null si no se encuentra.
   */
  function extraerAproximacion(iteracion) {
    return obtenerNumeroDesdeObjeto(iteracion, [
      'x',
      'xr',
      'xm',
      'c',
      'raiz',
      'aproximacion',
      'aprox',
      'valor',
      'xNuevo',
      'xActual'
    ]);
  }

  /**
   * Obtiene el error reportado en una iteración.
   *
   * @param {Object} iteracion - Fila de la tabla de iteraciones.
   * @returns {number|null} El error, o null si la iteración no lo trae.
   */
  function extraerError(iteracion) {
    return obtenerNumeroDesdeObjeto(iteracion, [
      'error',
      'errorAbsoluto',
      'errorRelativo',
      'errorAproximado',
      'errorEstimado',
      'ea',
      'er'
    ]);
  }

  /**
   * Obtiene el valor final (la raíz) de un resultado, sea cual sea su forma.
   *
   * @param {*} resultado - Resultado devuelto por un método.
   * @returns {number|null} La raíz, o null si no se encuentra.
   */
  function extraerResultadoNumerico(resultado) {
    if (typeof resultado === 'number' && Number.isFinite(resultado)) {
      return resultado;
    }

    if (resultado && typeof resultado.resultado === 'number') {
      return resultado.resultado;
    }

    if (resultado && typeof resultado.raiz === 'number') {
      return resultado.raiz;
    }

    if (resultado && resultado.resultado && typeof resultado.resultado === 'object') {
      return obtenerNumeroDesdeObjeto(resultado.resultado, [
        'x',
        'xr',
        'raiz',
        'aproximacion',
        'valor'
      ]);
    }

    return null;
  }

  /**
   * Arma la serie de error por iteración. Si una iteración no trae el error,
   * lo calcula como |aproximación - valor final|.
   *
   * @param {*} resultado - Resultado devuelto por un método.
   * @returns {PuntoError[]} Serie de puntos (iteración, error absoluto).
   */
  function construirSerieError(resultado) {
    const iteraciones = extraerIteraciones(resultado);
    const valorFinal = extraerResultadoNumerico(resultado);
    const serie = [];

    iteraciones.forEach((iteracion, index) => {
      let error = extraerError(iteracion);

      if (error === null) {
        const aproximacion = extraerAproximacion(iteracion);

        if (aproximacion !== null && valorFinal !== null) {
          error = Math.abs(aproximacion - valorFinal);
        }
      }

      if (typeof error === 'number' && Number.isFinite(error)) {
        serie.push({
          iteracion: index + 1,
          error: Math.abs(error)
        });
      }
    });

    return serie;
  }

  /**
   * Lee el tiempo reportado por el resultado o usa el tiempo medido localmente.
   *
   * @param {*} bruto - Resultado devuelto por el método.
   * @param {number} respaldo - Tiempo medido alrededor de la llamada.
   * @returns {number} Tiempo en milisegundos.
   */
  function leerTiempo(bruto, respaldo) {
    if (
      bruto &&
      bruto.meta &&
      typeof bruto.meta.tiempo_ms === 'number' &&
      Number.isFinite(bruto.meta.tiempo_ms)
    ) {
      return Math.max(0, bruto.meta.tiempo_ms);
    }

    if (bruto && typeof bruto.tiempoMs === 'number' && Number.isFinite(bruto.tiempoMs)) {
      return Math.max(0, bruto.tiempoMs);
    }

    return Math.max(0, respaldo);
  }

  /**
   * Crea una fila homogénea a partir de un resultado exitoso.
   *
   * @param {MetodoComparable} metodo - Método ejecutado.
   * @param {*} bruto - Resultado devuelto por la librería.
   * @param {number} tiempoRespaldo - Tiempo medido localmente.
   * @returns {FilaComparacion} Fila normalizada.
   */
  function crearFila(metodo, bruto, tiempoRespaldo) {
    return {
      metodo: metodo.label,
      resultado: extraerResultadoNumerico(bruto),
      iteraciones: extraerIteraciones(bruto).length,
      convergio: Boolean(bruto && bruto.convergio),
      tiempo_ms: leerTiempo(bruto, tiempoRespaldo),
      error: null
    };
  }

  /**
   * Crea una fila homogénea para un método que falló.
   *
   * @param {MetodoComparable|null} metodo - Método que falló.
   * @param {*} error - Error capturado.
   * @param {number} tiempoRespaldo - Tiempo medido localmente.
   * @returns {FilaComparacion} Fila normalizada con el error individual.
   */
  function crearFilaError(metodo, error, tiempoRespaldo) {
    const mensaje = error && error.message ? error.message : String(error);

    return {
      metodo: metodo && metodo.label ? metodo.label : 'Método desconocido',
      resultado: null,
      iteraciones: 0,
      convergio: false,
      tiempo_ms: Math.max(0, tiempoRespaldo),
      error: mensaje
    };
  }

  /**
   * Busca un método compatible por su id.
   *
   * @param {string} id - Id del método, por ejemplo 'falsaPosicion'.
   * @returns {MetodoComparable|undefined} El método, o undefined si no existe.
   */
  function obtenerMetodo(id) {
    return metodosCompatibles.find((metodo) => metodo.id === id);
  }

  /**
   * Resuelve una entrada de la comparación a un método comparable.
   *
   * @param {MetodoComparable|string} entrada - Descriptor o id del método.
   * @returns {MetodoComparable|null} El método, o null si no se reconoce.
   */
  function resolverMetodo(entrada) {
    if (typeof entrada === 'string') {
      return obtenerMetodo(entrada) || null;
    }

    if (entrada && typeof entrada === 'object' && Array.isArray(entrada.exports)) {
      return entrada;
    }

    return null;
  }

  /**
   * Ejecuta dos o más métodos sobre la misma entrada y conserva el resultado
   * bruto de cada uno para renderizar tablas y gráficas.
   *
   * Cada método se ejecuta dentro de su propio try/catch: si uno falla, su fila
   * queda con el error y la comparación continúa con los demás.
   *
   * @param {Array<MetodoComparable|string>} metodos - Métodos a comparar (mínimo 2).
   * @param {ParametrosComparacion} params - Parámetros comunes.
   * @param {Object} [libreria] - Librería a usar fuera del navegador.
   * @returns {{fila: FilaComparacion, bruto: *}[]} Filas y resultados brutos.
   * @throws {Error} Si se reciben menos de dos métodos o parámetros inválidos.
   */
  function compararMetodosDetallado(metodos, params, libreria) {
    if (!Array.isArray(metodos) || metodos.length < 2) {
      throw new Error('La comparación requiere al menos dos métodos.');
    }

    return metodos.map((entrada) => {
      const metodo = resolverMetodo(entrada);
      const inicio = ahora();

      try {
        if (!metodo) {
          throw new Error(`Método no reconocido: ${String(entrada)}.`);
        }

        const parametros = normalizarParametros(params);
        const bruto = ejecutarMetodo(metodo, parametros, libreria);

        return {
          fila: crearFila(metodo, bruto, ahora() - inicio),
          bruto
        };
      } catch (error) {
        return {
          fila: crearFilaError(metodo, error, ahora() - inicio),
          bruto: null
        };
      }
    });
  }

  /**
   * Ejecuta dos o más métodos sobre la misma entrada y devuelve filas homogéneas
   * listas para renderizar. Los errores individuales no abortan la comparación.
   *
   * @param {Array<MetodoComparable|string>} metodos - Métodos a comparar (mínimo 2).
   * @param {ParametrosComparacion} params - Parámetros comunes.
   * @param {Object} [libreria] - Librería a usar fuera del navegador.
   * @returns {FilaComparacion[]} Una fila por método, con `metodo`, `resultado`,
   *   `iteraciones`, `convergio`, `tiempo_ms` y `error`.
   * @throws {Error} Si se reciben menos de dos métodos.
   */
  function compararMetodos(metodos, params, libreria) {
    return compararMetodosDetallado(metodos, params, libreria).map((resultado) => resultado.fila);
  }

  /**
   * Crea un elemento HTML con clase y texto opcionales.
   *
   * @param {string} etiqueta - Nombre de la etiqueta HTML.
   * @param {string} [clase] - Clase CSS.
   * @param {string} [texto] - Texto del elemento.
   * @returns {HTMLElement} Elemento creado.
   */
  function crearElemento(etiqueta, clase, texto) {
    const elemento = document.createElement(etiqueta);

    if (clase) {
      elemento.className = clase;
    }

    if (texto !== undefined) {
      elemento.textContent = texto;
    }

    return elemento;
  }

  /**
   * Formatea un número para mostrarlo en la tabla de resumen.
   *
   * @param {number|null} valor - Número a formatear.
   * @returns {string} Texto del número o un guion si no hay valor.
   */
  function formatearNumero(valor) {
    if (typeof valor !== 'number' || !Number.isFinite(valor)) {
      return '—';
    }

    return Number(valor.toPrecision(10)).toString();
  }

  /**
   * Dibuja en el contenedor la tabla de iteraciones de un resultado.
   *
   * @param {HTMLElement} contenedor - Elemento donde se dibuja la tabla.
   * @param {string} titulo - Título que se muestra arriba de la tabla.
   * @param {*} resultado - Resultado devuelto por un método.
   * @returns {void}
   */
  function renderizarTabla(contenedor, titulo, resultado) {
    const iteraciones = extraerIteraciones(resultado);

    contenedor.replaceChildren();

    const heading = document.createElement('h3');
    heading.textContent = titulo;
    contenedor.appendChild(heading);

    if (!iteraciones.length) {
      const mensaje = document.createElement('p');
      mensaje.textContent = 'El resultado no incluye tabla de iteraciones.';
      contenedor.appendChild(mensaje);
      return;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'comparison-table-wrapper';

    const table = document.createElement('table');
    const thead = document.createElement('thead');
    const tbody = document.createElement('tbody');

    const columnas = Object.keys(iteraciones[0]);
    const headerRow = document.createElement('tr');

    columnas.forEach((columna) => {
      const th = document.createElement('th');
      th.textContent = columna;
      headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);

    iteraciones.forEach((item) => {
      const row = document.createElement('tr');

      columnas.forEach((columna) => {
        const cell = document.createElement('td');
        const valor = item[columna];

        cell.textContent =
          valor && typeof valor === 'object' ? JSON.stringify(valor) : String(valor);

        row.appendChild(cell);
      });

      tbody.appendChild(row);
    });

    table.appendChild(thead);
    table.appendChild(tbody);
    wrapper.appendChild(table);
    contenedor.appendChild(wrapper);
  }

  /**
   * Muestra un mensaje en el lugar donde iría una tabla de iteraciones.
   *
   * @param {HTMLElement} contenedor - Elemento donde se dibuja el mensaje.
   * @param {string} titulo - Título del bloque.
   * @param {string} mensaje - Texto a mostrar.
   * @returns {void}
   */
  function renderizarMensaje(contenedor, titulo, mensaje) {
    contenedor.replaceChildren();

    const heading = crearElemento('h3', undefined, titulo);
    const parrafo = crearElemento('p', undefined, mensaje);

    contenedor.append(heading, parrafo);
  }

  /**
   * Dibuja la tabla de resumen con las filas homogéneas de la comparación.
   *
   * @param {HTMLElement} contenedor - Elemento donde se dibuja el resumen.
   * @param {FilaComparacion[]} filas - Filas devueltas por compararMetodos.
   * @returns {void}
   */
  function renderizarResumen(contenedor, filas) {
    contenedor.replaceChildren();
    contenedor.appendChild(crearElemento('h3', undefined, 'Resumen de la comparación'));

    const wrapper = crearElemento('div', 'comparison-table-wrapper');
    const tabla = document.createElement('table');
    const thead = document.createElement('thead');
    const tbody = document.createElement('tbody');
    const columnas = ['Método', 'Resultado', 'Iteraciones', 'Convergió', 'Tiempo (ms)', 'Error'];

    const filaEncabezado = document.createElement('tr');

    columnas.forEach((columna) => {
      const th = document.createElement('th');
      th.textContent = columna;
      filaEncabezado.appendChild(th);
    });

    thead.appendChild(filaEncabezado);

    filas.forEach((fila) => {
      const tr = document.createElement('tr');
      const valores = [
        fila.metodo,
        formatearNumero(fila.resultado),
        String(fila.iteraciones),
        fila.convergio ? 'Sí' : 'No',
        fila.tiempo_ms.toFixed(3),
        fila.error || ''
      ];

      valores.forEach((valor) => {
        const td = document.createElement('td');
        td.textContent = valor;
        tr.appendChild(td);
      });

      tbody.appendChild(tr);
    });

    tabla.appendChild(thead);
    tabla.appendChild(tbody);
    wrapper.appendChild(tabla);
    contenedor.appendChild(wrapper);
  }

  /**
   * Dibuja en el canvas las dos series de error superpuestas.
   *
   * @param {HTMLCanvasElement} canvas - Canvas donde se dibuja.
   * @param {PuntoError[]} serieA - Serie del método A (azul).
   * @param {PuntoError[]} serieB - Serie del método B (rojo).
   * @param {string} etiquetaA - Nombre del método A.
   * @param {string} etiquetaB - Nombre del método B.
   * @returns {void}
   */
  function dibujarGrafica(canvas, serieA, serieB, etiquetaA, etiquetaB) {
    const ctx = canvas.getContext('2d');
    const width = canvas.clientWidth || 760;
    const height = 320;
    const padding = 48;

    canvas.width = width;
    canvas.height = height;

    ctx.clearRect(0, 0, width, height);
    ctx.font = '13px Arial';

    const puntos = [...serieA, ...serieB];

    if (!puntos.length) {
      ctx.fillText('No se encontraron datos de error para graficar.', 24, 40);
      return;
    }

    const maxIteracion = Math.max(...puntos.map((punto) => punto.iteracion), 1);
    const maxError = Math.max(...puntos.map((punto) => punto.error), 1);

    /**
     * @param {number} iteracion - Número de iteración.
     * @returns {number} Coordenada x en el canvas.
     */
    function escalarX(iteracion) {
      if (maxIteracion === 1) return padding;
      return padding + ((iteracion - 1) / (maxIteracion - 1)) * (width - padding * 2);
    }

    /**
     * @param {number} error - Valor de error.
     * @returns {number} Coordenada y en el canvas.
     */
    function escalarY(error) {
      return height - padding - (error / maxError) * (height - padding * 2);
    }

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.fillText('Error', 12, padding - 12);
    ctx.fillText('Iteración', width - padding - 50, height - 14);
    ctx.fillText(`Máx. error: ${maxError.toExponential(2)}`, padding, padding - 12);

    dibujarLinea(ctx, serieA, escalarX, escalarY, '#2563eb');
    dibujarLinea(ctx, serieB, escalarX, escalarY, '#dc2626');

    ctx.fillStyle = '#2563eb';
    ctx.fillText(etiquetaA, padding + 10, height - 18);

    ctx.fillStyle = '#dc2626';
    ctx.fillText(etiquetaB, padding + 180, height - 18);
  }

  /**
   * Dibuja una serie como línea con puntos.
   *
   * @param {CanvasRenderingContext2D} ctx - Contexto 2D del canvas.
   * @param {PuntoError[]} serie - Puntos a dibujar.
   * @param {(iteracion: number) => number} escalarX - Convierte iteración a coordenada x.
   * @param {(error: number) => number} escalarY - Convierte error a coordenada y.
   * @param {string} color - Color de la línea y los puntos.
   * @returns {void}
   */
  function dibujarLinea(ctx, serie, escalarX, escalarY, color) {
    if (!serie.length) return;

    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();

    serie.forEach((punto, index) => {
      const x = escalarX(punto.iteracion);
      const y = escalarY(punto.error);

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();

    serie.forEach((punto) => {
      const x = escalarX(punto.iteracion);
      const y = escalarY(punto.error);

      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  /**
   * Agrega al documento los estilos del panel de comparación.
   *
   * @returns {void}
   */
  function inyectarEstilos() {
    const style = document.createElement('style');
    style.textContent = `
      .comparison-panel {
        margin-top: 20px;
      }

      .comparison-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
      }

      .comparison-grid .wide {
        grid-column: 1 / -1;
      }

      .comparison-actions {
        margin-top: 18px;
      }

      .comparison-status {
        margin-top: 12px;
        font-weight: 700;
      }

      .comparison-chart {
        width: 100%;
        height: 320px;
        border: 1px solid #d9deea;
        border-radius: 12px;
        background: #ffffff;
        margin-top: 16px;
      }

      .comparison-tables {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
        margin-top: 20px;
      }

      .comparison-table-wrapper {
        overflow: auto;
        max-height: 360px;
        margin-top: 16px;
      }

      @media (max-width: 720px) {
        .comparison-grid,
        .comparison-tables {
          grid-template-columns: 1fr;
        }
      }
    `;

    document.head.appendChild(style);
  }

  /**
   * Agrega un método como opción de un select.
   *
   * @param {HTMLSelectElement} select - Select donde se agrega la opción.
   * @param {MetodoComparable} metodo - Método a agregar.
   * @returns {void}
   */
  function crearOpcionMetodo(select, metodo) {
    const option = document.createElement('option');
    option.value = metodo.id;
    option.textContent = metodo.label;
    select.appendChild(option);
  }

  /**
   * Crea un campo de formulario con etiqueta e input.
   *
   * @param {Object} opciones - Configuración del campo.
   * @param {string} opciones.id - Id del input.
   * @param {string} opciones.label - Texto de la etiqueta.
   * @param {string} opciones.tipo - Tipo del input.
   * @param {string} opciones.valor - Valor inicial.
   * @param {string} [opciones.paso] - Atributo step.
   * @param {boolean} [opciones.ancho] - Si ocupa todo el ancho.
   * @returns {HTMLElement} Contenedor del campo.
   */
  function crearCampo(opciones) {
    const contenedor = crearElemento('div', opciones.ancho ? 'field wide' : 'field');
    const etiqueta = crearElemento('label', undefined, opciones.label);
    const input = crearElemento('input');

    etiqueta.setAttribute('for', opciones.id);
    input.id = opciones.id;
    input.type = opciones.tipo;
    input.value = opciones.valor;

    if (opciones.paso) {
      input.step = opciones.paso;
    }

    contenedor.append(etiqueta, input);
    return contenedor;
  }

  /**
   * Crea un select de métodos con su etiqueta.
   *
   * @param {string} id - Id del select.
   * @param {string} label - Texto de la etiqueta.
   * @returns {HTMLElement} Contenedor del select.
   */
  function crearSelectMetodos(id, label) {
    const contenedor = crearElemento('div', 'field');
    const etiqueta = crearElemento('label', undefined, label);
    const select = document.createElement('select');

    etiqueta.setAttribute('for', id);
    select.id = id;
    metodosCompatibles.forEach((metodo) => crearOpcionMetodo(select, metodo));

    contenedor.append(etiqueta, select);
    return contenedor;
  }

  /**
   * Crea el panel de comparación en la página y conecta el botón.
   *
   * @returns {void}
   */
  function inicializarComparacion() {
    if (document.getElementById('comparison-run-button')) return;

    inyectarEstilos();

    const app = document.querySelector('.app') || document.body;
    const panel = crearElemento('section', 'panel comparison-panel');

    panel.appendChild(crearElemento('h2', undefined, 'Comparación lado a lado'));
    panel.appendChild(
      crearElemento(
        'p',
        'description',
        'Selecciona dos métodos compatibles, usa los mismos parámetros de entrada y compara ' +
          'su resultado, número de iteraciones, convergencia y tiempo de cálculo.'
      )
    );

    const grid = crearElemento('div', 'comparison-grid');

    grid.appendChild(crearSelectMetodos('comparison-method-a', 'Método A'));
    grid.appendChild(crearSelectMetodos('comparison-method-b', 'Método B'));
    grid.appendChild(
      crearCampo({
        id: 'comparison-function',
        label: 'f(x)',
        tipo: 'text',
        valor: 'x^3 - x - 2',
        ancho: true
      })
    );
    grid.appendChild(
      crearCampo({ id: 'comparison-a', label: 'a / x0', tipo: 'number', valor: '1', paso: 'any' })
    );
    grid.appendChild(
      crearCampo({ id: 'comparison-b', label: 'b / x1', tipo: 'number', valor: '2', paso: 'any' })
    );
    grid.appendChild(
      crearCampo({
        id: 'comparison-tolerance',
        label: 'Tolerancia',
        tipo: 'number',
        valor: '0.0001',
        paso: 'any'
      })
    );
    grid.appendChild(
      crearCampo({
        id: 'comparison-max',
        label: 'Máx. iteraciones',
        tipo: 'number',
        valor: '50',
        paso: '1'
      })
    );

    panel.appendChild(grid);

    const acciones = crearElemento('div', 'comparison-actions');
    const boton = crearElemento('button', undefined, 'Comparar métodos');
    boton.id = 'comparison-run-button';
    boton.type = 'button';
    acciones.appendChild(boton);
    panel.appendChild(acciones);

    const status = crearElemento('p', 'comparison-status');
    status.id = 'comparison-status';
    status.setAttribute('role', 'status');
    panel.appendChild(status);

    const canvas = crearElemento('canvas', 'comparison-chart');
    canvas.id = 'comparison-chart';
    panel.appendChild(canvas);

    const resumen = crearElemento('div');
    resumen.id = 'comparison-summary';
    panel.appendChild(resumen);

    const tablas = crearElemento('div', 'comparison-tables');
    const tablaA = crearElemento('div');
    const tablaB = crearElemento('div');
    tablaA.id = 'comparison-table-a';
    tablaB.id = 'comparison-table-b';
    tablas.append(tablaA, tablaB);
    panel.appendChild(tablas);

    app.appendChild(panel);

    document.getElementById('comparison-method-a').value = 'biseccion';
    document.getElementById('comparison-method-b').value = 'newton';
    boton.addEventListener('click', ejecutarComparacion);
  }

  /**
   * Lee un número finito del formulario.
   *
   * @param {string} id - Id del input.
   * @param {string} nombre - Nombre para el mensaje de error.
   * @returns {number} Valor numérico finito.
   * @throws {Error} Si el valor no es un número finito.
   */
  function leerNumero(id, nombre) {
    const texto = document.getElementById(id).value.trim();

    if (!texto) {
      throw new Error(`${nombre} no puede estar vacío.`);
    }

    const valor = Number(texto);

    if (!Number.isFinite(valor)) {
      throw new Error(`${nombre} debe ser un número finito.`);
    }

    return valor;
  }

  /**
   * Lee y valida los parámetros comunes del formulario.
   *
   * @returns {ParametrosComparacion} Parámetros listos para comparar.
   * @throws {Error} Si algún valor no es válido o la expresión es inválida.
   */
  function leerParametros() {
    const a = leerNumero('comparison-a', 'a');
    const b = leerNumero('comparison-b', 'b');
    const tolerancia = leerNumero('comparison-tolerance', 'La tolerancia');
    const maxIteraciones = leerNumero('comparison-max', 'El máximo de iteraciones');

    if (tolerancia <= 0) {
      throw new Error('La tolerancia debe ser mayor que cero.');
    }

    if (!Number.isInteger(maxIteraciones) || maxIteraciones < 1) {
      throw new Error('El máximo de iteraciones debe ser un entero mayor o igual a 1.');
    }

    return {
      f: compileExpression(document.getElementById('comparison-function').value),
      a,
      b,
      tolerancia,
      maxIteraciones,
      x0: a,
      x1: b
    };
  }

  /**
   * Obtiene el mensaje de un error capturado.
   *
   * @param {*} error - Error capturado.
   * @returns {string} Mensaje legible.
   */
  function mensajeDeError(error) {
    if (error && typeof error.message === 'string' && error.message) {
      return error.message;
    }

    return String(error);
  }

  /**
   * Lee el formulario, ejecuta los dos métodos y muestra el resumen, las tablas
   * y la gráfica. Los errores de un método no impiden mostrar el resultado del otro.
   *
   * @returns {void}
   */
  function ejecutarComparacion() {
    const status = document.getElementById('comparison-status');
    const canvas = document.getElementById('comparison-chart');
    const resumen = document.getElementById('comparison-summary');
    const tablaA = document.getElementById('comparison-table-a');
    const tablaB = document.getElementById('comparison-table-b');

    try {
      const metodoA = obtenerMetodo(document.getElementById('comparison-method-a').value);
      const metodoB = obtenerMetodo(document.getElementById('comparison-method-b').value);

      if (!metodoA || !metodoB) {
        throw new Error('Selecciona dos métodos válidos.');
      }

      if (metodoA.id === metodoB.id) {
        throw new Error('Selecciona dos métodos distintos para comparar.');
      }

      const params = leerParametros();
      const detalle = compararMetodosDetallado([metodoA, metodoB], params);
      const resultadoA = detalle[0];
      const resultadoB = detalle[1];

      renderizarResumen(
        resumen,
        detalle.map((item) => item.fila)
      );

      if (resultadoA.bruto) {
        renderizarTabla(tablaA, metodoA.label, resultadoA.bruto);
      } else {
        renderizarMensaje(
          tablaA,
          metodoA.label,
          resultadoA.fila.error || 'No se pudo ejecutar el método.'
        );
      }

      if (resultadoB.bruto) {
        renderizarTabla(tablaB, metodoB.label, resultadoB.bruto);
      } else {
        renderizarMensaje(
          tablaB,
          metodoB.label,
          resultadoB.fila.error || 'No se pudo ejecutar el método.'
        );
      }

      const serieA = resultadoA.bruto ? construirSerieError(resultadoA.bruto) : [];
      const serieB = resultadoB.bruto ? construirSerieError(resultadoB.bruto) : [];
      dibujarGrafica(canvas, serieA, serieB, metodoA.label, metodoB.label);

      const errores = detalle.filter((item) => item.fila.error).length;
      status.textContent =
        errores === 0
          ? `Comparación ejecutada: ${metodoA.label} vs ${metodoB.label}.`
          : `Comparación ejecutada con ${errores} error(es). Revisa el resumen.`;
    } catch (error) {
      const mensaje = mensajeDeError(error);
      status.textContent = mensaje;
      resumen.replaceChildren();
      renderizarMensaje(tablaA, 'Método A', mensaje);
      renderizarMensaje(tablaB, 'Método B', mensaje);
      dibujarGrafica(canvas, [], [], '', '');
    }
  }

  /**
   * Funciones que no dependen del DOM, publicadas para usarlas desde otros scripts.
   */
  const api = {
    metodosCompatibles,
    normalizeExpression,
    compileExpression,
    compararMetodos,
    compararMetodosDetallado,
    ejecutarMetodo,
    construirParametros,
    crearDerivadaNumerica,
    extraerIteraciones,
    extraerAproximacion,
    extraerError,
    extraerResultadoNumerico,
    construirSerieError,
    obtenerMetodo,
    ejecutarComparacion
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }

  if (typeof window !== 'undefined') {
    window.ChuspaNumericComparacion = api;
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', inicializarComparacion);
    } else {
      inicializarComparacion();
    }
  }
})();
