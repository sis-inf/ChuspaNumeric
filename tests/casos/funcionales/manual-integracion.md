# Plan de pruebas funcionales manuales: integración numérica

## Objetivo y alcance

Verificar de forma manual las reglas de cuadratura de `src/integracion/` de
ChuspaNumeric frente a integrales exactas conocidas, comprobar que el error
disminuye al aumentar `n` y revisar el tratamiento de límites invertidos o
iguales, de valores de `n` no permitidos y de otras entradas inválidas.

Este documento corresponde a la planificación de pruebas del issue #1858. No
contiene resultados de ejecución ni modifica los algoritmos.

### Funcionalidades cubiertas

| Regla | Archivo | Función exportada | Interfaz |
| --- | --- | --- | --- |
| Trapecio | `src/integracion/trapecio.js` | `trapecio({ f, a, b, n })` | API y Playground |
| Simpson 1/3 | `src/integracion/simpson-13.js` | `simpson13({ f, a, b, n })` | API |
| Simpson 3/8 | `src/integracion/simpson-38.js` | `simpson38({ f, a, b, n })` | API |
| Simpson compuesto | `src/integracion/simpson_compuesto.js` | `simpsonCompuesto(f, a, b, n)` | API |
| Simpson adaptativo | `src/integracion/simpson_adaptativo.js` | `simpsonAdaptativo({ f, a, b, tolerancia })` | API |
| Punto medio | `src/integracion/punto_medio.js` | `puntoMedio({ f, a, b, n })` | API |
| Romberg | `src/integracion/romberg.js` | `romberg({ f, a, b, nMax, tolerancia })` | API |
| Gauss-Legendre | `src/integracion/gauss_legendre.js` | `gaussLegendre(f, a, b, puntos)` | API |
| Monte Carlo | `src/integracion/monte_carlo.js` | `integracionMonteCarlo(f, a, b, n)` | API |

Todas, salvo `puntoMedio`, se exportan desde `src/integracion/index.js`.

### Fuera de alcance

- La CLI (`node src/cli/trazo-cli.js`): en `dev` solo expone `biseccion` y
  `newtonRaphson`, no reglas de integración. Se usa únicamente para confirmar
  esa limitación (ver precondiciones).
- `derivative.js` (derivación numérica), la variante multidimensional de Monte
  Carlo con objeto de opciones, integrales impropias y pruebas de rendimiento.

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
los casos se ejecutan con la API de JavaScript y, cuando se indica, en el
Playground (método «Regla del Trapecio»).

### API de JavaScript

Desde la raíz del repositorio, abrir la consola de Node.js con `node` e
importar las reglas:

```js
const {
  trapecio, simpson13, simpson38, simpsonCompuesto, simpsonAdaptativo,
  romberg, gaussLegendre, integracionMonteCarlo,
} = await import('./src/integracion/index.js');
const { puntoMedio } = await import('./src/integracion/punto_medio.js');
const cuadrado = (x) => x * x;
```

Para los casos que deben lanzar un error, ejecutar la instrucción dentro de un
`try/catch` y registrar el nombre y el mensaje:

```js
try { /* instrucción del caso */ } catch (e) { console.log(e.name, '|', e.message); }
```

### Integrales de referencia

| Integral | Valor exacto |
| --- | --- |
| `∫₀¹ x² dx` | `1/3 ≈ 0.3333333333` |
| `∫₀^π x² dx` | `π³/3 ≈ 10.3354255601` |
| `∫₀¹ sin(x) dx` | `1 − cos(1) ≈ 0.4596976941` |
| `∫₀^π sin(x) dx` | `2` |
| `∫₀¹ eˣ dx` | `e − 1 ≈ 1.7182818285` |
| `∫₀^π eˣ dx` | `e^π − 1 ≈ 22.1406926328` |

### Criterios generales

- El valor aproximado es `resultado` del objeto devuelto. Se calcula el error
  absoluto `|resultado − valor exacto|`.
- Salvo que el caso diga otra cosa, `convergio` es `true` en los casos válidos.
- Casos inválidos: se comprueba el **tipo** de error (`ErrorParametros`,
  `ErrorNumerico`) y la idea del mensaje; no se exige el texto idéntico.

## Casos de prueba

### NUM-INT-01

- **ID:** NUM-INT-01
- **Tipo:** Válido
- **Escenario:** `x²` en `[0, 1]` con el trapecio, en API y Playground.
- **Datos de entrada concretos:**
  - API: `trapecio({ f: cuadrado, a: 0, b: 1, n: 100 })`
  - Playground, «Regla del Trapecio»: f(x) `x^2`, a `0`, b `1`, Subintervalos
    `100`.
