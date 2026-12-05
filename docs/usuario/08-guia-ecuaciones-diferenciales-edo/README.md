# Guía de ecuaciones diferenciales ordinarias (EDO)

## 1. Objetivo

Esta guía explica cómo resolver ecuaciones diferenciales ordinarias (EDO) mediante los métodos numéricos disponibles en ChuspaNumeric.

Está dirigida a estudiantes que desean comprender cómo se aproxima la solución de una ecuación diferencial utilizando métodos como Euler, Euler mejorado y Runge-Kutta de cuarto orden (RK4).

Al finalizar esta guía, el lector podrá:

- Reconocer una ecuación diferencial ordinaria de primer orden.
- Identificar la función, la condición inicial, el tamaño de paso y el tiempo final.
- Ejecutar los métodos numéricos de ChuspaNumeric.
- Comparar resultados numéricos con soluciones exactas.
- Identificar errores frecuentes al configurar y ejecutar los métodos.

## 2. Requisitos previos

Para realizar los ejemplos se necesita:

- Tener instalado Node.js.
- Tener el repositorio ChuspaNumeric descargado.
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

Esto significa que la derivada de la función \(y\) respecto al tiempo \(t\) depende de una función \(f\).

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

Aunque la API utiliza el nombre `x0`, en los ejemplos se interpreta como la variable independiente \(t\).

### 3.4. Tamaño de paso \(h\)

El tamaño de paso determina cuánto avanza el método en cada iteración.

Por ejemplo:

\[
h=0.1
\]

Significa que el cálculo avanza en intervalos de 0.1 unidades.

Un paso más pequeño puede mejorar la aproximación, aunque también requiere más iteraciones. La precisión depende del método y del comportamiento de la ecuación.

### 3.5. Tiempo final

El tiempo final indica hasta dónde se desea calcular la solución.

Por ejemplo:

\[
t_f=1
\]

Si se comienza en \(t_0=0\), el objetivo es aproximar la solución hasta el instante 1.

En la API de Euler y RK4 se utiliza el parámetro `xFinal`.

## 4. Métodos disponibles

### 4.1. Método de Euler

Es un método numérico de primer orden. Utiliza la pendiente calculada en el punto actual para aproximar el siguiente valor.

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

## 5. Ejemplo práctico 1: decaimiento exponencial

Se resolverá la siguiente ecuación:

\[
\frac{dy}{dt}=-2y
\]

Con la condición inicial:

\[
y(0)=1
\]

Parámetros:

| Parámetro | Valor |
|---|---:|
| Función | \(f(t,y)=-2y\) |
| Tiempo inicial | 0 |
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

La siguiente captura muestra la ejecución del método de Euler:

![Ejecución del método de Euler](captura-01-euler.png)

### 5.4. Evidencia de ejecución de RK4

La siguiente captura muestra la ejecución del método Runge-Kutta de cuarto orden:

![Ejecución del método Runge-Kutta de cuarto orden](captura-02-rk4.png)

### 5.5. Interpretación

El método de Euler obtiene una aproximación de 0.07776, mientras que RK4 obtiene aproximadamente 0.1354160146.

Al comparar estos resultados con la solución exacta, se observa que RK4 presenta un error absoluto menor para este ejemplo.

El error absoluto se calcula mediante:

\[
E_a=|y_{\text{exacto}}-y_{\text{aproximado}}|
\]

## 6. Ejemplo práctico 2: ecuación diferencial no autónoma

Ahora se resolverá:

\[
\frac{dy}{dt}=t+y
\]

Con la condición inicial:

\[
y(0)=1
\]

Parámetros:

| Parámetro | Valor |
|---|---:|
| Función | \(f(t,y)=t+y\) |
| Tiempo inicial | 0 |
| Valor inicial | 1 |
| Tamaño de paso | 0.1 |
| Tiempo final | 1 |

### 6.1. Solución exacta

La solución analítica es:

\[
y(t)=2e^t-t-1
\]

En el tiempo final:

\[
y(1)=2e-2\approx 3.4365636569
\]

### 6.2. Código para comparar Euler y RK4

Crea un archivo llamado `ejemplo-edo-2.mjs` en la raíz del repositorio:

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

console.table([
  {
    metodo: 'Euler',
    aproximacion: aproximacionEuler,
    errorAbsoluto: Math.abs(exacto - aproximacionEuler),
  },
  {
    metodo: 'RK4',
    aproximacion: aproximacionRK4,
    errorAbsoluto: Math.abs(exacto - aproximacionRK4),
  },
  {
    metodo: 'Solucion exacta',
    aproximacion: exacto,
    errorAbsoluto: 0,
  },
]);
```

Ejecuta:

```cmd
node ejemplo-edo-2.mjs
```

Resultados aproximados esperados:

| Método | Aproximación en \(t=1\) | Error absoluto |
|---|---:|---:|
| Euler | 3.9926132102 | 0.5560495533 |
| RK4 | 3.4365594883 | 0.0000041686 |
| Solución exacta | 3.4365636569 | 0 |

### 6.3. Interpretación

En este ejemplo, Euler presenta una diferencia mayor respecto a la solución exacta.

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

La siguiente captura muestra los resultados obtenidos al ejecutar los métodos y compararlos con la solución exacta:

![Comparación de Euler, Euler mejorado y RK4](captura-03-comparacion.png)

## 8. Errores frecuentes y soluciones

### 8.1. No proporcionar una función válida

**Problema:** se intenta ejecutar el método sin proporcionar una función para calcular la derivada.

**Solución:** definir una función de JavaScript y asignarla al parámetro `f`.

```javascript
const f = (t, y) => -2 * y;
```

### 8.2. Utilizar un tamaño de paso igual a cero o negativo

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

### 8.6. Utilizar un tamaño de paso que no divide el intervalo

**Problema:** se espera que todos los métodos terminen exactamente en el tiempo final, aunque el intervalo no sea múltiplo del paso.

**Solución:** revisar el comportamiento de la implementación. En Euler y RK4 con paso fijo, el último punto calculado puede quedar antes del tiempo final si el paso no divide exactamente el intervalo. En los ejemplos de esta guía se eligieron pasos que sí dividen el intervalo.

## 9. Navegación y documentación relacionada

- [Índice general de la documentación](../../indice-general.md)
- [Métodos para resolver ecuaciones diferenciales ordinarias](../../edo-metodos.md)
- [Siguiente guía de usuario disponible: Álgebra matricial y vectores](../10-guia-algebra-matricial-y-vectores/README.md)

Nota: los capítulos 7 y 9 de la serie de guías de usuario no se encuentran actualmente en la carpeta `docs/usuario`. Por ese motivo, se enlazan los documentos relacionados que sí están disponibles en el repositorio.

## 10. Conclusión

Los métodos numéricos permiten aproximar soluciones de ecuaciones diferenciales ordinarias cuando se desea obtener valores de la función en distintos instantes.

El método de Euler es sencillo de implementar y comprender, mientras que RK4 utiliza más evaluaciones de la función por paso para obtener, en muchos problemas, aproximaciones más precisas.

Los ejemplos desarrollados muestran la importancia de comparar los resultados numéricos con soluciones exactas cuando estas se conocen.

Para obtener resultados confiables es necesario definir correctamente la función, la condición inicial, el tamaño de paso y el intervalo de integración.
