# Plan de pruebas funcionales manuales: métodos no lineales

## Objetivo y alcance

Verificar el funcionamiento de los métodos no lineales de ChuspaNumeric
mediante casos reproducibles que permitan comprobar la precisión de los
resultados, la convergencia y el tratamiento de entradas inválidas.

### Alcance

- Bisección.
- Falsa posición.
- Newton-Raphson.
- Secante.
- Punto fijo.
- Müller.
- Halley.
- Búsqueda de raíces.

Se consideran pruebas mediante CLI, Playground y API de JavaScript,
según la disponibilidad de cada método.

Este documento corresponde a la planificación de pruebas del issue #1856.
No incluye modificaciones a los algoritmos ni resultados de ejecución. Quedan fuera los métodos lineales, integración, interpolación, pruebas de rendimiento, seguridad y ejecución paralela de búsqueda de raíces.

## Entorno y precondiciones

- Contar con Git, Node.js 18 o superior y npm, utilizando una versión compatible con las dependencias vigentes.
- Tener una copia actualizada de dev.
- Disponer de un navegador moderno para abrir playground/index.html.
- Verificar la existencia del bundle UMD en dist/ después de ejecutar npm run build.
- Registrar la rama y el commit utilizados durante la ejecución.
- Instalar las dependencias desde la raíz del proyecto.

```bash
npm install
npm run build
```

Registrar las versiones del entorno:

```bash
node --version
npm --version
git rev-parse HEAD
```

### Interfaces de ejecución

| Método             | CLI | Playground | Comparador | API                 |
| ------------------ | --- | ---------- | ---------- | ------------------- |
| Bisección          | Sí  | Sí         | Sí         | Sí                  |
| Falsa posición     | No  | No         | Sí         | Sí                  |
| Newton-Raphson     | Sí  | Sí         | Sí         | Sí                  |
| Secante            | No  | Sí         | Sí         | Sí                  |
| Punto fijo         | No  | No         | No         | Sí                  |
| Müller             | No  | No         | No         | Sí                  |
| Halley             | No  | No         | No         | Sí                  |
| Búsqueda de raíces | No  | No         | No         | Importación directa |

#### CLI

Consultar las opciones disponibles:

```bash
node src/cli/trazo-cli.js --help
```

Ejecutar los siguientes comandos desde la raíz del repositorio,
según el caso correspondiente:

**NUM-NL-01:**

```bash
node src/cli/trazo-cli.js biseccion --f "x^2-4" --a 1 --b 4 --tol 0.000001 --maxIter 100
```

**NUM-NL-02:**

```bash
node src/cli/trazo-cli.js biseccion --f "x^2+1" --a -1 --b 1
```

**NUM-NL-03:**

```bash
node src/cli/trazo-cli.js biseccion --f "x^2-2" --a 1 --b 2 --tol 0.000001 --maxIter 1
```

**NUM-NL-06:**

```bash
node src/cli/trazo-cli.js newtonRaphson --f "x^2-2" --df "2*x" --x0 1
```

**NUM-NL-07:**

```bash
node src/cli/trazo-cli.js newtonRaphson --f "x^2-2" --df "2*x" --x0 0
```

Comparar cada salida con el resultado esperado del caso correspondiente.

#### Playground

1. Generar el bundle del proyecto.
2. Verificar que exista `dist/chuspanumeric.umd.js`, referenciado por `playground/index.html`. Si no existe, ejecutar `npm run build` antes de continuar.
3. Abrir playground/index.html en un navegador moderno.
4. Seleccionar Bisección, Newton-Raphson o Secante en el formulario principal. Para Falsa posición, utilizar el comparador de métodos.
5. Introducir la expresión matemática y los valores numéricos del caso. Utilizar la sintaxis x^2-4 para las potencias y cos(x) para el coseno.
6. Ejecutar el cálculo.
7. Registrar el resultado, las iteraciones y los mensajes mostrados.

#### API de JavaScript

Desde la raíz del repositorio, iniciar la consola de Node.js:

```bash
node
```

Importar los métodos:

