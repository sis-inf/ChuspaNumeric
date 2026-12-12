# Protocolo de pruebas manuales del contrato uniforme de retorno y errores

## 1. Objetivo y alcance

### Objetivo

Verificar manualmente que los métodos seleccionados de ChuspaNumeric:

- Devuelven resultados con la estructura uniforme definida en `src/core/contrato.js`.
- Informan correctamente el método y sus parámetros mediante `meta`.
- Registran el tiempo de ejecución en `meta.tiempo_ms`.
- Indican el estado de convergencia mediante `convergio`.
- Lanzan errores tipados cuando reciben entradas inválidas o se presenta una condición de dominio no permitida.

### Alcance funcional

Se comprobarán métodos representativos de estas áreas:

- Sistemas lineales: Gauss y Jacobi.
- Integración numérica: regla del trapecio.
- Aprendizaje automático: descenso de gradiente.
- Interfaz de línea de comandos: bisección y Newton-Raphson.
- Playground: carga de la interfaz y del bundle UMD.

La inspección del contrato uniforme se realizará mediante importaciones ESM desde el código fuente. La CLI y el Playground se verificarán como interfaces de uso, sin asumir que exponen directamente todas las propiedades del objeto interno.

### Rutas y pantallas

| Elemento | Ruta o ubicación | Verificación |
|---|---|---|
| Contrato uniforme | `src/core/contrato.js` | Estructura del resultado y propiedades opcionales. |
| Errores tipados | `src/core/errores.js` | Nombre y tipo de las excepciones. |
| API pública | `src/index.js` | Importación de métodos públicos. |
| Descenso de gradiente | `src/ml/descenso_gradiente.js` | Contrato y validación de dimensiones. |
| CLI | `src/cli/trazo-cli.js` | Ayuda y ejecución de métodos disponibles. |
| Playground | `playground/index.html` | Carga de la interfaz en el navegador. |
| Bundle UMD | `dist/chuspanumeric.umd.js` | Disponibilidad y carga del bundle. |

### Fuera de alcance

- Modificar las implementaciones de los métodos.
- Cambiar el contrato uniforme o las clases de error.
- Corregir defectos encontrados durante la ejecución.
- Evaluar rendimiento de carga o realizar pruebas de estrés.
- Comprobar métodos que no estén incluidos en los casos de este protocolo.

## 2. Entorno y precondiciones

### Requisitos

- Node.js 18 o superior.
- npm instalado.
- Navegador moderno actualizado.
- Repositorio ChuspaNumeric descargado.
- Acceso a una terminal ubicada en la raíz del repositorio.

### Preparación del entorno


Desde la raíz del proyecto:

1. Comprobar la versión de Node.js:

   ```bash
   node --version
   ```

2. Comprobar la versión de npm:

   ```bash
   npm --version
   ```

3. Instalar las dependencias:

   ```bash
   npm install
   ```

4. Generar los bundles de distribución:


   ```bash
   npm run build
   ```


5. Comprobar que los archivos principales existen:

   ```bash
   ls src/core/contrato.js src/core/errores.js src/index.js
   ```

6. Consultar los comandos disponibles en la CLI:

   ```bash
   node src/cli/trazo-cli.js --help
   ```

7. Para las pruebas del Playground, comprobar que existen `playground/index.html` y `dist/chuspanumeric.umd.js`.

8. Abrir `playground/index.html` en un navegador moderno. Utilizar las herramientas de desarrollo para revisar la consola y la carga del bundle.

### Fragmento de inspección del contrato

Guardar temporalmente el siguiente código en un archivo `.mjs` ubicado en la raíz del repositorio:

