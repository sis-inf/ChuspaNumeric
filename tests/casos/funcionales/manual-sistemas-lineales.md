# Plan de pruebas funcionales manuales: sistemas de ecuaciones lineales

## Objetivo y alcance

Verificar de forma manual y comparativa los métodos de `src/lineales/` de
ChuspaNumeric con casos reproducibles: sistemas con solución exacta conocida,
condiciones de borde (pivote cero, matriz singular, convergencia limitada) y
entradas inválidas (dimensiones incompatibles, `omega` fuera de rango, matrices
no simétricas o no definidas positivas).

Este documento corresponde a la planificación de pruebas del issue #1857. No
contiene resultados de ejecución ni modifica los algoritmos.

### Funcionalidades cubiertas

| Método | Archivo | Función exportada | Interfaz |
| --- | --- | --- | --- |
| Eliminación gaussiana | `src/lineales/gauss.js` | `gauss({ A, b })` | API y Playground |
| Gauss-Jordan | `src/lineales/gauss-jordan.js` | `gaussJordan({ A, b })` | API |
| Gauss con pivoteo parcial | `src/lineales/gauss-pivoteo-parcial.js` | `gaussPivoteoParcial({ A, b })` | API |
| Descomposición LU | `src/lineales/lu.js` | `lu({ A, b })` | API |
| Cholesky | `src/lineales/cholesky.js` | `descomposicionCholesky(A)`, `resolverCholesky(L, b)` | API |
| Jacobi | `src/lineales/jacobi.js` | `jacobi({ A, b, x0, tolerancia, maxIter })` | API |
| Gauss-Seidel | `src/lineales/gauss-seidel.js` | `gaussSeidel({ A, b, x0, tolerancia, maxIter })` | API |
| SOR | `src/lineales/sor.js` | `sor({ A, b, x0, omega, tolerancia, maxIter })` | API |
| Determinante | `src/lineales/determinant.js` | `det2x2(m)`, `det3x3(m)` | API |
| Inversa | `src/lineales/inversa.js` | `calcularInversa({ A })` | API |

### Fuera de alcance

- La CLI (`node src/cli/trazo-cli.js`): en `dev` solo expone `biseccion` y
  `newtonRaphson`, no métodos lineales. Se usa únicamente para confirmar esa
  limitación (ver precondiciones).
- Rendimiento con matrices grandes, precisión con matrices mal condicionadas,
  métodos de `src/matricial/` y pruebas automatizadas con Jest.

## Entorno y precondiciones

- Git, Node.js 18 o superior y npm.
- Copia actualizada de la rama `dev`; registrar el commit probado.
- Dependencias instaladas desde la raíz del repositorio con `npm install`.
- Navegador moderno (Chrome, Firefox o Edge actualizados) para
  `playground/index.html`.

```bash
npm install
node --version
npm --version
git rev-parse HEAD
```

### Estado del bundle UMD para el Playground

`playground/index.html` carga `dist/chuspanumeric.umd.js`. La carpeta `dist/`
no se versiona, así que antes de usar el Playground:

1. Comprobar si existe `dist/chuspanumeric.umd.js`.
2. Si no existe, ejecutar `npm run build` y volver a comprobarlo.
3. Si el bundle no se genera, marcar como `Bloqueado` la parte de Playground de
   los casos afectados y registrar la salida de `npm run build` como evidencia.

### Confirmación de la CLI

```bash
node src/cli/trazo-cli.js --help
```

Resultado esperado: la ayuda lista solo `biseccion` y `newtonRaphson`. Por eso
los casos de este plan se ejecutan con la API de JavaScript y, cuando se indica,
en el Playground.

### API de JavaScript

Desde la raíz del repositorio, abrir la consola de Node.js con `node` e
importar los métodos:

```js
const { gauss } = await import('./src/lineales/gauss.js');
const { gaussJordan } = await import('./src/lineales/gauss-jordan.js');
const { gaussPivoteoParcial } = await import('./src/lineales/gauss-pivoteo-parcial.js');
const { lu } = await import('./src/lineales/lu.js');
const { descomposicionCholesky, resolverCholesky } = await import('./src/lineales/cholesky.js');
const { jacobi } = await import('./src/lineales/jacobi.js');
const { gaussSeidel } = await import('./src/lineales/gauss-seidel.js');
const { sor } = await import('./src/lineales/sor.js');
const { det2x2, det3x3 } = await import('./src/lineales/determinant.js');
const { calcularInversa } = await import('./src/lineales/inversa.js');
```

