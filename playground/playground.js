/**
 * @file Playground de ChuspaNumeric.
 * Formulario para elegir un método, cargar parámetros y mostrar
 * el resultado y la tabla de iteraciones.
 *
 * Se carga como script clásico desde index.html.
 *
 * Publicación:
 * - Navegador: window.ChuspaNumericPlayground
 * - CommonJS: module.exports
 */
(function () {
  "use strict";

  /**
   * @typedef {Object} CampoMetodo
   * @property {string} name
   * @property {string} label
   * @property {"number"|"expression"|"json"} type
   * @property {string} value
   * @property {boolean} [wide]
   */

  /**
   * @typedef {Object} MetodoPlayground
   * @property {string} id
   * @property {string} label
   * @property {string} category
   * @property {string[]} exports
   * @property {string} description
   * @property {CampoMetodo[]} fields
   */

  const DEFAULT_MAX_ITER = 50;
  const DEFAULT_TIMEOUT_MS = 30000;

  /** @type {MetodoPlayground[]} */
  const methods = [
    {
      id: "biseccion",
      label: "Bisección",
      category: "Ecuaciones no lineales",
      exports: ["biseccion"],
      description: "Método de intervalo para encontrar una raíz de f(x).",
      fields: [
        { name: "f", label: "f(x)", type: "expression", value: "x^3 - x - 2" },
        { name: "a", label: "a", type: "number", value: "1" },
        { name: "b", label: "b", type: "number", value: "2" },
        { name: "tolerancia", label: "Tolerancia", type: "number", value: "0.0001" },
        { name: "maxIteraciones", label: "Máx. iteraciones", type: "number", value: "50" }
      ]
    },
    {
      id: "newton",
      label: "Newton-Raphson",
      category: "Ecuaciones no lineales",
      exports: ["newtonRaphson"],
      description: "Método abierto que usa f(x), su derivada y un valor inicial.",
      fields: [
        { name: "f", label: "f(x)", type: "expression", value: "x^2 - 2" },
        { name: "df", label: "f'(x)", type: "expression", value: "2*x" },
        { name: "x0", label: "x0", type: "number", value: "1" },
        { name: "tolerancia", label: "Tolerancia", type: "number", value: "0.0001" },
        { name: "maxIteraciones", label: "Máx. iteraciones", type: "number", value: "50" }
      ]
    },
    {
      id: "secante",
      label: "Secante",
      category: "Ecuaciones no lineales",
      exports: ["secante"],
      description: "Método abierto que aproxima la raíz usando dos valores iniciales.",
      fields: [
        { name: "f", label: "f(x)", type: "expression", value: "x^3 - x - 2" },
        { name: "x0", label: "x0", type: "number", value: "1" },
        { name: "x1", label: "x1", type: "number", value: "2" },
        { name: "tolerancia", label: "Tolerancia", type: "number", value: "0.0001" },
        { name: "maxIteraciones", label: "Máx. iteraciones", type: "number", value: "50" }
      ]
    },
    {
      id: "gauss",
      label: "Eliminación Gaussiana",
      category: "Sistemas lineales",
      exports: ["gauss"],
      description: "Resuelve un sistema lineal Ax = b.",
      fields: [
        {
          name: "matriz",
          label: "Matriz A",
          type: "json",
          wide: true,
          value: "[[2,1,-1],[-3,-1,2],[-2,1,2]]"
        },
        {
          name: "vector",
          label: "Vector b",
          type: "json",
          wide: true,
          value: "[8,-11,-3]"
        }
      ]
    },
    {
      id: "horner",
      label: "Horner",
      category: "Polinomios",
      exports: ["evaluarHorner"],
      description: "Evalúa un polinomio en un punto usando el esquema de Horner.",
      fields: [
        {
          name: "coeficientes",
          label: "Coeficientes",
          type: "json",
          wide: true,
          value: "[2,-6,2,-1]"
        },
        { name: "x", label: "x", type: "number", value: "3" }
      ]
    },
    {
      id: "trapecio",
      label: "Regla del Trapecio",
      category: "Integración numérica",
      exports: ["trapecio"],
      description: "Aproxima una integral definida con la regla del trapecio.",
      fields: [
        { name: "f", label: "f(x)", type: "expression", value: "x^2" },
        { name: "a", label: "a", type: "number", value: "0" },
        { name: "b", label: "b", type: "number", value: "2" },
        { name: "n", label: "Subintervalos", type: "number", value: "10" }
      ]
    },
    {
      id: "eulerMejorado",
      label: "Euler mejorado",
      category: "Ecuaciones diferenciales",
      exports: ["eulerMejorado"],
      description: "Aproxima la solución de una EDO de primer orden y' = f(x, y).",
      fields: [
        { name: "f", label: "f(x, y)", type: "expression", value: "x + y" },
        { name: "x0", label: "x0", type: "number", value: "0" },
        { name: "y0", label: "y0", type: "number", value: "1" },
        { name: "h", label: "Paso h", type: "number", value: "0.1" },
        { name: "n", label: "Pasos", type: "number", value: "10" }
      ]
    }
  ];

  /**
   * Convierte la notación ^ en **.
   * @param {string} expression
   * @returns {string}
   */
  function normalizeExpression(expression) {
    return String(expression).replace(/\^/g, "**");
  }

  /**
   * Compila una expresión matemática en una función.
   * @param {string} expression
   * @returns {(x: number, y?: number) => number}
   */
  function compileExpression(expression) {
    const normalized = normalizeExpression(expression);

    return new Function(
      "x",
      "y",
      `
        "use strict";

        const sin = Math.sin;
        const cos = Math.cos;
        const tan = Math.tan;
        const exp = Math.exp;
        const log = Math.log;
        const sqrt = Math.sqrt;
        const abs = Math.abs;
        const pow = Math.pow;
        const pi = Math.PI;
        const e = Math.E;

        return (${normalized});
      `
    );
  }

  /**
   * Funciones disponibles para otros scripts.
   */
  const api = {
    methods,
    normalizeExpression,
    compileExpression,
    callWithFallbacks,
    extractIterations
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }

  if (typeof window !== "undefined") {
    window.ChuspaNumericPlayground = api;
  }

  // No construir la interfaz cuando no existe el DOM.
  if (typeof document === "undefined") return;

  const methodSelect = document.getElementById("method-select");
  const methodDescription = document.getElementById("method-description");
  const paramForm = document.getElementById("param-form");
  const runButton = document.getElementById("run-button");
  const exampleButton = document.getElementById("example-button");
  const rawOutput = document.getElementById("raw-output");
  const table = document.getElementById("result-table");
  const bundleStatus = document.getElementById("bundle-status");

  /**
   * Obtiene los objetos globales donde puede estar cargada la librería.
   * @returns {Object[]}
   */
  function getLibraryRoots() {
    return [
      window.ChuspaNumeric,
      window.chuspanumeric,
      window.ChuspaNumericMath,
      window.chuspanumericMath,
      window.ChuspaNumericJS,
      window.chuspanumericjs
    ].filter(Boolean);
  }

  /**
   * Actualiza el estado del bundle UMD.
   */
  function updateBundleStatus() {
    if (!bundleStatus) return;

    const roots = getLibraryRoots();

    if (roots.length > 0) {
      bundleStatus.textContent =
        "Bundle UMD cargado correctamente desde ../dist/chuspanumeric.umd.js.";
      bundleStatus.className = "status ok";
    } else {
      bundleStatus.textContent =
        "No se detectó el bundle UMD. Verifica que exista dist/chuspanumeric.umd.js.";
      bundleStatus.className = "status error";
    }
  }

  /**
   * Busca una función exportada.
   * @param {string[]} names
   * @returns {Function|null}
   */
  function findExport(names) {
    const roots = getLibraryRoots();
    const lowerNames = names.map((name) => name.toLowerCase());

    for (const root of roots) {
      const found = findInObject(root, lowerNames, new Set(), 0);
      if (found) return found;
    }

    return null;
  }

  /**
   * Búsqueda recursiva de funciones exportadas.
   */
  function findInObject(obj, lowerNames, visited, depth) {
    if (!obj || visited.has(obj) || depth > 4) return null;

    visited.add(obj);

    for (const key of Object.keys(obj)) {
      if (
        lowerNames.includes(key.toLowerCase()) &&
        typeof obj[key] === "function"
      ) {
        return obj[key];
      }
    }

    for (const key of Object.keys(obj)) {
      const value = obj[key];

      if (value && typeof value === "object") {
        const found = findInObject(
          value,
          lowerNames,
          visited,
          depth + 1
        );

        if (found) return found;
      }
    }

    return null;
  }

  /**
   * Llena el selector de métodos.
   */
  function populateMethods() {
    methods.forEach((method) => {
      const option = document.createElement("option");

      option.value = method.id;
      option.textContent = ${method.label} — ${method.category};

      methodSelect.appendChild(option);
    });
  }

  /**
   * Devuelve el método seleccionado.
   */
  function currentMethod() {
    return methods.find(
      (method) => method.id === methodSelect.value
    );
  }

  /**
   * Dibuja los campos del formulario.
   */
  function renderFields() {
    const method = currentMethod();

    if (!method) return;

    methodDescription.textContent = method.description;
    paramForm.innerHTML = "";

    method.fields.forEach((field) => {
      const wrapper = document.createElement("div");
      wrapper.className = field.wide ? "field wide" : "field";

      const label = document.createElement("label");
      label.setAttribute("for", field.name);
      label.textContent = field.label;

      const input =
        field.type === "json"
          ? document.createElement("textarea")
          : document.createElement("input");

      input.id = field.name;
      input.name = field.name;
      input.value = field.value;

      if (field.type === "number") {
        input.type = "number";
        input.step = "any";
      } else if (field.type === "expression") {
        input.type = "text";
      }

      wrapper.appendChild(label);
      wrapper.appendChild(input);
      paramForm.appendChild(wrapper);
    });
  }

  /**
   * Lee los valores del formulario.
   */
  function readValues(method) {
    const values = {};

    method.fields.forEach((field) => {
      const element = document.getElementById(field.name);

      if (!element) {
        throw new Error(No se encontró el campo ${field.name}.);
      }

      const value = element.value.trim();

      if (field.type === "number") {
        if (value === "") {
          throw new Error(El campo ${field.label} es obligatorio.);
        }

        const number = Number(value);

        if (!Number.isFinite(number)) {
          throw new Error(El campo ${field.label} debe ser numérico.);
        }

        values[field.name] = number;

      } else if (field.type === "json") {
        values[field.name] = JSON.parse(value);

      } else if (field.type === "expression") {
        if (!value) {
          throw new Error(La expresión ${field.label} está vacía.);
        }

        values[field.name] = compileExpression(value);
        values[${field.name}Texto] = value;

      } else {
        values[field.name] = value;
      }
    });

    return values;
  }

  /**
   * Valida el límite de iteraciones y la tolerancia.
   */
  function validateIterationParameters(p) {
    const maxIter = p.maxIteraciones === undefined
      ? DEFAULT_MAX_ITER
      : p.maxIteraciones;

    if (
      !Number.isInteger(maxIter) ||
      maxIter <= 0
    ) {
      throw new Error(
        "Máx. iteraciones debe ser un número entero mayor que cero."
      );
    }

    const tolerancia = p.tolerancia;

    if (
      !Number.isFinite(tolerancia) ||
      tolerancia <= 0
    ) {
      throw new Error(
        "La tolerancia debe ser un número mayor que cero."
      );
    }

    return {
      maxIter,
      tolerancia
    };
  }

  /**
   * Ejecuta los métodos utilizando las opciones correctas.
   *
   * IMPORTANTE:
   * La librería recibe maxIter, no maxIteraciones.
   *
   * Los métodos de raíces utilizan exclusivamente la firma
   * basada en objeto de opciones. No se intenta una segunda
   * llamada posicional que pueda ocultar el error original.
   */
  function callWithFallbacks(method, fn, p) {
    if (typeof fn !== "function") {
      throw new Error("La función del método no es válida.");
    }

    // Métodos iterativos de raíces.
    if (
      method.id === "biseccion" ||
      method.id === "newton" ||
      method.id === "secante"
    ) {
      const { maxIter, tolerancia } =
        validateIterationParameters(p);

      if (method.id === "biseccion") {
        if (
          !Number.isFinite(p.a) ||
          !Number.isFinite(p.b) ||
          p.a >= p.b
        ) {
          throw new Error(
            "Intervalo inválido: el extremo a debe ser menor que el extremo b."
          );
        }

        return fn({
          f: p.f,
          a: p.a,
          b: p.b,
          tolerancia,
          maxIter,
          timeoutMs: DEFAULT_TIMEOUT_MS
        });
      }

      if (method.id === "newton") {
        return fn({
          f: p.f,
          df: p.df,
          x0: p.x0,
          tolerancia,
          maxIter,
          timeoutMs: DEFAULT_TIMEOUT_MS
        });
      }

      return fn({
        f: p.f,
        x0: p.x0,
        x1: p.x1,
        tolerancia,
        maxIter,
        timeoutMs: DEFAULT_TIMEOUT_MS
      });
    }

    // Los demás métodos conservan sus llamadas habituales.
    const attempts = {
      gauss: [
        () => fn({
          matriz: p.matriz,
          vector: p.vector,
          A: p.matriz,
          b: p.vector
        }),
        () => fn(p.matriz, p.vector)
      ],

      horner: [
        () => fn({
          coeficientes: p.coeficientes,
          coefficients: p.coeficientes,
          x: p.x
        }),
        () => fn(p.coeficientes, p.x)
      ],

      trapecio: [
        () => fn({
          f: p.f,
          funcion: p.f,
          a: p.a,
          b: p.b,
          n: p.n,
          subintervalos: p.n
        }),
        () => fn(p.f, p.a, p.b, p.n)
      ],

      eulerMejorado: [
        () => fn({
          f: p.f,
          funcion: p.f,
          x0: p.x0,
          y0: p.y0,
          h: p.h,
          n: p.n,
          pasos: p.n
        }),
        () => fn(p.f, p.x0, p.y0, p.h, p.n)
      ]
    };

    const methodAttempts = attempts[method.id];

    if (!methodAttempts) {
      throw new Error(
        No hay una configuración de ejecución para ${method.id}.
      );
    }

    let lastError = null;

    for (const attempt of methodAttempts) {
      try {
        return attempt();
      } catch (error) {
        lastError = error;
      }
    }

    throw lastError || new Error(
      "No se pudo ejecutar el método seleccionado."
    );
  }

  /**
   * Extrae las iteraciones de un resultado.
   */
  function extractIterations(result) {
    if (Array.isArray(result)) return result;

    const keys = [
      "iteraciones",
      "iterations",
      "tabla",
      "table",
      "historial",
      "pasos",
      "steps"
    ];

    for (const key of keys) {
      if (result && Array.isArray(result[key])) {
        return result[key];
      }
    }

    if (result && result.resultado) {
      for (const key of keys) {
        if (Array.isArray(result.resultado[key])) {
          return result.resultado[key];
        }
      }
    }

    return [];
  }

  /**
   * Muestra el resultado como JSON.
   */
  function renderRaw(result) {
    rawOutput.textContent = JSON.stringify(
      result,
      function (_key, value) {
        if (typeof value === "function") {
          return "[Function]";
        }

        return value;
      },
      2
    );
  }

  /**
   * Dibuja la tabla de iteraciones.
   */
  function renderTable(iterations) {
    const thead = table.querySelector("thead");
    const tbody = table.querySelector("tbody");

    thead.innerHTML = "";
    tbody.innerHTML = "";

    if (!iterations.length) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");

      cell.textContent =
        "El resultado no incluye una tabla de iteraciones.";

      row.appendChild(cell);
      tbody.appendChild(row);

      return;
    }

    const columns = Object.keys(iterations[0]);
    const headerRow = document.createElement("tr");

    columns.forEach((column) => {
      const th = document.createElement("th");
      th.textContent = column;
      headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);

    iterations.forEach((item) => {
      const row = document.createElement("tr");

      columns.forEach((column) => {
        const cell = document.createElement("td");
        const value = item[column];

        cell.textContent =
          typeof value === "object" && value !== null
            ? JSON.stringify(value)
            : String(value);

        row.appendChild(cell);
      });

      tbody.appendChild(row);
    });
  }

  /**
   * Ejecuta el método seleccionado.
   */
  function runSelectedMethod() {
    const method = currentMethod();

    if (!method) {
      rawOutput.textContent = "Selecciona un método.";
      renderTable([]);
      return;
    }

    const fn = findExport(method.exports);

    if (!fn) {
      const names = method.exports.join(", ");

      rawOutput.textContent =
        `No se encontró el método exportado para "${method.label}". ` +
        Nombres buscados: ${names}.;

      renderTable([]);
      return;
    }

    try {
      const values = readValues(method);
      const result = callWithFallbacks(method, fn, values);

      renderRaw(result);
      renderTable(extractIterations(result));

    } catch (error) {
      rawOutput.textContent =
        error && error.stack
          ? error.stack
          : String(error);

      renderTable([]);
    }
  }

  /**
   * Vuelve a cargar los valores de ejemplo.
   */
  function loadExample() {
    renderFields();

    rawOutput.textContent =
      "Ejemplo cargado. Presiona Ejecutar.";

    renderTable([]);
  }

  // Eventos de la interfaz.
  methodSelect.addEventListener("change", loadExample);
  runButton.addEventListener("click", runSelectedMethod);
  exampleButton.addEventListener("click", loadExample);

  // Inicialización.
  populateMethods();
  renderFields();
  updateBundleStatus();

})();

/**
 * Carga comparacion.js para el panel de comparación.
 */
(function cargarComparacionLadoALado() {
  if (typeof document === "undefined") return;

  const script = document.createElement("script");

  script.src = "./comparacion.js";
  script.defer = true;

  document.body.appendChild(script);
})();
