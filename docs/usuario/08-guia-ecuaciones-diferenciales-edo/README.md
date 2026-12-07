
# Guía de ecuaciones diferenciales ordinarias (EDO)

## 1. Objetivo de la guía

Esta guía explica cómo resolver ecuaciones diferenciales ordinarias (EDO) mediante los métodos numéricos disponibles en ChuspaNumeric.

Está dirigida a estudiantes que desean comprender cómo se aproxima la solución de una ecuación diferencial utilizando métodos como Euler, Euler mejorado y Runge-Kutta de cuarto orden (RK4).

Al finalizar esta guía, el lector podrá:

- Reconocer una ecuación diferencial ordinaria de primer orden.
- Identificar la función, la condición inicial, el tamaño de paso y el tiempo final.
- Ejecutar los métodos de Euler y Runge-Kutta de cuarto orden.
- Comparar resultados numéricos con soluciones exactas.
- Interpretar los resultados obtenidos.
- Identificar errores frecuentes al configurar y ejecutar los métodos.

## 2. Requisitos previos

Para seguir los ejemplos se necesita:

- Tener instalado Node.js.
- Tener descargado el repositorio ChuspaNumeric.
- Abrir una terminal en la carpeta raíz del proyecto.
- Conocer operaciones matemáticas básicas y funciones de JavaScript.

Los ejemplos utilizan módulos del código fuente del proyecto. No es necesario construir el paquete para ejecutarlos desde la raíz del repositorio.

## 3. Conceptos fundamentales

### 3.1. ¿Qué es una ecuación diferencial ordinaria?

Una ecuación diferencial ordinaria relaciona una función desconocida con una o varias de sus derivadas.

En esta guía se trabajará con ecuaciones de primer orden expresadas de la siguiente manera:

\[
\frac{dy}{dt}=f(t,y)
\]

Esto significa que la derivada de la función desconocida \(y\) respecto al tiempo \(t\) depende de una función \(f\).

### 3.2. Función \(f(t,y)\)

La función \(f(t,y)\) determina cómo cambia la variable dependiente \(y\) a medida que avanza el tiempo \(t\).

Por ejemplo:

\[
\frac{dy}{dt}=-2y
\]

En este caso:

\[
f(t,y)=-2y
\]

En JavaScript se representa así:

```javascript
const f = (t, y) => -2 * y;
```

La función recibe el instante \(t\) y el valor actual \(y\), y devuelve la derivada.

### 3.3. Condición inicial

La condición inicial indica el valor conocido de la función en el instante desde el que comienza el cálculo.

Se expresa como:

\[
y(t_0)=y_0
\]

Por ejemplo:

\[
y(0)=1
\]

Esto indica que el cálculo comienza en el instante \(t=0\), donde la función tiene el valor \(y=1\).

En la API de Euler y RK4 se representa mediante:

- `x0`: instante inicial.
- `y0`: valor inicial de la función.

### 3.4. Tamaño de paso

El tamaño de paso, representado por \(h\), indica cuánto avanza el método numérico en cada iteración.

Por ejemplo:

\[
h=0.1
\]

Significa que el cálculo avanza en intervalos de 0.1 unidades.

Un paso más pequeño puede mejorar la aproximación, aunque también requiere más iteraciones. La precisión depende del método y del comportamiento de la ecuación.

En el código se representa mediante el parámetro `h`.

### 3.5. Tiempo final

El tiempo final indica hasta dónde se desea calcular la solución.

Por ejemplo:

\[
t_f=1
\]

Esto significa que se desea aproximar la solución desde el instante inicial hasta el instante 1.

En la API de Euler y RK4 se utiliza el parámetro `xFinal`.

## 4. Métodos numéricos disponibles

### 4.1. Método de Euler

El método de Euler es un método numérico de primer orden. Utiliza la pendiente calculada en el punto actual para aproximar el siguiente valor.

Su fórmula es:

\[
y_{n+1}=y_n+h f(t_n,y_n)
\]

En el proyecto se importa mediante:

```javascript
import { euler } from './src/edo/euler.js';
```

Recibe un objeto con los parámetros `f`, `x0`, `y0`, `h` y `xFinal`.

### 4.2. Método de Euler mejorado