Para los casos que deben lanzar un error, ejecutar la instrucción dentro de un
`try/catch` y registrar el nombre y el mensaje:

```js
try { /* instrucción del caso */ } catch (e) { console.log(e.name, '|', e.message); }
```

### Datos de referencia

| Nombre | Matriz `A` | Vector `b` | Solución exacta |
| --- | --- | --- | --- |
| `A3` | `[[2,1,-1],[-3,-1,2],[-2,1,2]]` | `[8,-11,-3]` | `x = [2, 3, -1]` |
| `SPD` (simétrica definida positiva) | `[[4,12,-16],[12,37,-43],[-16,-43,98]]` | `[0,6,39]` | `x = [1, 1, 1]`; `L = [[2,0,0],[6,1,0],[-8,5,3]]` |
| `DD` (diagonalmente dominante) | `[[10,-1,2],[-1,11,-1],[2,-1,10]]` | `[6,25,-11]` | `x = [217/208, 59/26, -225/208] ≈ [1.0432692, 2.2692308, -1.0817308]` |

Se pueden declarar en la consola para no repetirlos:

```js
const A3 = [[2,1,-1],[-3,-1,2],[-2,1,2]], b3 = [8,-11,-3];
const SPD = [[4,12,-16],[12,37,-43],[-16,-43,98]];
const DD = [[10,-1,2],[-1,11,-1],[2,-1,10]], bDD = [6,25,-11];
```

### Criterios generales

- Métodos directos: cada componente de `resultado` (o `resultado.x`) difiere de
  la solución exacta en `1e-9` o menos, y `convergio` es `true`.
- Métodos iterativos con `tolerancia: 1e-8`: cada componente difiere de la
  solución exacta en `1e-6` o menos, `convergio` es `true` y la cantidad de
  iteraciones no supera `maxIter`.
- Casos inválidos: se comprueba el **tipo** de error (`ErrorParametros` o
  `ErrorDominio`) y la idea del mensaje; no se exige el texto idéntico.

## Casos de prueba

### NUM-LIN-01

- **ID:** NUM-LIN-01
- **Tipo:** Válido
- **Escenario:** sistema 3x3 con solución exacta conocida por eliminación
  gaussiana, en API y Playground.
- **Datos de entrada concretos:**
  - API: `gauss({ A: A3, b: b3 })`
  - Playground, método «Eliminación Gaussiana»: Matriz A
    `[[2,1,-1],[-3,-1,2],[-2,1,2]]`, Vector b `[8,-11,-3]`.
- **Pasos de ejecución:**
  1. Importar `gauss` y declarar `A3` y `b3` en la consola de Node.js.
  2. Ejecutar `gauss({ A: A3, b: b3 })` y guardar la salida.
  3. Abrir `playground/index.html` y elegir «Eliminación Gaussiana».
  4. Escribir la matriz y el vector indicados y ejecutar el cálculo.
  5. Comparar ambas salidas con la solución exacta.
- **Resultado esperado verificable:** en ambas interfaces la solución es
  `[2, 3, -1]` y `convergio` es `true`.

### NUM-LIN-02

- **ID:** NUM-LIN-02
- **Tipo:** Válido
- **Escenario:** el mismo sistema 3x3 con Gauss-Jordan, pivoteo parcial y LU
  da la misma solución.
- **Datos de entrada concretos:**
  - `gaussJordan({ A: A3, b: b3 })`
  - `gaussPivoteoParcial({ A: A3, b: b3 })`
  - `lu({ A: A3, b: b3 })`
- **Pasos de ejecución:**
  1. Importar los tres métodos y declarar `A3` y `b3`.
  2. Ejecutar cada instrucción y guardar su salida.
  3. Comparar cada solución con `[2, 3, -1]` usando el criterio de `1e-9`.
  4. En LU, comprobar que `L × U` reproduce `A3`.