```js
const { biseccion } = await import('./src/no-lineales/biseccion.js');
const { falsaPosicion } = await import('./src/no-lineales/falsa-posicion.js');
const { newtonRaphson } = await import('./src/no-lineales/newton-raphson.js');
const { secante } = await import('./src/no-lineales/secante.js');
const { puntoFijo } = await import('./src/no-lineales/punto-fijo.js');
const { muller } = await import('./src/no-lineales/muller.js');
const { halley } = await import('./src/no-lineales/halley.js');
const { buscarTodasLasRaices } = await import('./src/no-lineales/buscar_raices.js');
```

Ejecutar individualmente las instrucciones de cada caso.

Cuando exista una interfaz CLI o Playground compatible, repetir el caso
con los mismos parámetros y comparar los resultados.

Si una interfaz no permite introducir algún parámetro requerido,
registrar la limitación y ejecutar el caso mediante la API.

### Criterios generales

Salvo indicación contraria, utilizar:

- Tolerancia: `1e-6`.
- Máximo de iteraciones: `100`.
- Error absoluto respecto a la raíz de referencia: menor o igual a `1e-5`.
- Residuo absoluto de la función: menor o igual a `1e-5`.

Para los casos exitosos, comprobar:

- Resultado numérico finito.
- Indicador `convergio` igual a `true`.
- Registro de iteraciones consistente con el método.
- Cantidad de iteraciones dentro del máximo configurado.
- Presencia de los campos del contrato de resultados.
- Cumplimiento de la precisión esperada.

Para los casos negativos, comprobar el tipo de error o indicador de
no convergencia correspondiente, sin exigir mensajes textuales idénticos
entre las diferentes interfaces.

## Casos de prueba

### Bisección

#### NUM-NL-01

- **ID:** NUM-NL-01
- **Escenario:** convergencia con cambio de signo.

- **Tipo:** Válido.
- Interfaces: CLI, Playground y API.
- Función: f(x) = x² - 4.
- Intervalo: [1, 4].

**Datos de entrada concretos:**

```js
biseccion({ f: (x) => x * x - 4, a: 1, b: 4, tolerancia: 1e-6, maxIter: 100 });
```

**Pasos de ejecución:**

1. Iniciar la consola de Node.js desde la raíz del repositorio.
2. Importar el método correspondiente según las precondiciones.
3. Ejecutar la instrucción indicada en los datos de entrada.
4. Revisar el resultado, las iteraciones o el error obtenido.
5. Comparar con el resultado esperado y conservar evidencia.
6. Si el caso incluye CLI o Playground, repetirlo siguiendo las instrucciones de la interfaz correspondiente.

**Resultado esperado verificable:** raíz aproximada de 2, con convergencia
y cumplimiento de los criterios de precisión.

#### NUM-NL-02

- **ID:** NUM-NL-02
- **Escenario:** intervalo sin cambio de signo.

- **Tipo:** Inválido.
- Interfaces: CLI, Playground y API.
- Función: f(x) = x² + 1.
- Intervalo: [-1, 1].

**Datos de entrada concretos:**

```js
biseccion({ f: (x) => x * x + 1, a: -1, b: 1 });
```

**Pasos de ejecución:**

1. Iniciar la consola de Node.js desde la raíz del repositorio.
2. Importar el método correspondiente según las precondiciones.
3. Ejecutar la instrucción indicada en los datos de entrada.
4. Revisar el resultado, las iteraciones o el error obtenido.
5. Comparar con el resultado esperado y conservar evidencia.
6. Si el caso incluye CLI o Playground, repetirlo siguiendo las instrucciones de la interfaz correspondiente.

**Resultado esperado verificable:** `ErrorParametros` mediante la API y rechazo
controlado de la entrada en las interfaces compatibles.

#### NUM-NL-03

- **ID:** NUM-NL-03
- **Escenario:** máximo de iteraciones insuficiente.

- **Tipo:** Borde.
- Interfaces: API y demás interfaces que permitan configurar maxIter.

**Datos de entrada concretos:**