También conocido como método de Heun, utiliza una predicción y una corrección para mejorar la aproximación obtenida en cada paso.

En el proyecto se importa mediante:

```javascript
import { eulerMejorado } from './src/edo/euler-mejorado.js';
```

Su utilización también requiere un objeto con los parámetros de la ecuación y del intervalo.

### 4.3. Método de Runge-Kutta de cuarto orden (RK4)

RK4 utiliza cuatro evaluaciones de la función en cada paso para obtener una aproximación más precisa.

Su fórmula general es:

\[
y_{n+1}=y_n+\frac{h}{6}(k_1+2k_2+2k_3+k_4)
\]

Donde:

\[
k_1=f(t_n,y_n)
\]

\[
k_2=f\left(t_n+\frac{h}{2},y_n+\frac{hk_1}{2}\right)
\]

\[
k_3=f\left(t_n+\frac{h}{2},y_n+\frac{hk_2}{2}\right)
\]

\[
k_4=f(t_n+h,y_n+hk_3)
\]

En el proyecto se importa mediante:

```javascript
import { rungeKutta4 } from './src/edo/runge_kutta_4.js';
```

## 5. Ejemplo práctico 1: ecuación diferencial con solución exacta

Se resolverá la siguiente ecuación:

\[
\frac{dy}{dt}=-2y
\]

Con la condición inicial:

\[
y(0)=1
\]

Se utilizarán los siguientes parámetros:

| Parámetro | Valor |
|---|---:|
| Función | \(f(t,y)=-2y\) |
| Instante inicial | 0 |
| Valor inicial | 1 |
| Tamaño de paso | 0.2 |
| Tiempo final | 1 |

### 5.1. Solución exacta

La solución analítica de esta ecuación es:

\[
y(t)=e^{-2t}
\]

En el tiempo final:

\[
y(1)=e^{-2}\approx 0.1353352832
\]

Este valor servirá como referencia para evaluar los métodos numéricos.

### 5.2. Código para ejecutar Euler y RK4

Desde la raíz del repositorio, crea un archivo llamado `ejemplo-edo-1.mjs` y pega el siguiente código:

```javascript
import { euler } from './src/edo/euler.js';
import { rungeKutta4 } from './src/edo/runge_kutta_4.js';

const f = (t, y) => -2 * y;

const opciones = {
  f,
  x0: 0,
  y0: 1,
  h: 0.2,
  xFinal: 1,
};

const resultadoEuler = euler(opciones);
const resultadoRK4 = rungeKutta4(opciones);

console.log("ECUACION: y' = -2y");
console.log('CONDICION INICIAL: y(0) = 1');
console.log('TAMANO DE PASO: h = 0.2');
console.log('TIEMPO FINAL: t = 1');

console.log('\n--- METODO DE EULER ---');
console.log('Resultado final:', resultadoEuler.resultado.at(-1));

console.log('\n--- METODO RUNGE-KUTTA 4 ---');
console.log('Resultado final:', resultadoRK4.resultado.at(-1));

console.log('\n--- SOLUCION EXACTA ---');
console.log('y(1) =', Math.exp(-2));
```

Ejecuta desde la raíz del proyecto:

```cmd
node ejemplo-edo-1.mjs
```

Resultados esperados para la coordenada \(y\):

- Euler: `0.07776`.
- RK4: aproximadamente `0.1354160146`.
- Solución exacta: aproximadamente `0.1353352832`.

### 5.3. Evidencia de ejecución de Euler

La captura muestra la ejecución del método de Euler para la ecuación y' = -2y, con condición inicial y(0) = 1, tamaño de paso h = 0.2 y tiempo final t = 1. El resultado final obtenido es y(1) = 0.07776.

![Ejecución del método de Euler](captura-01-euler.png)

### 5.4. Evidencia de ejecución de RK4

La captura muestra la ejecución del método Runge-Kutta de cuarto orden (RK4) para la ecuación y' = -2y, con condición inicial y(0) = 1, tamaño de paso h = 0.2 y tiempo final t = 1. El resultado final obtenido es y(1) = 0.13541601462818179.

![Ejecución del método Runge-Kutta de cuarto orden](captura-02-rk4.png)

### 5.5. Interpretación

El método de Euler obtiene una aproximación de 0.07776, mientras que RK4 obtiene aproximadamente 0.1354160146.