- **Resultado esperado verificable:** las tres soluciones coinciden con
  `[2, 3, -1]` (el pivoteo parcial puede mostrar `3.0000000000000004` y
  `-0.9999999999999999`, dentro de la tolerancia). LU devuelve `resultado.x`,
  `resultado.L = [[1,0,0],[-1.5,1,0],[-1,4,1]]` y
  `resultado.U = [[2,1,-1],[0,0.5,0.5],[0,0,-1]]`.

### NUM-LIN-03

- **ID:** NUM-LIN-03
- **Tipo:** Válido
- **Escenario:** factorización y resolución de Cholesky con una matriz simétrica
  definida positiva.
- **Datos de entrada concretos:**
  - `const fact = descomposicionCholesky(SPD);`
  - `resolverCholesky(fact.resultado.L, [0, 6, 39])`
- **Pasos de ejecución:**
  1. Importar ambas funciones de Cholesky y declarar `SPD`.
  2. Ejecutar la factorización y guardar `fact.resultado.L`.
  3. Ejecutar `resolverCholesky` con esa `L` y el vector indicado.
  4. Comparar `L` y `x` con los datos de referencia.
- **Resultado esperado verificable:**
  `fact.resultado.L = [[2,0,0],[6,1,0],[-8,5,3]]` y la resolución devuelve
  `resultado.x = [1, 1, 1]`, ambas con `convergio: true`.

### NUM-LIN-04

- **ID:** NUM-LIN-04
- **Tipo:** Inválido
- **Escenario:** Cholesky con matriz simétrica que no es definida positiva.
- **Datos de entrada concretos:** `descomposicionCholesky([[1,2],[2,1]])`
- **Pasos de ejecución:**
  1. Importar `descomposicionCholesky`.
  2. Ejecutar la instrucción dentro de `try/catch`.
  3. Registrar el nombre y el mensaje del error.
- **Resultado esperado verificable:** se lanza `ErrorDominio` indicando que la
  matriz no es definida positiva (elemento diagonal `[1][1]` igual a `-3`).

### NUM-LIN-05

- **ID:** NUM-LIN-05
- **Tipo:** Inválido
- **Escenario:** Cholesky con matriz no simétrica.
- **Datos de entrada concretos:** `descomposicionCholesky([[4,1],[2,3]])`
- **Pasos de ejecución:**
  1. Ejecutar la instrucción dentro de `try/catch`.
  2. Registrar el nombre y el mensaje del error.
- **Resultado esperado verificable:** se lanza `ErrorParametros` indicando que
  la matriz no es simétrica (`A[0][1] = 1`, `A[1][0] = 2`).

### NUM-LIN-06

- **ID:** NUM-LIN-06
- **Tipo:** Válido
- **Escenario:** Jacobi, Gauss-Seidel y SOR convergen con una matriz
  diagonalmente dominante; se compara el número de iteraciones.
- **Datos de entrada concretos:**
  - `jacobi({ A: DD, b: bDD, tolerancia: 1e-8, maxIter: 100 })`
  - `gaussSeidel({ A: DD, b: bDD, tolerancia: 1e-8, maxIter: 100 })`
  - `sor({ A: DD, b: bDD, omega: 1.1, tolerancia: 1e-8, maxIter: 100 })`
- **Pasos de ejecución:**
  1. Importar los tres métodos y declarar `DD` y `bDD`.
  2. Ejecutar cada instrucción y guardar `resultado`, `convergio` y la
     cantidad de iteraciones (`iteraciones.length`).
  3. Comparar cada solución con la solución exacta de `DD`.
  4. Anotar en el informe la cantidad de iteraciones de cada método.
- **Resultado esperado verificable:** los tres métodos devuelven
  `≈ [1.0432692, 2.2692308, -1.0817308]` con error `≤ 1e-6` por componente y
  `convergio: true`. Gauss-Seidel necesita menos iteraciones que Jacobi
  (referencia en `dev`: Jacobi 16, Gauss-Seidel 8, SOR con `omega = 1.1` 11).

### NUM-LIN-07

- **ID:** NUM-LIN-07
- **Tipo:** Borde
- **Escenario:** pivote cero en la primera posición: los métodos sin pivoteo
  fallan y los que intercambian filas lo resuelven.
