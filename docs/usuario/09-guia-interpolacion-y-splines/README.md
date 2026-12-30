# Guía de interpolación y splines

## 1. Propósito y requisitos previos

Esta guía explica cómo utilizar los métodos de interpolación disponibles en ChuspaNumeric para estimar valores a partir de un conjunto de puntos conocidos.

Al finalizar, podrás:

- Ingresar correctamente puntos tabulados \((x,y)\).
- Evaluar interpolaciones lineales y polinomiales.
- Utilizar los métodos de Lagrange, Lagrange baricéntrico y Newton.
- Evaluar polinomios mediante `polyEval`.
- Aplicar splines cúbicos naturales.
- Reconocer cuándo una evaluación corresponde a interpolación o extrapolación.
- Identificar y corregir errores frecuentes en los datos de entrada.

### Requisitos

- Tener el proyecto ChuspaNumeric descargado.
- Tener Node.js 16 o una versión posterior.
- Ejecutar los comandos desde la carpeta raíz del proyecto.
- Contar con los módulos del proyecto disponibles.

Los métodos de esta guía se utilizan mediante los módulos JavaScript de ChuspaNumeric. No deben confundirse con opciones del Playground: actualmente, los métodos de interpolación descritos aquí no aparecen entre sus opciones disponibles.

### Importación de los métodos

Los métodos se exportan desde `src/index.js`. Por ejemplo:

```javascript
import {
  linearInterpolation,
  lagrange,
  lagrangeBaricentrica,
  newtonDD,
  polyEval,
  splines,
  splineCubicoNatural
} from "../../../src/index.js";
```

La ruta anterior corresponde a un archivo ubicado en esta carpeta de documentación. Si utilizas otro archivo, ajusta la ruta relativa.

## 2. Uso de los métodos de interpolación

### 2.1. Interpolación lineal

Permite estimar un valor entre dos puntos mediante una recta.

Existen dos formas de utilizarla:

**Con dos puntos y sus coordenadas:**

```javascript
const resultado = linearInterpolation(0, 1, 1, 3, 0.5);
console.log(resultado);
```

Los argumentos representan `x0`, `y0`, `x1`, `y1` y el valor `x` que se desea evaluar.

**Con una tabla de puntos:**

```javascript
const puntos = [[0, 1], [1, 3], [2, 2]];

const resultado = linearInterpolation(puntos, 1.5);
console.log(resultado);
```

En esta modalidad, el método utiliza los puntos tabulados y selecciona el tramo correspondiente. Los puntos se ordenan por su coordenada x.

**Importante:** la modalidad que recibe una tabla de puntos rechaza evaluaciones fuera del intervalo disponible. La modalidad que recibe dos puntos directamente permite calcular también fuera del intervalo, por lo que puede realizar extrapolaciones.

### 2.2. Interpolación de Lagrange

Construye un polinomio que pasa por todos los puntos proporcionados.

```javascript
const puntos = [[0, 1], [1, 3], [2, 2]];

const resultado = lagrange({
  puntos,
  x: 1.5
});

console.log(resultado.resultado);
```

El resultado se encuentra en la propiedad `resultado`.

Los valores de x deben ser distintos. Si se repiten, el método genera un error de parámetros.

### 2.3. Lagrange baricéntrico

Es una formulación de Lagrange que utiliza pesos para evaluar el polinomio interpolante.

```javascript
const resultado = lagrangeBaricentrica({
  nodos: [0, 1, 2],
  valores: [1, 3, 2],
  x: 1.5
});

console.log(resultado.resultado);
```

Los argumentos son:

- `nodos`: coordenadas x.
- `valores`: coordenadas y correspondientes.
- `x`: punto donde se desea evaluar.

La cantidad de nodos y valores debe coincidir. Los nodos deben ser únicos.

### 2.4. Newton con diferencias divididas

Construye el polinomio interpolante mediante diferencias divididas.

```javascript
const resultado = newtonDD({
  puntos: [[0, 1], [1, 3], [2, 2]],
  x: 1.5
});

console.log("Valor:", resultado.resultado);
console.log("Tabla:", resultado.tabla);
```

La propiedad `tabla` contiene las diferencias divididas calculadas.

También se puede evaluar el polinomio obtenido en otro punto mediante la función `evaluar`:

```javascript
console.log(resultado.evaluar(1.75));
```

El método permite extrapolar fuera del intervalo de los nodos, pero genera una advertencia porque el resultado puede ser poco fiable.

### 2.5. Evaluación de polinomios con polyEval

`polyEval` evalúa un polinomio utilizando sus coeficientes y el método de Horner.

```javascript
const coeficientes = [2, -3, 1];
const resultado = polyEval(coeficientes, 1.5);

console.log(resultado);
```