Al comparar estos resultados con la solución exacta, se observa que RK4 presenta un error absoluto menor para este ejemplo.

El error absoluto se calcula mediante:

\[
E_a=|y_{\text{exacto}}-y_{\text{aproximado}}|
\]

Para Euler, el error es aproximadamente 0.0575752832.

Para RK4, el error es aproximadamente 0.0000807314.

Esto permite observar que, para este problema y tamaño de paso, RK4 ofrece una aproximación más cercana a la solución exacta.

## 6. Ejemplo práctico 2: ecuación diferencial no autónoma

Se resolverá la siguiente ecuación:

\[
\frac{dy}{dt}=t+y
\]

Con la condición inicial:

\[
y(0)=1
\]

Se utilizarán los siguientes parámetros:

| Parámetro | Valor |
|---|---:|
| Función | \(f(t,y)=t+y\) |
| Instante inicial | 0 |
| Valor inicial | 1 |
| Tamaño de paso | 0.1 |
| Tiempo final | 1 |

### 6.1. Solución exacta

La solución analítica de esta ecuación es:

\[
y(t)=2e^t-t-1
\]

En el tiempo final:

\[
y(1)=2e-2\approx 3.4365636569
\]

### 6.2. Código para comparar Euler y RK4

Crea un archivo llamado `ejemplo-edo-2.mjs` en la raíz del repositorio y pega el siguiente código:

```javascript
import { euler } from './src/edo/euler.js';
import { rungeKutta4 } from './src/edo/runge_kutta_4.js';

const f = (t, y) => t + y;

const opciones = {
  f,
  x0: 0,
  y0: 1,
  h: 0.1,
  xFinal: 1,
};

const exacto = 2 * Math.exp(1) - 2;

const resultadoEuler = euler(opciones);
const resultadoRK4 = rungeKutta4(opciones);

const aproximacionEuler =
  resultadoEuler.resultado.at(-1)[1];

const aproximacionRK4 =
  resultadoRK4.resultado.at(-1)[1];

console.log("ECUACION: y' = t + y");
console.log('CONDICION INICIAL: y(0) = 1');
console.log('TAMANO DE PASO: h = 0.1');
console.log('TIEMPO FINAL: t = 1');

console.log('\n--- COMPARACION DE RESULTADOS ---');

console.table([
  {
    metodo: 'Euler',
    aproximacion: aproximacionEuler.toFixed(10),
    errorAbsoluto: Math.abs(exacto - aproximacionEuler).toFixed(10),
  },
  {
    metodo: 'RK4',
    aproximacion: aproximacionRK4.toFixed(10),
    errorAbsoluto: Math.abs(exacto - aproximacionRK4).toFixed(10),
  },
  {
    metodo: 'Solucion exacta',
    aproximacion: exacto.toFixed(10),
    errorAbsoluto: '0',
  },
]);
```

Ejecuta desde la raíz del proyecto:

```cmd
node ejemplo-edo-2.mjs
```

Resultados esperados:

| Método | Aproximación en \(t=1\) | Error absoluto |
|---|---:|---:|
| Euler | 3.1874849202 | 0.2490787367 |
| RK4 | 3.4365594883 | 0.0000041686 |
| Solución exacta | 3.4365636569 | 0 |

En este ejemplo, Euler obtiene una aproximación de 3.1874849202 y un error absoluto de 0.2490787367 respecto a la solución exacta (3.4365636569).

RK4 obtiene una aproximación mucho más cercana al valor analítico.

Esto permite observar que la elección del método numérico influye en la precisión del resultado.

## 7. Comparación de los métodos

La siguiente tabla resume los resultados del primer ejemplo:

| Método | Resultado en \(t=1\) | Error absoluto |
|---|---:|---:|
| Solución exacta | 0.1353352832 | 0 |
| Euler | 0.0777600000 | 0.0575752832 |
| Euler mejorado | 0.1453933568 | 0.0100580736 |
| Runge-Kutta 4 | 0.1354160146 | 0.0000807314 |

En esta comparación se observa que RK4 obtiene el menor error absoluto entre los métodos numéricos mostrados.

La precisión no depende únicamente del método: también influyen el tamaño de paso, la ecuación y el intervalo de integración.