- **Pasos de ejecución:**
  1. Importar las reglas en la consola de Node.js.
  2. Ejecutar la instrucción de API y guardar la salida.
  3. Abrir `playground/index.html`, elegir «Regla del Trapecio», escribir los
     valores indicados y ejecutar.
  4. Comparar ambas salidas con `1/3`.
- **Resultado esperado verificable:** ambas interfaces devuelven `0.33335`
  (error `≈ 1.7e-5`, menor que `1e-4`).

### NUM-INT-02

- **ID:** NUM-INT-02
- **Tipo:** Válido
- **Escenario:** el error del trapecio disminuye al aumentar `n` (orden 2).
- **Datos de entrada concretos:** `trapecio({ f: cuadrado, a: 0, b: 1, n })`
  con `n = 10`, `n = 100` y `n = 1000`.
- **Pasos de ejecución:**
  1. Ejecutar la instrucción con cada valor de `n`.
  2. Calcular el error absoluto de cada resultado respecto a `1/3`.
  3. Anotar los tres errores en el informe.
- **Resultado esperado verificable:** resultados `0.335`, `0.33335` y
  `0.3333335` (aprox.). Cada vez que `n` se multiplica por 10, el error se
  divide aproximadamente por 100 (`≈ 1.7e-3`, `1.7e-5`, `1.7e-7`).

### NUM-INT-03

- **ID:** NUM-INT-03
- **Tipo:** Válido
- **Escenario:** Simpson 1/3, Simpson 3/8 y Gauss-Legendre son exactos para
  `x²` (polinomio de grado ≤ 3).
- **Datos de entrada concretos:**
  - `simpson13({ f: cuadrado, a: 0, b: 1, n: 2 })`
  - `simpson38({ f: cuadrado, a: 0, b: 1, n: 3 })`
  - `gaussLegendre(cuadrado, 0, 1, 3)`
- **Pasos de ejecución:**
  1. Ejecutar cada instrucción y guardar su salida.
  2. Calcular el error de cada una respecto a `1/3`.
- **Resultado esperado verificable:** las tres devuelven `0.3333333333`
  con error `≤ 1e-12`, aun con el mínimo de subintervalos o puntos.

### NUM-INT-04

- **ID:** NUM-INT-04
- **Tipo:** Válido
- **Escenario:** `sin(x)` en `[0, π]` con Simpson 1/3; el error disminuye al
  aumentar `n` (orden 4).
- **Datos de entrada concretos:**
  - `simpson13({ f: Math.sin, a: 0, b: Math.PI, n: 10 })`
  - `simpson13({ f: Math.sin, a: 0, b: Math.PI, n: 100 })`
- **Pasos de ejecución:**
  1. Ejecutar ambas instrucciones.
  2. Calcular el error respecto a `2`.
- **Resultado esperado verificable:** `≈ 2.0001095` (error `≈ 1.1e-4`) y
  `≈ 2.0000000108` (error `≈ 1.1e-8`): al multiplicar `n` por 10 el error se
  divide aproximadamente por 10 000.

### NUM-INT-05

- **ID:** NUM-INT-05
- **Tipo:** Válido
- **Escenario:** `sin(x)` en `[0, π]` con Simpson adaptativo, Romberg y
  Gauss-Legendre de 5 puntos.
- **Datos de entrada concretos:**
  - `simpsonAdaptativo({ f: Math.sin, a: 0, b: Math.PI, tolerancia: 1e-8 })`
  - `romberg({ f: Math.sin, a: 0, b: Math.PI })`
  - `gaussLegendre(Math.sin, 0, Math.PI, 5)`
- **Pasos de ejecución:**
  1. Ejecutar cada instrucción y guardar su salida.
  2. Calcular el error de cada una respecto a `2`.
- **Resultado esperado verificable:** Simpson adaptativo y Romberg devuelven
  `2` con error `≤ 1e-8`; Gauss-Legendre de 5 puntos devuelve `≈ 2.00000011`
  (error `≤ 1e-6`).

### NUM-INT-06

- **ID:** NUM-INT-06
- **Tipo:** Válido
- **Escenario:** `eˣ` en `[0, 1]` con Simpson 3/8, Simpson compuesto y Romberg.
- **Datos de entrada concretos:**
  - `simpson38({ f: Math.exp, a: 0, b: 1, n: 9 })`
  - `simpsonCompuesto(Math.exp, 0, 1, 10)`
  - `romberg({ f: Math.exp, a: 0, b: 1 })`
- **Pasos de ejecución:**
  1. Ejecutar cada instrucción y guardar su salida.
  2. Calcular el error de cada una respecto a `e − 1`.
- **Resultado esperado verificable:** `≈ 1.7182851` (error `≤ 1e-5`),
  `≈ 1.7182828` (error `≤ 1e-5`) y `≈ 1.7182818285` (error `≤ 1e-10`).