```js
import {
  gauss,
  jacobi,
  trapecio,
  biseccion,
  lagrange,
  euler,
  diferenciaCentrada,
  calcularRango,
  evaluarHorner,
  regresionPolinomial,
} from "./src/index.js";
import { descensoGradiente } from "./src/ml/descenso_gradiente.js";

function inspeccionar(nombre, resultado) {
  console.log(`\n--- ${nombre} ---`);
  console.log("Tipo:", typeof resultado);

  if (resultado === null || typeof resultado !== "object") {
    console.log("Valor devuelto:", resultado);
    console.log("Contrato uniforme: no");
    return;
  }

  console.log("Claves:", Object.keys(resultado));
  console.log("Resultado:", resultado.resultado);
  console.log("Convergió:", resultado.convergio);
  console.log("Método:", resultado.meta?.metodo);
  console.log("Parámetros:", resultado.meta?.parametros);
  console.log("Tiempo:", resultado.meta?.tiempo_ms);

  const clavesContrato = [
    "resultado",
    "iteraciones",
    "convergio",
    "mensaje",
    "meta",
  ];

  const cumpleContrato = clavesContrato.every(
    clave => Object.hasOwn(resultado, clave)
  );

  console.log("Contrato uniforme:", cumpleContrato ? "sí" : "no");
}

const resultados = [
  ["Gauss", gauss({ A: [[2, 1], [1, 3]], b: [5, 6] })],
  ["Jacobi", jacobi({ A: [[4, 1], [2, 5]], b: [6, 7] })],
  ["Trapecio", trapecio({ f: x => x ** 2, a: 0, b: 1, n: 4 })],
  [
    "Descenso del gradiente",
    descensoGradiente({
      f: x => x ** 2,
      grad: x => 2 * x,
      x0: 4,
      tasaAprendizaje: 0.1,
      tolerancia: 1e-4,
      maxIter: 100,
    }),
  ],
  ["Bisección (no lineales)", biseccion({ f: x => x * x - 2, a: 1, b: 2 })],
  ["Lagrange (interpolación)", lagrange({ puntos: [[0, 1], [1, 3], [2, 5]], x: 1.5 })],
  ["Euler (EDO)", euler({ f: (x, y) => y, x0: 0, y0: 1, h: 0.1, xFinal: 0.2 })],
  ["Diferencia centrada", diferenciaCentrada(x => x * x, 2, 0.001)],
  ["Rango (matricial)", calcularRango({ A: [[1, 2], [2, 4]] })],
  ["Horner (polinomios)", evaluarHorner([1, -3, 2], 2)],
  ["Regresión polinomial (análisis)", regresionPolinomial([0, 1, 2], [1, 3, 5], 1)],
];

for (const [nombre, resultado] of resultados) {
  inspeccionar(nombre, resultado);
}
```

Ejecutar el archivo temporal con:

```bash
node nombre-del-archivo.mjs
```

El archivo temporal no forma parte de los entregables. La inspección de Horner permite registrar expresamente si el método devuelve un valor escalar en lugar de la estructura uniforme.
## 3. Casos de prueba

### NUM-CTR-01. Resultado válido de eliminación Gaussiana

- **Tipo:** Válido.
- **Escenario:** Resolver un sistema lineal con solución conocida.
- **Datos de entrada:**

  ```js
  {
    A: [[2, 1], [1, 3]],
    b: [5, 6]
  }
  ```

- **Pasos:**
  1. Importar `gauss` desde `src/index.js`.
  2. Ejecutar el método con los datos indicados.
  3. Inspeccionar las claves del objeto retornado.
  4. Revisar los metadatos.
- **Resultado esperado:**
  - El objeto contiene `resultado`, `iteraciones`, `convergio`, `mensaje` y `meta`.
  - La solución es aproximadamente `[1.8, 1.4]`.
  - `convergio` es `true`.
  - `meta.metodo` identifica la eliminación Gaussiana.
  - `meta.parametros` contiene información del problema.
  - `meta.tiempo_ms` es numérico y no negativo.

### NUM-CTR-02. Resultado válido del método de Jacobi

- **Tipo:** Válido.
- **Escenario:** Resolver un sistema lineal mediante Jacobi.
- **Datos de entrada:**

  ```js
  {
    A: [[4, 1], [2, 5]],
    b: [6, 7],
    tolerancia: 1e-6,
    maxIter: 100
  }
  ```

- **Pasos:**
  1. Importar `jacobi` desde `src/index.js`.
  2. Ejecutar el método.
  3. Inspeccionar el objeto retornado.
  4. Revisar `meta.metodo`, `meta.parametros` y `meta.tiempo_ms`.
- **Resultado esperado:**
  - Se devuelve la estructura uniforme.
  - La solución se aproxima a `[23/18, 8/9]`.
  - `convergio` es `true`.
  - Los metadatos identifican el método y sus parámetros.
  - El tiempo es numérico y no negativo.

### NUM-CTR-03. Resultado válido de integración por trapecios

- **Tipo:** Válido.
- **Escenario:** Calcular una integral definida.
- **Datos de entrada:**

  ```js
  {
    f: x => x ** 2,
    a: 0,
    b: 1,
    n: 4
  }
  ```