```js
biseccion({ f: (x) => x * x - 2, a: 1, b: 2, tolerancia: 1e-6, maxIter: 1 });
```

**Pasos de ejecución:**

1. Iniciar la consola de Node.js desde la raíz del repositorio.
2. Importar el método correspondiente según las precondiciones.
3. Ejecutar la instrucción indicada en los datos de entrada.
4. Revisar el resultado, las iteraciones o el error obtenido.
5. Comparar con el resultado esperado y conservar evidencia.
6. Si el caso incluye CLI o Playground, repetirlo siguiendo las instrucciones de la interfaz correspondiente.

**Resultado esperado verificable:** `convergio: false`, una iteración registrada
y resultado igual a 1.5.

### Falsa posición

#### NUM-NL-04

- **ID:** NUM-NL-04
- **Escenario:** convergencia de una función cuadrática.

- **Tipo:** Válido.
- Interfaces: comparador y API.
- Función: f(x) = x² - 4.
- Intervalo: [1, 4].

**Datos de entrada concretos:**

```js
falsaPosicion({ f: (x) => x * x - 2, a: 1, b: 2 });
```

**Pasos de ejecución:**

1. Iniciar la consola de Node.js desde la raíz del repositorio.
2. Importar el método correspondiente según las precondiciones.
3. Ejecutar la instrucción indicada en los datos de entrada.
4. Revisar el resultado, las iteraciones o el error obtenido.
5. Comparar con el resultado esperado y conservar evidencia.
6. Si el caso incluye CLI o Playground, repetirlo siguiendo las instrucciones de la interfaz correspondiente.

**Resultado esperado verificable:** raíz aproximada de 1.414213562 y convergencia
dentro de la precisión establecida.

#### NUM-NL-05

- **ID:** NUM-NL-05
- **Escenario:** máximo de iteraciones insuficiente.

- **Tipo:** Inválido.
- Interfaz: API.

**Datos de entrada concretos:**

```js
falsaPosicion({ f: (x) => x * x - 2, a: 1, b: 2, maxIter: 1 });
```

**Pasos de ejecución:**

1. Iniciar la consola de Node.js desde la raíz del repositorio.
2. Importar el método correspondiente según las precondiciones.
3. Ejecutar la instrucción indicada en los datos de entrada.
4. Revisar el resultado, las iteraciones o el error obtenido.
5. Comparar con el resultado esperado y conservar evidencia.
6. Si el caso incluye CLI o Playground, repetirlo siguiendo las instrucciones de la interfaz correspondiente.

**Resultado esperado verificable:** `ErrorConvergencia`, sin presentar el cálculo
como una solución convergente.

### Newton-Raphson

#### NUM-NL-06

- **ID:** NUM-NL-06
- **Escenario:** convergencia con derivada válida.

- **Tipo:** Válido.
- Interfaces: CLI, Playground y API.
- Función: f(x) = x² - 2.
- Derivada: f'(x) = 2x.
- Aproximación inicial: 1.

**Datos de entrada concretos:**

```js
newtonRaphson({ f: (x) => x * x - 2, df: (x) => 2 * x, x0: 1 });
```

**Pasos de ejecución:**

1. Iniciar la consola de Node.js desde la raíz del repositorio.
2. Importar el método correspondiente según las precondiciones.
3. Ejecutar la instrucción indicada en los datos de entrada.
4. Revisar el resultado, las iteraciones o el error obtenido.
5. Comparar con el resultado esperado y conservar evidencia.
6. Si el caso incluye CLI o Playground, repetirlo siguiendo las instrucciones de la interfaz correspondiente.

**Resultado esperado verificable:** raíz aproximada de 1.414213562 y convergencia.

#### NUM-NL-07

- **ID:** NUM-NL-07
- **Escenario:** derivada igual a cero.

- **Tipo:** Inválido.
- Interfaces: CLI, Playground y API.

**Datos de entrada concretos:**

```js
newtonRaphson({ f: (x) => x * x - 2, df: (x) => 2 * x, x0: 0 });
```

**Pasos de ejecución:**