- **Datos de entrada concretos:** `A = [[0,1],[1,1]]`, `b = [1,2]` en
  - `gauss({ A, b })`
  - `lu({ A, b })`
  - `gaussPivoteoParcial({ A, b })`
  - `gaussJordan({ A, b })`
- **Pasos de ejecución:**
  1. Declarar `A` y `b`.
  2. Ejecutar cada instrucción dentro de `try/catch`.
  3. Registrar la solución o el error de cada método.
- **Resultado esperado verificable:** `gauss` y `lu` lanzan `ErrorDominio` por
  pivote nulo y sugieren usar pivoteo. `gaussPivoteoParcial` y `gaussJordan`
  devuelven `[1, 1]` con `convergio: true`.

### NUM-LIN-08

- **ID:** NUM-LIN-08
- **Tipo:** Inválido
- **Escenario:** Jacobi con un cero en la diagonal.
- **Datos de entrada concretos:** `jacobi({ A: [[0,1],[1,1]], b: [1,2] })`
- **Pasos de ejecución:**
  1. Ejecutar la instrucción dentro de `try/catch`.
  2. Registrar el nombre y el mensaje del error.
- **Resultado esperado verificable:** se lanza `ErrorDominio` indicando que
  `A[0][0]` es cero y sugiriendo reordenar las filas.

### NUM-LIN-09

- **ID:** NUM-LIN-09
- **Tipo:** Inválido
- **Escenario:** matriz singular en métodos directos, determinante e inversa.
- **Datos de entrada concretos:** `A = [[1,2],[2,4]]`, `b = [3,6]` en
  - `gauss({ A, b })`
  - `gaussPivoteoParcial({ A, b })`
  - `gaussJordan({ A, b })`
  - `calcularInversa({ A })`
  - `det2x2(A)`
- **Pasos de ejecución:**
  1. Declarar `A` y `b`.
  2. Ejecutar cada instrucción dentro de `try/catch`.
  3. Registrar el resultado o el error de cada una.
- **Resultado esperado verificable:** los tres métodos directos y
  `calcularInversa` lanzan `ErrorDominio` (pivote nulo o matriz singular, sin
  solución única). `det2x2(A)` devuelve `resultado: 0`, lo que confirma la
  singularidad.

### NUM-LIN-10

- **ID:** NUM-LIN-10
- **Tipo:** Inválido
- **Escenario:** dimensiones incompatibles entre `A` (3x3) y `b` (longitud 2).
- **Datos de entrada concretos:**
  - `gauss({ A: A3, b: [1,2] })`
  - `lu({ A: A3, b: [1,2] })`
  - `jacobi({ A: DD, b: [1,2] })`
  - Playground, «Eliminación Gaussiana»: Matriz A `[[2,1,-1],[-3,-1,2],[-2,1,2]]`,
    Vector b `[1,2]`.
- **Pasos de ejecución:**
  1. Ejecutar cada instrucción de API dentro de `try/catch`.
  2. Repetir con el Playground usando los valores indicados.
  3. Registrar los mensajes obtenidos.
- **Resultado esperado verificable:** cada método lanza `ErrorParametros`
  indicando que `b` debe tener 3 elementos y tiene 2. El Playground muestra un
  mensaje de error y ninguna solución.

### NUM-LIN-11

- **ID:** NUM-LIN-11
- **Tipo:** Inválido
- **Escenario:** matriz no cuadrada.
- **Datos de entrada concretos:** `gauss({ A: [[1,2,3],[4,5,6]], b: [1,2] })`
- **Pasos de ejecución:**
  1. Ejecutar la instrucción dentro de `try/catch`.
  2. Registrar el nombre y el mensaje del error.
- **Resultado esperado verificable:** se lanza `ErrorParametros` indicando que
  `A` debe ser cuadrada.

### NUM-LIN-12

- **ID:** NUM-LIN-12
- **Tipo:** Inválido
- **Escenario:** factor de relajación `omega` fuera del intervalo `(0, 2)` en
  SOR, incluidos los extremos.
- **Datos de entrada concretos:**
  - `sor({ A: DD, b: bDD, omega: 0 })`
  - `sor({ A: DD, b: bDD, omega: 2 })`
  - `sor({ A: DD, b: bDD, omega: -0.5 })`