- **Pasos:**
  1. Importar `trapecio` desde `src/index.js`.
  2. Ejecutar el método.
  3. Inspeccionar el objeto retornado.
  4. Revisar sus metadatos e iteraciones.
- **Resultado esperado:**
  - El resultado numérico es `0.34375`.
  - `convergio` es `true`.
  - Se devuelve la estructura uniforme.
  - `meta.metodo` identifica el método del trapecio.
  - Los parámetros y el tiempo están registrados.

### NUM-CTR-04. Resultado válido de descenso del gradiente

- **Tipo:** Válido.
- **Escenario:** Minimizar una función cuadrática.
- **Datos de entrada:**

  ```js
  {
    f: x => x ** 2,
    grad: x => 2 * x,
    x0: 4,
    tasaAprendizaje: 0.1,
    tolerancia: 1e-4,
    maxIter: 100
  }
  ```

- **Pasos:**
  1. Importar `descensoGradiente` desde `src/ml/descenso_gradiente.js`.
  2. Ejecutar el método.
  3. Inspeccionar el resultado y sus metadatos.
- **Resultado esperado:**
  - Se devuelve un resultado estructurado.
  - `convergio` es `true`.
  - El valor final se aproxima a cero.
  - `meta.metodo` identifica `descenso-gradiente`.
  - Los parámetros y el tiempo están registrados.

### NUM-CTR-05. Integración con límites iguales

- **Tipo:** Borde.
- **Escenario:** Evaluar una integral con límites iguales.
- **Datos de entrada:**

  ```js
  {
    f: x => x ** 2,
    a: 2,
    b: 2,
    n: 4
  }
  ```

- **Pasos:**
  1. Ejecutar `trapecio` con los datos indicados.
  2. Inspeccionar el resultado.
  3. Revisar las iteraciones y los metadatos.
- **Resultado esperado:**
  - El resultado es `0`.
  - `convergio` es `true`.
  - La lista de iteraciones está vacía.
  - Se conservan los metadatos del método.

### NUM-CTR-06. Integración con límites invertidos

- **Tipo:** Borde.
- **Escenario:** Calcular una integral con el límite inferior mayor que el superior.
- **Datos de entrada:**

  ```js
  {
    f: x => x,
    a: 1,
    b: 0,
    n: 4
  }
  ```

- **Pasos:**
  1. Ejecutar `trapecio` con los límites indicados.
  2. Inspeccionar el resultado.
- **Resultado esperado:**
  - El resultado es aproximadamente `-0.5`.
  - El signo refleja la inversión de los límites.
  - Se devuelve la estructura uniforme.

### NUM-CTR-07. No convergencia de Jacobi

- **Tipo:** Borde.
- **Escenario:** Limitar las iteraciones para comprobar el estado de no convergencia.
- **Datos de entrada:**

  ```js
  {
    A: [[4, 1], [2, 5]],
    b: [6, 7],
    x0: [0, 0],
    tolerancia: 1e-15,
    maxIter: 1
  }
  ```

- **Pasos:**
  1. Ejecutar `jacobi` con una iteración máxima.
  2. Inspeccionar `convergio`.
  3. Revisar `iteraciones`, `mensaje` y `meta`.
- **Resultado esperado:**
  - El método devuelve un resultado estructurado.
  - `convergio` es `false`.
  - Se registra la iteración ejecutada.
  - El mensaje informa que no se alcanzó la convergencia.
  - Se incluyen `meta.metodo`, `meta.parametros` y `meta.tiempo_ms`.

### NUM-CTR-08. Matriz no cuadrada en Jacobi

- **Tipo:** Inválido.
- **Escenario:** Proporcionar una matriz que no sea cuadrada.
- **Datos de entrada:**

  ```js
  {
    A: [[1, 2]],
    b: [1]
  }
  ```

- **Pasos:**
  1. Ejecutar `jacobi` con los datos indicados.
  2. Capturar la excepción.
  3. Inspeccionar `error.name` y `error.message`.
- **Resultado esperado:**
  - Se produce un error `ErrorParametros`.
  - El mensaje permite identificar el problema de dimensiones.

### NUM-CTR-09. Diagonal nula en Jacobi

- **Tipo:** Inválido.
- **Escenario:** Proporcionar una matriz con un elemento diagonal igual a cero.
- **Datos de entrada:**

  ```js
  {
    A: [[0]],
    b: [1]
  }
  ```

- **Pasos:**
  1. Ejecutar `jacobi`.
  2. Capturar la excepción.
  3. Inspeccionar el nombre y el mensaje del error.