1. Iniciar la consola de Node.js desde la raíz del repositorio.
2. Importar el método correspondiente según las precondiciones.
3. Ejecutar la instrucción indicada en los datos de entrada.
4. Revisar el resultado, las iteraciones o el error obtenido.
5. Comparar con el resultado esperado y conservar evidencia.
6. Si el caso incluye CLI o Playground, repetirlo siguiendo las instrucciones de la interfaz correspondiente.

**Resultado esperado verificable:** `ErrorDominio` mediante la API y un mensaje
controlado en las interfaces compatibles.

#### NUM-NL-08

- **ID:** NUM-NL-08
- **Escenario:** tolerancia inválida.

- **Tipo:** Inválido.
- Interfaz: API.

**Datos de entrada concretos:**

```js
newtonRaphson({ f: (x) => x * x - 2, df: (x) => 2 * x, x0: 1, tolerancia: 0 });
```

**Pasos de ejecución:**

1. Iniciar la consola de Node.js desde la raíz del repositorio.
2. Importar el método correspondiente según las precondiciones.
3. Ejecutar la instrucción indicada en los datos de entrada.
4. Revisar el resultado, las iteraciones o el error obtenido.
5. Comparar con el resultado esperado y conservar evidencia.
6. Si el caso incluye CLI o Playground, repetirlo siguiendo las instrucciones de la interfaz correspondiente.

**Resultado esperado verificable:** `ErrorParametros`.

### Secante

#### NUM-NL-09

- **ID:** NUM-NL-09
- **Escenario:** convergencia con dos aproximaciones.

- **Tipo:** Válido.
- Interfaces: Playground, comparador y API.

**Datos de entrada concretos:**

```js
secante({ f: (x) => x * x - 2, x0: 1, x1: 2 });
```

**Pasos de ejecución:**

1. Iniciar la consola de Node.js desde la raíz del repositorio.
2. Importar el método correspondiente según las precondiciones.
3. Ejecutar la instrucción indicada en los datos de entrada.
4. Revisar el resultado, las iteraciones o el error obtenido.
5. Comparar con el resultado esperado y conservar evidencia.
6. Si el caso incluye CLI o Playground, repetirlo siguiendo las instrucciones de la interfaz correspondiente.

**Resultado esperado verificable:** raíz aproximada de 1.414213562 y convergencia
dentro de la precisión establecida.

#### NUM-NL-10

- **ID:** NUM-NL-10
- **Escenario:** denominador igual a cero.

- **Tipo:** Inválido.
- Interfaces: Playground y API.

**Datos de entrada concretos:**

```js
secante({ f: (x) => x * x - 2, x0: -1, x1: 1 });
```

**Pasos de ejecución:**

1. Iniciar la consola de Node.js desde la raíz del repositorio.
2. Importar el método correspondiente según las precondiciones.
3. Ejecutar la instrucción indicada en los datos de entrada.
4. Revisar el resultado, las iteraciones o el error obtenido.
5. Comparar con el resultado esperado y conservar evidencia.
6. Si el caso incluye CLI o Playground, repetirlo siguiendo las instrucciones de la interfaz correspondiente.

**Resultado esperado verificable:** `ErrorDominio`, debido a que las evaluaciones
iniciales de la función son iguales.

### Punto fijo

#### NUM-NL-11

- **ID:** NUM-NL-11
- **Escenario:** convergencia de una función de iteración.

- **Tipo:** Válido.
- Interfaz: API.
- Función de iteración: g(x) = cos(x).
- Aproximación inicial: 0.5.

**Datos de entrada concretos:**

```js
puntoFijo({ g: (x) => Math.cos(x), x0: 0.5 });
```

**Pasos de ejecución:**

1. Iniciar la consola de Node.js desde la raíz del repositorio.
2. Importar el método correspondiente según las precondiciones.
3. Ejecutar la instrucción indicada en los datos de entrada.
4. Revisar el resultado, las iteraciones o el error obtenido.
5. Comparar con el resultado esperado y conservar evidencia.
6. Si el caso incluye CLI o Playground, repetirlo siguiendo las instrucciones de la interfaz correspondiente.