### NUM-INT-07

- **ID:** NUM-INT-07
- **Tipo:** Válido
- **Escenario:** integrales en `[0, π]` y `sin(x)` en `[0, 1]` con Romberg,
  para completar la tabla de referencia.
- **Datos de entrada concretos:**
  - `romberg({ f: cuadrado, a: 0, b: Math.PI })`
  - `romberg({ f: Math.exp, a: 0, b: Math.PI })`
  - `romberg({ f: Math.sin, a: 0, b: 1 })`
- **Pasos de ejecución:**
  1. Ejecutar cada instrucción y guardar su salida.
  2. Calcular el error relativo de cada una respecto a su valor exacto.
- **Resultado esperado verificable:** `≈ 10.3354256`, `≈ 22.1406926` y
  `≈ 0.4596977`, con error relativo `≤ 1e-8` y `convergio: true`.

### NUM-INT-08

- **ID:** NUM-INT-08
- **Tipo:** Válido
- **Escenario:** punto medio con `x²` en `[0, 1]`; su error tiene signo
  opuesto al del trapecio.
- **Datos de entrada concretos:**
  - `puntoMedio({ f: cuadrado, a: 0, b: 1, n: 10 })`
  - `puntoMedio({ f: cuadrado, a: 0, b: 1, n: 100 })`
- **Pasos de ejecución:**
  1. Ejecutar ambas instrucciones.
  2. Calcular el error respecto a `1/3` y compararlo con NUM-INT-02.
- **Resultado esperado verificable:** `0.3325` y `≈ 0.333325`; ambos quedan por
  debajo de `1/3` (el trapecio queda por encima) y el error baja de `≈ 8.3e-4`
  a `≈ 8.3e-6`.

### NUM-INT-09

- **ID:** NUM-INT-09
- **Tipo:** Válido
- **Escenario:** Monte Carlo con `x²` en `[0, 1]` (resultado aleatorio).
- **Datos de entrada concretos:** `integracionMonteCarlo(cuadrado, 0, 1, 100000)`
  ejecutado 3 veces.
- **Pasos de ejecución:**
  1. Ejecutar la instrucción tres veces seguidas.
  2. Registrar los tres resultados y su error respecto a `1/3`.
- **Resultado esperado verificable:** cada resultado está entre `0.323` y
  `0.343` (error `≤ 0.01`). Los valores pueden variar entre ejecuciones; eso
  no es un fallo.

### NUM-INT-10

- **ID:** NUM-INT-10
- **Tipo:** Borde
- **Escenario:** límites invertidos (`a > b`) en las reglas que los aceptan.
- **Datos de entrada concretos:**
  - `trapecio({ f: cuadrado, a: 1, b: 0, n: 10 })`
  - `puntoMedio({ f: cuadrado, a: 1, b: 0, n: 10 })`
  - `gaussLegendre(cuadrado, 1, 0, 3)`
- **Pasos de ejecución:**
  1. Ejecutar cada instrucción dentro de `try/catch`.
  2. Comparar con el resultado de los mismos métodos con `a = 0`, `b = 1`.
- **Resultado esperado verificable:** cada método devuelve el valor de
  `[0, 1]` con signo negativo (`≈ -0.335`, `≈ -0.3325` y `≈ -0.3333333`),
  coherente con `∫₁⁰ f = −∫₀¹ f`.

### NUM-INT-11

- **ID:** NUM-INT-11
- **Tipo:** Inválido
- **Escenario:** límites invertidos (`a > b`) en las reglas que exigen `a < b`.
- **Datos de entrada concretos:**
  - `simpson13({ f: cuadrado, a: 1, b: 0, n: 10 })`
  - `simpson38({ f: cuadrado, a: 1, b: 0, n: 9 })`
  - `romberg({ f: cuadrado, a: 1, b: 0 })`
  - `integracionMonteCarlo(cuadrado, 1, 0, 1000)`
- **Pasos de ejecución:**
  1. Ejecutar cada instrucción dentro de `try/catch`.
  2. Registrar el nombre y el mensaje de cada error.
- **Resultado esperado verificable:** las cuatro lanzan `ErrorParametros`
  indicando que `a` debe ser menor que `b`. Registrar en el informe que el
  comportamiento ante `a > b` difiere entre reglas (ver NUM-INT-10).

### NUM-INT-12

- **ID:** NUM-INT-12
- **Tipo:** Borde
- **Escenario:** límites iguales (`a == b`).
- **Datos de entrada concretos:**
  - `trapecio({ f: cuadrado, a: 1, b: 1, n: 10 })`
  - `simpson13({ f: cuadrado, a: 1, b: 1, n: 10 })`
  - `romberg({ f: cuadrado, a: 1, b: 1 })`
  - `simpsonAdaptativo({ f: cuadrado, a: 1, b: 1 })`