- **Resultado esperado:**
  - Se produce un error `ErrorDominio`.
  - El error identifica el problema de la diagonal nula.

### NUM-CTR-10. Pivote nulo en eliminación Gaussiana

- **Tipo:** Inválido.
- **Escenario:** Proporcionar un sistema cuyo primer pivote sea nulo.
- **Datos de entrada:**

  ```js
  {
    A: [[0, 1], [1, 1]],
    b: [1, 2]
  }
  ```

- **Pasos:**
  1. Ejecutar `gauss`.
  2. Capturar la excepción.
  3. Inspeccionar `error.name` y `error.message`.
- **Resultado esperado:**
  - Se produce un error `ErrorDominio`.
  - El mensaje identifica el problema del pivote.

### NUM-CTR-11. Dimensión incorrecta del gradiente

- **Tipo:** Inválido.
- **Escenario:** Proporcionar un gradiente cuya dimensión no coincide con el punto inicial.
- **Datos de entrada:**

  ```js
  {
    f: x => x[0] ** 2 + x[1] ** 2,
    grad: () => [1],
    x0: [1, 2]
  }
  ```

- **Pasos:**
  1. Ejecutar `descensoGradiente`.
  2. Capturar la excepción.
  3. Inspeccionar `error.name` y `error.message`.
- **Resultado esperado:**
  - Se produce un error `ErrorTamano`.
  - El error identifica la incompatibilidad de dimensiones.

### NUM-CTR-12. Ejecución de bisección mediante CLI

- **Tipo:** Válido.
- **Escenario:** Ejecutar el método de bisección desde la terminal.
- **Comando:**

  ```bash
  node src/cli/trazo-cli.js biseccion --f "x^2-4" --a 0 --b 3 --tol 0.0001
  ```

- **Pasos:**
  1. Abrir una terminal en la raíz del repositorio.
  2. Ejecutar el comando.
  3. Observar la salida.
  4. Registrar el resultado mostrado.
- **Resultado esperado:**
  - El CLI ejecuta bisección sin errores de argumentos.
  - La raíz aproximada es cercana a `2`.
  - La salida permite identificar el resultado de la operación.
  - No se presupone que el CLI exponga todas las propiedades internas del contrato.

### NUM-CTR-13. Carga del Playground y bundle UMD

- **Tipo:** Válido.
- **Escenario:** Comprobar la carga de la interfaz y del bundle distribuido.
- **Elementos:**
  - `playground/index.html`
  - `dist/chuspanumeric.umd.js`
  - Consola del navegador.
- **Pasos:**
  1. Confirmar que existe el bundle UMD.
  2. Abrir `playground/index.html` en un navegador moderno.
  3. Abrir las herramientas de desarrollo.
  4. Revisar la pestaña Console.
  5. Revisar la pestaña Network.
  6. Comprobar que la interfaz se muestra correctamente.
- **Resultado esperado:**
  - El bundle se carga sin error de recurso no encontrado.
  - No aparecen errores relacionados con la carga del bundle.
  - La interfaz del Playground se muestra correctamente.
  - Si el bundle no está disponible, registrar el caso como bloqueado e indicar la causa.

### NUM-CTR-14 — Método no lineal: bisección

**Tipo:** Válido.

**Escenario:** Verificar que el método de bisección, invocado directamente desde la API, devuelve un resultado conforme al contrato uniforme.

**Datos de entrada:**

```js
biseccion({ f: x => x * x - 2, a: 1, b: 2 })
```

**Pasos de ejecución:**

1. Importar `biseccion` desde `src/index.js`.
2. Ejecutar el método con los parámetros indicados.
3. Inspeccionar el tipo y las propiedades del objeto devuelto.
4. Comprobar los datos del resultado y los metadatos.

**Resultado esperado:**

- El retorno es un objeto.
- Contiene las propiedades `resultado`, `iteraciones`, `convergio`, `mensaje` y `meta`.
- `iteraciones` es un arreglo.
- `resultado` se aproxima a `Math.sqrt(2)`.
- `convergio` es `true`.
- `meta.metodo` es `biseccion`.
- `meta.parametros` contiene `a: 1`, `b: 2`, `tolerancia: 1e-6`, `maxIter: 100` y `timeoutMs: null`.
- `meta.tiempo_ms` es un número mayor o igual a cero.

---

### NUM-CTR-15 — Interpolación: método de Lagrange

**Tipo:** Válido.