**Resultado esperado verificable:** punto fijo aproximado de 0.739085133,
con `convergio: true` y residuo absoluto de cos(x) - x
dentro de la precisión establecida.

#### NUM-NL-12

- **ID:** NUM-NL-12
- **Escenario:** divergencia de las aproximaciones de punto fijo.

- **Tipo:** Inválido.
- Interfaz: API.

**Datos de entrada concretos:**

```js
puntoFijo({ g: (x) => 2 * x, x0: 1, tolerancia: 1e-6, maxIter: 5 });
```

**Pasos de ejecución:**

1. Iniciar la consola de Node.js desde la raíz del repositorio.
2. Importar el método correspondiente según las precondiciones.
3. Ejecutar la instrucción indicada en los datos de entrada.
4. Revisar el resultado, las iteraciones o el error obtenido.
5. Comparar con el resultado esperado y conservar evidencia.
6. Si el caso incluye CLI o Playground, repetirlo siguiendo las instrucciones de la interfaz correspondiente.

**Resultado esperado verificable:** `ErrorConvergencia` al alcanzar el máximo
de iteraciones.

### Müller

#### NUM-NL-13

- **ID:** NUM-NL-13
- **Escenario:** convergencia hacia una raíz real.

- **Tipo:** Válido.
- Interfaz: API.

**Datos de entrada concretos:**

```js
muller({ f: (x) => x * x - 2, x0: 0, x1: 1, x2: 2 });
```

**Pasos de ejecución:**

1. Iniciar la consola de Node.js desde la raíz del repositorio.
2. Importar el método correspondiente según las precondiciones.
3. Ejecutar la instrucción indicada en los datos de entrada.
4. Revisar el resultado, las iteraciones o el error obtenido.
5. Comparar con el resultado esperado y conservar evidencia.
6. Si el caso incluye CLI o Playground, repetirlo siguiendo las instrucciones de la interfaz correspondiente.

**Resultado esperado verificable:** raíz aproximada de 1.414213562 y convergencia.

#### NUM-NL-14

- **ID:** NUM-NL-14
- **Escenario:** discriminante negativo.

- **Tipo:** Inválido.
- Interfaz: API.

**Datos de entrada concretos:**

```js
muller({ f: (x) => x * x + 1, x0: -1, x1: 0, x2: 1 });
```

**Pasos de ejecución:**

1. Iniciar la consola de Node.js desde la raíz del repositorio.
2. Importar el método correspondiente según las precondiciones.
3. Ejecutar la instrucción indicada en los datos de entrada.
4. Revisar el resultado, las iteraciones o el error obtenido.
5. Comparar con el resultado esperado y conservar evidencia.
6. Si el caso incluye CLI o Playground, repetirlo siguiendo las instrucciones de la interfaz correspondiente.

**Resultado esperado verificable:** `ErrorDominio`, debido a que la interpolación
no proporciona una raíz real.

### Halley

#### NUM-NL-15

- **ID:** NUM-NL-15
- **Escenario:** convergencia con primera y segunda derivada.

- **Tipo:** Válido.
- Interfaz: API.

**Datos de entrada concretos:**

```js
halley({ f: (x) => x * x - 2, df: (x) => 2 * x, d2f: (x) => 2, x0: 1 });
```

**Pasos de ejecución:**

1. Iniciar la consola de Node.js desde la raíz del repositorio.
2. Importar el método correspondiente según las precondiciones.
3. Ejecutar la instrucción indicada en los datos de entrada.
4. Revisar el resultado, las iteraciones o el error obtenido.
5. Comparar con el resultado esperado y conservar evidencia.
6. Si el caso incluye CLI o Playground, repetirlo siguiendo las instrucciones de la interfaz correspondiente.

**Resultado esperado verificable:** raíz aproximada de 1.414213562 y convergencia.

#### NUM-NL-16

- **ID:** NUM-NL-16
- **Escenario:** primera y segunda derivadas nulas en Halley.

- **Tipo:** Inválido.
- Interfaz: API.

**Datos de entrada concretos:**