Los coeficientes se ingresan desde la mayor potencia hasta el término independiente.

Por ejemplo:

```text
[2, -3, 1]
```

representa el polinomio:

\[
P(x)=2x^2-3x+1
\]

**Importante:** `polyEval` recibe coeficientes de un polinomio, no una tabla de puntos. Primero se debe disponer de los coeficientes del polinomio que se desea evaluar.

### 2.6. Splines cúbicos

Los splines cúbicos construyen una curva por tramos para interpolar los puntos tabulados.

En ChuspaNumeric se encuentran dos interfaces relacionadas:

**Interfaz `splines`:**

```javascript
const resultado = splines({
  puntos: [[0, 1], [1, 3], [2, 2]],
  x: 1.5
});

console.log(resultado.resultado);
```

Recibe los puntos y el valor de evaluación dentro de un objeto. Requiere al menos tres puntos con coordenadas x estrictamente crecientes. No admite evaluar fuera del intervalo.

**Interfaz `splineCubicoNatural`:**

```javascript
const resultado = splineCubicoNatural(
  [0, 1, 2],
  [1, 3, 2],
  1.5
);

console.log(resultado.resultado);
console.log(resultado.iteraciones);
```

Recibe tres argumentos:

- `xs`: coordenadas x.
- `ys`: valores y correspondientes.
- `x`: punto de evaluación.

Este método utiliza condiciones naturales en los extremos, es decir, establece momentos nulos en los extremos del intervalo.

La propiedad `iteraciones` permite consultar los momentos calculados en los nodos.

A diferencia de `splines`, `splineCubicoNatural` permite extrapolar fuera del intervalo, pero devuelve una advertencia sobre la fiabilidad del resultado.

**Evidencia de ejecución:**

![Ejecución real del spline cúbico natural con evaluación en x = 1.5](captura-spline-cubico.png)

*Figura 2. Resultado del spline cúbico natural y momentos calculados en los nodos.*

### ¿Qué método conviene utilizar?

| Necesidad | Método recomendado |
|---|---|
| Estimación sencilla entre dos puntos | Interpolación lineal |
| Construir un polinomio global con puntos tabulados | Lagrange |
| Evaluar un polinomio interpolante de Lagrange mediante pesos | Lagrange baricéntrico |
| Obtener diferencias divididas y evaluar el polinomio de Newton | Newton |
| Evaluar un polinomio cuyos coeficientes ya se conocen | `polyEval` |
| Obtener una curva suave por tramos | Splines cúbicos |

Lagrange y Newton son alternativas para construir polinomios globales. Los splines resultan útiles cuando se desea representar los datos mediante varios polinomios cúbicos por tramos, en lugar de utilizar un único polinomio global.

La elección depende de la cantidad de puntos, el comportamiento esperado de los datos y el propósito de la estimación.

## 3. Ejemplos completos

### Ejemplo 1. Interpolación de una tabla de tres puntos

Se dispone de los siguientes datos:

\[
(0,1),\quad (1,3),\quad (2,2)
\]

Se desea estimar el valor correspondiente a:

\[
x=1.5
\]

**Paso 1. Preparar los puntos.**

```javascript
const puntos = [[0, 1], [1, 3], [2, 2]];
const x = 1.5;
```

**Paso 2. Ejecutar Lagrange y Newton.**

```javascript
const resultadoLagrange = lagrange({ puntos, x });
const resultadoNewton = newtonDD({ puntos, x });

console.log("Lagrange:", resultadoLagrange.resultado);
console.log("Newton:", resultadoNewton.resultado);
```

**Paso 3. Comparar los resultados.**

Los dos métodos producen:

| Método | Resultado |
|---|---:|
| Lagrange | 2.875 |
| Newton | 2.875 |

Ambos construyen el mismo polinomio interpolante, aunque utilizan procedimientos diferentes.

**Evidencia de ejecución:**

![Ejecución real de Lagrange y Newton con tres puntos tabulados](captura-lagrange-newton.png)

*Figura 1. Resultados obtenidos al evaluar los métodos de Lagrange y Newton en x = 1.5.*

### Ejemplo 2. Comparación entre interpolación polinómica y spline cúbico natural

Se conoce la función:

\[
f(x)=x^3
\]

Se utilizan cuatro puntos tabulados:

\[
(0,0),\quad (1,1),\quad (2,8),\quad (3,27)
\]

Se desea evaluar en:

\[
x=1.5
\]

**Paso 1. Ingresar los puntos.**

```javascript
const puntos = [[0, 0], [1, 1], [2, 8], [3, 27]];

const xs = puntos.map(p => p[0]);
const ys = puntos.map(p => p[1]);

const x = 1.5;
```

**Paso 2. Calcular con Lagrange y Newton.**