**Escenario:** Comprobar que el método de Lagrange devuelve el resultado y los metadatos correspondientes al contrato uniforme.

**Datos de entrada:**

```js
lagrange({ puntos: [[0, 1], [1, 3], [2, 5]], x: 1.5 })
```

**Pasos de ejecución:**

1. Importar `lagrange` desde `src/index.js`.
2. Ejecutar la interpolación con los puntos y el valor indicados.
3. Inspeccionar el tipo y las propiedades del objeto devuelto.
4. Comprobar el resultado y los metadatos.

**Resultado esperado:**

- El retorno es un objeto.
- Contiene `resultado`, `iteraciones`, `convergio`, `mensaje` y `meta`.
- `iteraciones` es un arreglo.
- `resultado` es aproximadamente `4`.
- `convergio` es `true`.
- `meta.metodo` es `lagrange`.
- `meta.parametros` contiene los puntos y el valor de evaluación.
- `meta.tiempo_ms` es exactamente `0`.

---

### NUM-CTR-16 — Ecuaciones diferenciales: método de Euler

**Tipo:** Válido.

**Escenario:** Verificar que el método de Euler devuelve una aproximación estructurada y metadatos conforme al contrato uniforme.

**Datos de entrada:**

```js
euler({ f: (x, y) => y, x0: 0, y0: 1, h: 0.1, xFinal: 0.2 })
```

**Pasos de ejecución:**

1. Importar `euler` desde `src/index.js`.
2. Ejecutar el método con los parámetros indicados.
3. Inspeccionar el tipo y las propiedades del objeto devuelto.
4. Comprobar los puntos calculados y los metadatos.

**Resultado esperado:**

- El retorno es un objeto.
- Contiene `resultado`, `iteraciones`, `convergio`, `mensaje` y `meta`.
- `iteraciones` es un arreglo.
- `resultado` contiene los puntos calculados.
- La última aproximación de `y` es cercana a `1.21`.
- `convergio` es `true`.
- `meta.metodo` es `Euler`.
- `meta.parametros` contiene `x0: 0`, `y0: 1`, `h: 0.1` y `xFinal: 0.2`.
- `meta.tiempo_ms` es un número mayor o igual a cero.

---

### NUM-CTR-17 — Diferenciación numérica: diferencia centrada

**Tipo:** Válido.

**Escenario:** Comprobar que la API de diferencias numéricas devuelve un resultado acompañado de las propiedades del contrato uniforme.

**Datos de entrada:**

```js
diferenciaCentrada(x => x * x, 2, 0.001)
```

**Pasos de ejecución:**

1. Importar `diferenciaCentrada` desde `src/index.js`.
2. Ejecutar el método con la función y los parámetros indicados.
3. Inspeccionar el tipo y las propiedades del objeto devuelto.
4. Comprobar el resultado y los metadatos.

**Resultado esperado:**

- El retorno es un objeto.
- Contiene `resultado`, `iteraciones`, `convergio`, `mensaje` y `meta`.
- `iteraciones` es un arreglo.
- `resultado` es aproximadamente `4`.
- `convergio` es `true`.
- `meta.metodo` es `diferenciaCentrada`.
- `meta.parametros` contiene `x: 2` y `h: 0.001`.
- `meta.tiempo_ms` es un número mayor o igual a cero.

---

### NUM-CTR-18 — Métodos matriciales: cálculo del rango

**Tipo:** Válido.

**Escenario:** Verificar que el cálculo del rango de una matriz devuelve el resultado y los metadatos del contrato uniforme.

**Datos de entrada:**

```js
calcularRango({ A: [[1, 2], [2, 4]] })
```

**Pasos de ejecución:**

1. Importar `calcularRango` desde `src/index.js`.
2. Ejecutar el método con la matriz indicada.
3. Inspeccionar el tipo y las propiedades del objeto devuelto.
4. Comprobar el rango calculado y los metadatos.

**Resultado esperado:**

- El retorno es un objeto.
- Contiene `resultado`, `iteraciones`, `convergio`, `mensaje` y `meta`.
- `iteraciones` es un arreglo.
- `resultado` es `1`.
- `convergio` es `true`.
- `meta.metodo` es `eliminacion-gaussiana`.
- `meta.parametros.filas` es `2`.
- `meta.parametros.columnas` es `2`.
- `meta.tiempo_ms` es un número mayor o igual a cero.

---

### NUM-CTR-19 — Polinomios: evaluación mediante Horner

**Tipo:** Válido.