### 7.1. Evidencia de comparación

La captura compara los métodos de Euler, Euler mejorado y Runge-Kutta de cuarto orden para la ecuación y' = -2y, con condición inicial y(0) = 1, tamaño de paso h = 0.2 y tiempo final t = 1. Las aproximaciones obtenidas son 0.0777600000, 0.1453933568 y 0.1354160146, respectivamente, con errores absolutos de 0.0575752832, 0.0100580736 y 0.0000807314. La solución exacta indicada es 0.1353352832.

![Comparación de Euler, Euler mejorado y RK4](captura-03-comparacion.png)

### 7.2. ¿Cómo interpretar los resultados?

Los métodos numéricos generan una secuencia de puntos que representan la solución aproximada de la ecuación diferencial.

Cada punto contiene dos valores:

- La primera coordenada representa el instante de tiempo \(t\).
- La segunda coordenada representa el valor aproximado de la función \(y(t)\).

Por ejemplo, un punto como `[0.2, 0.64]` indica que, en el instante \(t=0.2\), la solución aproximada es \(y=0.64\).

Para interpretar los resultados:

1. Comprueba que el primer punto coincida con la condición inicial.
2. Observa cómo cambia el valor de \(y\) en cada paso.
3. Compara el último punto con la solución exacta, cuando esté disponible.
4. Calcula el error absoluto para evaluar la diferencia entre la aproximación y el valor exacto.

Un error absoluto menor indica una aproximación más cercana a la solución exacta para el punto evaluado.

## 8. Errores frecuentes y soluciones

### 8.1. No proporcionar una función válida

**Problema:** se intenta ejecutar el método sin proporcionar una función para calcular la derivada.

**Solución:** definir una función de JavaScript y asignarla al parámetro `f`.

```javascript
const f = (t, y) => -2 * y;
```

### 8.2. Utilizar un tamaño de paso inválido

**Problema:** se proporciona un valor de `h` menor o igual a cero.

**Solución:** utilizar un tamaño de paso positivo.

```javascript
h: 0.1
```

### 8.3. Configurar un tiempo final menor o igual al inicial

**Problema:** el intervalo de integración no es válido.

**Solución:** comprobar que `xFinal` sea mayor que `x0`.

```javascript
x0: 0,
xFinal: 1
```

### 8.4. Importar incorrectamente una función

**Problema:** se utiliza un nombre de exportación que no existe.

**Solución:** respetar los nombres exportados por cada módulo.

```javascript
import { euler } from './src/edo/euler.js';
import { rungeKutta4 } from './src/edo/runge_kutta_4.js';
```

### 8.5. Confundir el resultado aproximado con la solución exacta

**Problema:** se considera que el resultado numérico debe coincidir exactamente con el valor analítico.

**Solución:** calcular el error absoluto y recordar que los métodos numéricos producen aproximaciones.

\[
E_a=|y_{\text{exacto}}-y_{\text{aproximado}}|
\]

### 8.6. Suponer que todos los métodos llegan exactamente al tiempo final

**Problema:** se espera que todos los métodos terminen exactamente en el tiempo final, aunque el intervalo no sea múltiplo del paso.

**Solución:** revisar el comportamiento de la implementación. En Euler y RK4 con paso fijo, el último punto calculado puede quedar antes del tiempo final si el paso no divide exactamente el intervalo. En los ejemplos de esta guía se eligieron pasos que sí dividen el intervalo.

## 9. Navegación del manual

- [Índice de las guías de usuario](../README.md)
- [Capítulo anterior: Integración numérica](../07-guia-integracion-numerica/README.md)
- [Capítulo siguiente: Interpolación y splines](../09-guia-interpolacion-y-splines/README.md)

## 10. Conclusión

Los métodos numéricos permiten aproximar soluciones de ecuaciones diferenciales ordinarias cuando se desea obtener valores de la función en distintos instantes.

El método de Euler es sencillo de implementar y comprender, mientras que RK4 utiliza más evaluaciones de la función por paso para obtener, en muchos problemas, aproximaciones más precisas.

El método de Euler mejorado también permite mejorar la aproximación mediante una predicción y una corrección.

Para obtener resultados confiables es necesario definir correctamente la función, la condición inicial, el tamaño de paso y el intervalo de integración.