```js
halley({ f: (x) => x * x * x - 1, df: (x) => 3 * x * x, d2f: (x) => 6 * x, x0: 0 });
```

**Pasos de ejecución:**

1. Iniciar la consola de Node.js desde la raíz del repositorio.
2. Importar el método correspondiente según las precondiciones.
3. Ejecutar la instrucción indicada en los datos de entrada.
4. Revisar el resultado, las iteraciones o el error obtenido.
5. Comparar con el resultado esperado y conservar evidencia.
6. Si el caso incluye CLI o Playground, repetirlo siguiendo las instrucciones de la interfaz correspondiente.

**Resultado esperado verificable:** `ErrorDominio`, porque f(0) = -1, df(0) = 0 y d2f(0) = 0 producen un denominador nulo.

### Búsqueda de raíces

#### NUM-NL-17

- **ID:** NUM-NL-17
- **Escenario:** detección de múltiples raíces.

- **Tipo:** Válido.
- Interfaz: API mediante importación directa.
- Función: f(x) = x³ - x.
- Intervalo: [-2, 2].
- Paso: 0.25.

**Datos de entrada concretos:**

```js
buscarTodasLasRaices({ f: (x) => x * x * x - x, inicio: -2, fin: 2, paso: 0.25 });
```

**Pasos de ejecución:**

1. Iniciar la consola de Node.js desde la raíz del repositorio.
2. Importar el método correspondiente según las precondiciones.
3. Ejecutar la instrucción indicada en los datos de entrada.
4. Revisar el resultado, las iteraciones o el error obtenido.
5. Comparar con el resultado esperado y conservar evidencia.
6. Si el caso incluye CLI o Playground, repetirlo siguiendo las instrucciones de la interfaz correspondiente.

**Resultado esperado verificable:** arreglo de tres raíces ordenadas `[-1, 0, 1]`,
sin duplicados y con `convergio: true`.

#### NUM-NL-18

- **ID:** NUM-NL-18
- **Escenario:** paso de búsqueda inválido.

- **Tipo:** Inválido.
- Interfaz: API mediante importación directa.

**Datos de entrada concretos:**

```js
buscarTodasLasRaices({ f: (x) => x * x - 2, inicio: 0, fin: 2, paso: 0 });
```

**Pasos de ejecución:**

1. Iniciar la consola de Node.js desde la raíz del repositorio.
2. Importar el método correspondiente según las precondiciones.
3. Ejecutar la instrucción indicada en los datos de entrada.
4. Revisar el resultado, las iteraciones o el error obtenido.
5. Comparar con el resultado esperado y conservar evidencia.
6. Si el caso incluye CLI o Playground, repetirlo siguiendo las instrucciones de la interfaz correspondiente.

**Resultado esperado verificable:** `ErrorParametros`.

## Plantilla de registro de resultados

La ejecución debe realizarse únicamente después de que este documento
haya sido fusionado en dev y por una persona distinta al autor de
la planificación.

Registrar en el informe de ejecución:

- Fecha y responsable.
- Sistema operativo.
- Versiones de Node.js, npm y navegador utilizado.
- Commit SHA probado.
- Interfaces utilizadas.

| ID  | Resultado real | Estado (Pasa/Falla/Bloqueado) | Evidencia | Bug (#) |
| --- | -------------- | ----------------------------- | --------- | ------- |
|     |                |                               |           |         |

Utilizar los siguientes estados:

- Pasa: el resultado coincide con el resultado esperado.
- Falla: existe una diferencia verificable respecto al resultado esperado.
- Bloqueado: una condición del entorno impide ejecutar el caso.

Ejecutar todos los identificadores NUM-NL-01 a NUM-NL-18.

Conservar salidas reales de consola o capturas de pantalla identificadas
por caso e interfaz. Registrar un issue de tipo bug por cada fallo
confirmado y enlazar su número en el informe sin utilizar Closes.

El informe se registrará en:

`tests/reportes/ejecucion-manual-no-lineales.md`

Las evidencias se almacenarán en:

`tests/manuales/evidencias/manual-no-lineales/`

Este documento no contiene resultados de ejecución.