**Escenario:** Comprobar el contrato uniforme para una entrada válida de evaluación polinomial y registrar cualquier desviación observada en la implementación.

**Datos de entrada:**

```js
evaluarHorner([1, -3, 2], 2)
```

**Pasos de ejecución:**

1. Importar `evaluarHorner` desde `src/index.js`.
2. Ejecutar el método con los coeficientes y el valor indicados.
3. Inspeccionar el tipo y el contenido del retorno.
4. Comparar el retorno observado con las propiedades exigidas por el contrato uniforme.
5. Registrar cualquier diferencia como desviación, sin modificar la implementación durante esta prueba.

**Resultado esperado:**

- Según el contrato uniforme, el retorno debe ser un objeto.
- Debe contener `resultado`, `iteraciones`, `convergio`, `mensaje` y `meta`.
- `resultado` debe corresponder al valor numérico de la evaluación.
- `convergio` debe indicar el estado de la operación.
- `meta` debe contener `metodo`, `parametros` y `tiempo_ms`.
- La ejecución debe registrarse como desviación si el método devuelve un número en lugar del objeto exigido por el contrato.

**Comportamiento observado en la implementación comprobada:**

- El retorno es directamente un valor de tipo `number`.
- Para los datos indicados, el resultado observado es `0`.
- El retorno no contiene las propiedades del contrato uniforme.

**Criterio de registro:** Esta prueba debe registrarse como una desviación del contrato, no como superada. Se debe consignar el tipo y el valor realmente devueltos, indicando que faltan las propiedades uniformes. No se debe confundir la coincidencia del resultado numérico con el cumplimiento del contrato.

---

### NUM-CTR-20 — Análisis: regresión polinomial

**Tipo:** Válido.

**Escenario:** Comprobar que la regresión polinomial devuelve los coeficientes calculados y las propiedades del contrato uniforme.

**Datos de entrada:**

```js
regresionPolinomial([0, 1, 2], [1, 3, 5], 1)
```

**Pasos de ejecución:**

1. Importar `regresionPolinomial` desde `src/index.js`.
2. Ejecutar el método con los datos y el grado indicados.
3. Inspeccionar el tipo y las propiedades del objeto devuelto.
4. Comprobar los coeficientes, el coeficiente de determinación y los metadatos.

**Resultado esperado:**

- El retorno es un objeto.
- Contiene `resultado`, `iteraciones`, `convergio`, `mensaje` y `meta`.
- `resultado.coeficientes` se aproxima a `[1, 2]`.
- `resultado.r2` se aproxima a `1`.
- `convergio` es `true`.
- `meta.metodo` es `regresion-polinomial`.
- `meta.parametros.n` es `3` y `meta.parametros.grado` es `1`.
- `meta.tiempo_ms` es un número mayor o igual a cero.
- Pueden existir propiedades adicionales como `coeficientes`, `r2` y `prediccion`, sin considerarlas parte de las cinco propiedades obligatorias del contrato.

---

## 4. Plantilla de registro de resultados

Registrar el resultado de cada caso ejecutado y adjuntar evidencia verificable. Cuando se confirme un defecto, registrar el número del issue correspondiente.

Si el comportamiento observado no cumple el resultado esperado, marcar el estado como **Falla** y describir la desviación en la columna **Resultado real**. Adjuntar evidencia verificable y registrar el issue correspondiente cuando exista. No marcar un caso como **Pasa** únicamente porque el valor numérico obtenido sea correcto si incumple el contrato uniforme de retorno.

| ID | Resultado real | Estado (Pasa/Falla/Bloqueado) | Evidencia | Bug (#) |
|---|---|---|---|---|
| NUM-CTR-01 | | | | |
| NUM-CTR-02 | | | | |
| NUM-CTR-03 | | | | |
| NUM-CTR-04 | | | | |
| NUM-CTR-05 | | | | |
| NUM-CTR-06 | | | | |
| NUM-CTR-07 | | | | |
| NUM-CTR-08 | | | | |
| NUM-CTR-09 | | | | |
| NUM-CTR-10 | | | | |
| NUM-CTR-11 | | | | |
| NUM-CTR-12 | | | | |
| NUM-CTR-13 | | | | |
| NUM-CTR-14 | | | | |
| NUM-CTR-15 | | | | |
| NUM-CTR-16 | | | | |
| NUM-CTR-17 | | | | |
| NUM-CTR-18 | | | | |
| NUM-CTR-19 | | | | |
| NUM-CTR-20 | | | | |