- **Pasos de ejecución:**
  1. Ejecutar cada instrucción dentro de `try/catch`.
  2. Registrar el resultado o el error de cada una.
- **Resultado esperado verificable:** `trapecio` devuelve `0`, el valor
  correcto de una integral con límites iguales. `simpson13`, `romberg` y
  `simpsonAdaptativo` lanzan `ErrorParametros` porque exigen `a < b`.

### NUM-INT-13

- **ID:** NUM-INT-13
- **Tipo:** Inválido
- **Escenario:** `n` impar en Simpson 1/3 y Simpson compuesto.
- **Datos de entrada concretos:**
  - `simpson13({ f: cuadrado, a: 0, b: 1, n: 5 })`
  - `simpsonCompuesto(cuadrado, 0, 1, 5)`
- **Pasos de ejecución:**
  1. Ejecutar cada instrucción dentro de `try/catch`.
  2. Registrar el nombre y el mensaje de cada error.
- **Resultado esperado verificable:** ambas lanzan `ErrorParametros` indicando
  que `n` debe ser par (se recibió `5`).

### NUM-INT-14

- **ID:** NUM-INT-14
- **Tipo:** Inválido
- **Escenario:** `n` que no es múltiplo de 3 en Simpson 3/8.
- **Datos de entrada concretos:** `simpson38({ f: cuadrado, a: 0, b: 1, n: 10 })`
- **Pasos de ejecución:**
  1. Ejecutar la instrucción dentro de `try/catch`.
  2. Registrar el nombre y el mensaje del error.
- **Resultado esperado verificable:** se lanza `ErrorParametros` indicando que
  `n` debe ser múltiplo de 3 (se recibió `10`).

### NUM-INT-15

- **ID:** NUM-INT-15
- **Tipo:** Inválido
- **Escenario:** `n <= 0` o no entero, en API y Playground.
- **Datos de entrada concretos:**
  - `trapecio({ f: cuadrado, a: 0, b: 1, n: 0 })`
  - `trapecio({ f: cuadrado, a: 0, b: 1, n: -5 })`
  - `trapecio({ f: cuadrado, a: 0, b: 1, n: 2.5 })`
  - `simpson13({ f: cuadrado, a: 0, b: 1, n: 0 })`
  - `simpson38({ f: cuadrado, a: 0, b: 1, n: 0 })`
  - `puntoMedio({ f: cuadrado, a: 0, b: 1, n: 0 })`
  - `integracionMonteCarlo(cuadrado, 0, 1, 0)`
  - `romberg({ f: cuadrado, a: 0, b: 1, nMax: 0 })`
  - Playground, «Regla del Trapecio»: f(x) `x^2`, a `0`, b `1`,
    Subintervalos `0`.
- **Pasos de ejecución:**
  1. Ejecutar cada instrucción de API dentro de `try/catch`.
  2. Repetir el caso del trapecio en el Playground.
  3. Registrar los mensajes obtenidos.
- **Resultado esperado verificable:** todas las llamadas lanzan
  `ErrorParametros` indicando el valor mínimo o el tipo de entero requerido
  (Monte Carlo exige al menos `2` muestras). El Playground muestra un mensaje de
  error y ningún resultado numérico.

### NUM-INT-16

- **ID:** NUM-INT-16
- **Tipo:** Inválido
- **Escenario:** función no válida o que no es finita en el intervalo, y número
  de puntos no soportado en Gauss-Legendre.
- **Datos de entrada concretos:**
  - `trapecio({ f: 'x^2', a: 0, b: 1, n: 10 })`
  - `trapecio({ f: (x) => 1 / x, a: 0, b: 1, n: 10 })`
  - `gaussLegendre(cuadrado, 0, 1, 6)`
- **Pasos de ejecución:**
  1. Ejecutar cada instrucción dentro de `try/catch`.
  2. Registrar el nombre y el mensaje de cada error.
- **Resultado esperado verificable:** la primera lanza `ErrorParametros`
  (`f` debe ser una función); la segunda lanza `ErrorNumerico` porque `f(0)` no
  es finito; la tercera lanza `ErrorParametros` indicando que `puntos` debe ser
  2, 3, 4 o 5.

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

Ejecutar todos los identificadores NUM-INT-01 a NUM-INT-16 y registrar el
sistema operativo, las versiones de Node.js y npm, y el commit probado.

El informe se registrará en `tests/reportes/ejecucion-manual-integracion.md`
y las evidencias en `tests/manuales/evidencias/manual-integracion/`.

Este documento no contiene resultados de ejecución.