```javascript
const resultadoLagrange = lagrange({ puntos, x });
const resultadoNewton = newtonDD({ puntos, x });
```

**Paso 3. Calcular con spline cúbico natural.**

```javascript
const resultadoSpline = splineCubicoNatural(xs, ys, x);
```

**Paso 4. Comparar los resultados.**

El valor exacto de la función original es:

\[
f(1.5)=1.5^3=3.375
\]

Los resultados comprobados en Node.js son:

| Método | Resultado |
|---|---:|
| Lagrange | 3.375 |
| Newton | 3.375 |
| Spline cúbico natural | 3.15 aproximadamente |
| Función original | 3.375 |

El spline cúbico natural no reproduce necesariamente la función cúbica original. Esto ocurre porque impone condiciones naturales en los extremos: los momentos de los extremos son cero. Por tanto, el spline obtenido no tiene por qué coincidir con el polinomio original.

Este ejemplo permite observar que dos métodos de interpolación pueden producir resultados diferentes aun cuando utilizan los mismos puntos.

**Nota:** el valor mostrado por JavaScript para el spline puede aparecer como `3.1499999999999995` debido a la representación numérica de punto flotante. Su valor aproximado es `3.15`.

### Ejemplo adicional. Evaluación de un polinomio mediante Horner

Se desea evaluar:

\[
P(x)=2x^2-3x+1
\]

en \(x=1.5\).

```javascript
const resultado = polyEval([2, -3, 1], 1.5);

console.log(resultado);
```

El resultado es:

\[
P(1.5)=1
\]

Este ejemplo muestra que `polyEval` trabaja con coeficientes y no necesita recibir los puntos tabulados.

## 4. Errores frecuentes y soluciones

### 4.1. Ingresar nodos duplicados

**Situación:** se proporcionan dos puntos con la misma coordenada x.

Ejemplo:

```javascript
const puntos = [[0, 1], [1, 2], [1, 3]];

lagrange({ puntos, x: 0.5 });
```

**Resultado:** se genera un error de parámetros porque los valores de x no son únicos.

**Solución:** revisar la tabla y corregir o eliminar los nodos duplicados. Cada coordenada x debe identificar un único valor y para estos métodos.

### 4.2. Ingresar los puntos desordenados en los splines

**Situación:** las coordenadas x no siguen un orden estrictamente creciente.

Ejemplo:

```javascript
splines({
  puntos: [[0, 1], [2, 2], [1, 3]],
  x: 1.5
});
```

**Resultado:** el método rechaza los puntos porque las coordenadas x deben estar ordenadas de menor a mayor.

**Solución:** ordenar los pares completos, conservando la correspondencia entre x e y.

Ejemplo corregido:

```javascript
const puntos = [[0, 1], [1, 3], [2, 2]];
```

### 4.3. Evaluar fuera del intervalo permitido

**Situación:** se intenta evaluar un valor que no pertenece al intervalo de los puntos disponibles.

Por ejemplo:

```javascript
splines({
  puntos: [[0, 1], [1, 3], [2, 2]],
  x: 3
});
```

**Resultado:** `splines` genera un error porque x está fuera del intervalo [0, 2].

**Solución:** utilizar un valor dentro del intervalo cuando se necesita interpolar. Si se requiere extrapolar, comprobar primero el comportamiento específico del método y considerar que la estimación puede ser poco fiable.

### 4.4. Confundir interpolación con extrapolación

**Situación:** se evalúa un polinomio o spline fuera del rango de los nodos y se interpreta el resultado como si tuviera la misma fiabilidad que una interpolación dentro del intervalo.

**Resultado:** Newton y `splineCubicoNatural` permiten extrapolar, pero generan advertencias. El resultado puede alejarse del comportamiento real de la función.

**Solución:** comprobar siempre el intervalo de los nodos y revisar las advertencias devueltas por el método. Siempre que sea posible, utilizar datos que incluyan la región que se desea estimar.

### 4.5. Confundir coeficientes con puntos tabulados

**Situación:** se intenta proporcionar a `polyEval` una lista de pares (x,y) en lugar de los coeficientes de un polinomio.

**Solución:** proporcionar un arreglo de coeficientes ordenados desde la mayor potencia hasta el término independiente.

Por ejemplo, para \(P(x)=2x^2-3x+1\), utilizar:

```javascript
polyEval([2, -3, 1], 1.5);
```

## 5. Navegación de la documentación

- [Volver al índice de guías de usuario](../README.md)
- [Guía anterior: Ecuaciones diferenciales ordinarias (EDO)](../08-guia-ecuaciones-diferenciales-edo/README.md)
- [Siguiente guía: Álgebra matricial y vectores](../10-guia-algebra-matricial-y-vectores/README.md)