- **Pasos de ejecución:**
  1. Ejecutar cada instrucción dentro de `try/catch`.
  2. Registrar el nombre y el mensaje de cada error.
- **Resultado esperado verificable:** las tres llamadas lanzan
  `ErrorParametros` indicando que `omega` debe estar en `(0, 2)` y el valor
  recibido.

### NUM-LIN-13

- **ID:** NUM-LIN-13
- **Tipo:** Borde
- **Escenario:** método iterativo que no converge: Jacobi con matriz no
  diagonalmente dominante.
- **Datos de entrada concretos:**
  `jacobi({ A: [[1,2],[3,1]], b: [3,4], maxIter: 50 })`
- **Pasos de ejecución:**
  1. Ejecutar la instrucción (dentro de `try/catch`).
  2. Registrar `convergio`, la cantidad de iteraciones y `resultado`, o el error.
- **Resultado esperado verificable:** el método no informa convergencia:
  `convergio` es `false` tras 50 iteraciones (o se lanza `ErrorDivergencia` si
  los valores dejan de ser finitos). No debe devolver `convergio: true`.

### NUM-LIN-14

- **ID:** NUM-LIN-14
- **Tipo:** Borde
- **Escenario:** Gauss-Seidel con un `maxIter` insuficiente.
- **Datos de entrada concretos:**
  `gaussSeidel({ A: DD, b: bDD, tolerancia: 1e-12, maxIter: 2 })`
- **Pasos de ejecución:**
  1. Ejecutar la instrucción.
  2. Registrar `convergio`, la cantidad de iteraciones y `resultado`.
- **Resultado esperado verificable:** `convergio` es `false`, se realizan 2
  iteraciones y `resultado` es una aproximación cercana pero no exacta
  (`≈ [1.0302, 2.2766, -1.0784]`).

### NUM-LIN-15

- **ID:** NUM-LIN-15
- **Tipo:** Válido
- **Escenario:** determinante e inversa con valores conocidos.
- **Datos de entrada concretos:**
  - `det3x3(A3)`
  - `det2x2([[3,8],[4,6]])`
  - `calcularInversa({ A: [[4,7],[2,6]] })`
- **Pasos de ejecución:**
  1. Ejecutar cada instrucción y guardar su salida.
  2. Comparar con los valores calculados a mano.
- **Resultado esperado verificable:** `det3x3(A3)` devuelve `-1`;
  `det2x2([[3,8],[4,6]])` devuelve `-14`; la inversa es
  `[[0.6, -0.7], [-0.2, 0.4]]` con diferencia `≤ 1e-9` por elemento.

### NUM-LIN-16

- **ID:** NUM-LIN-16
- **Tipo:** Inválido
- **Escenario:** determinante 3x3 con una matriz 2x2.
- **Datos de entrada concretos:** `det3x3([[1,2],[3,4]])`
- **Pasos de ejecución:**
  1. Ejecutar la instrucción dentro de `try/catch`.
  2. Registrar el nombre y el mensaje del error.
- **Resultado esperado verificable:** se lanza `ErrorParametros` indicando que
  se esperaba una matriz 3x3 y se recibió 2x2.

## Plantilla de registro de resultados

Copiar esta tabla en el informe de ejecución y completar una fila por caso:

| ID | Resultado real | Estado (Pasa/Falla/Bloqueado) | Evidencia | Bug (#) |
| --- | --- | --- | --- | --- |
|  |  |  |  |  |

- **Pasa:** el resultado coincide con el resultado esperado.
- **Falla:** hay una diferencia verificable con el resultado esperado. Abrir un
  issue de tipo `bug` y enlazarlo en la columna `Bug (#)` sin usar `Closes`.
- **Bloqueado:** una condición del entorno impide ejecutar el caso (por
  ejemplo, no se generó el bundle del Playground).

Ejecutar todos los identificadores NUM-LIN-01 a NUM-LIN-16 y registrar el
sistema operativo, las versiones de Node.js y npm, y el commit probado.

El informe se registrará en `tests/reportes/ejecucion-manual-sistemas-lineales.md`
y las evidencias en `tests/manuales/evidencias/manual-sistemas-lineales/`.

Este documento no contiene resultados de ejecución.
