# Capítulo 07. Guía práctica de integración numérica

## 1. Propósito y objetivos

La integración numérica permite aproximar el valor de una integral definida cuando no es posible o práctico obtener una solución analítica.

En este capítulo aprenderás a utilizar los métodos de integración implementados en ChuspaNumeric, elegir sus parámetros y comparar sus resultados.

### ¿Qué aprenderás?

- Comprender el funcionamiento de nueve métodos de integración numérica.
- Elegir correctamente el número de subintervalos o puntos.
- Identificar las restricciones de los métodos de Simpson.
- Comparar resultados numéricos con valores exactos.
- Reconocer errores frecuentes y corregirlos.

### Requisitos previos

Se recomienda conocer:

- Conceptos básicos de funciones matemáticas.
- Evaluación de funciones en un intervalo.
- Integrales definidas.
- Uso básico de JavaScript y Node.js.

## 2. Conceptos básicos

Una integral definida representa el área acumulada bajo una función en un intervalo:

\[
I=\int_a^b f(x)\,dx
\]

Donde:

- \(f(x)\): función que se desea integrar.
- \(a\): límite inferior.
- \(b\): límite superior.
- \(n\): cantidad de subintervalos, cuando el método lo utiliza.

Los métodos numéricos aproximan esta integral mediante evaluaciones de la función.

### 2.1. Elección del número de subintervalos

El parámetro `n` influye en la precisión de varios métodos.

Es importante respetar estas condiciones:

| Método | Restricción |
|---|---|
| Trapecio | Entero positivo, mínimo 1 |
| Simpson 1/3 | Entero positivo par |
| Simpson 3/8 | Entero positivo múltiplo de 3 |
| Simpson compuesto | Entero par, mínimo 2 |
| Punto medio | Entero positivo |
| Monte Carlo | Entero de muestras, mínimo 2 |
| Romberg | Utiliza `nMax` |
| Gauss-Legendre | Utiliza 2, 3, 4 o 5 puntos |
| Simpson adaptativo | Utiliza tolerancia y profundidad máxima |

No todos los métodos reciben los parámetros de la misma manera. Es importante respetar la forma de llamada indicada en cada ejemplo.

**Nota sobre la disponibilidad:** Romberg y Simpson adaptativo forman parte de las exportaciones públicas de `src/index.js` en la rama `dev`. Desde la raíz del repositorio pueden importarse mediante `import { romberg, simpsonAdaptativo } from './src/index.js'`. Su disponibilidad en el paquete publicado en npm depende de que se publique una versión que incluya estas exportaciones.

## 3. Métodos de integración numérica

### 3.1. Método del trapecio

Aproxima el área bajo la curva mediante trapecios.

Se utiliza cuando se busca una aproximación sencilla y se desea controlar el número de subintervalos.

Ejemplo:

```javascript
import { trapecio } from 'chuspanumeric';

const resultado = trapecio({
  f: x => x ** 2,
  a: 0,
  b: 1,
  n: 100
});

console.log(resultado.resultado);
```

Resultado obtenido:

```text
0.33335
```

El método devuelve un objeto con el resultado y la información de convergencia.

### 3.2. Método de Simpson 1/3

Aproxima la función mediante segmentos parabólicos.

El número de subintervalos `n` debe ser par y positivo.

Ejemplo:

```javascript
import { simpson13 } from 'chuspanumeric';

const resultado = simpson13({
  f: x => x ** 2,
  a: 0,
  b: 1,
  n: 100
});

console.log(resultado.resultado);
```

Resultado obtenido:

```text
0.33333333333333337
```

### 3.3. Método de Simpson 3/8

Utiliza aproximaciones polinómicas cúbicas.

Su condición principal es que `n` sea múltiplo de 3.

Ejemplo:

```javascript
import { simpson38 } from 'chuspanumeric';

const resultado = simpson38({
  f: x => x ** 2,
  a: 0,
  b: 1,
  n: 99
});

console.log(resultado.resultado);
```

Resultado obtenido:

```text
0.33333333333333337
```

### 3.4. Método de Simpson compuesto

Aplica la regla de Simpson 1/3 de manera compuesta sobre varios subintervalos.

Recibe la función, los límites y el número de subintervalos como argumentos individuales.

Ejemplo:

```javascript
import { simpsonCompuesto } from 'chuspanumeric';

const resultado = simpsonCompuesto(
  x => x ** 2,
  0,
  1,
  100
);

console.log(resultado.resultado);
```

Resultado obtenido:

```text
0.33333333333333337
```

El valor de `n` debe ser par y al menos 2.

### 3.5. Método de Simpson adaptativo

Ajusta el refinamiento de los intervalos según la tolerancia solicitada.

Es útil cuando se desea controlar el error estimado sin fijar previamente una cantidad uniforme de subintervalos.

La implementación recibe opciones como:

- `f`: función que se desea integrar.
- `a`: límite inferior.
- `b`: límite superior.
- `tolerancia`: precisión solicitada.
- `profundidadMaxima`: límite de subdivisiones.

**Disponibilidad:** este método está exportado desde la API pública de `src/index.js` en la rama `dev`. Desde la raíz del repositorio puede importarse mediante `import { simpsonAdaptativo } from './src/index.js'`. Para utilizarlo desde el paquete npm, se necesita una versión publicada que incluya esta exportación.

### 3.6. Método del punto medio

Aproxima la integral evaluando la función en el punto medio de cada subintervalo.

Ejemplo:

```javascript
import { puntoMedio } from 'chuspanumeric';

const resultado = puntoMedio({
  f: x => x ** 2,
  a: 0,
  b: 1,
  n: 100
});

console.log(resultado.resultado);
```

Resultado obtenido:

```text
0.33332500000000004
```

Al aumentar la cantidad de subintervalos se puede mejorar la aproximación.

### 3.7. Método de Romberg

Combina aproximaciones sucesivas del método del trapecio mediante extrapolación de Richardson.

Permite mejorar la precisión utilizando una tabla de aproximaciones.

La implementación utiliza opciones como `f`, `a`, `b`, `nMax` y `tolerancia`.

**Disponibilidad:** este método está exportado desde la API pública de `src/index.js` en la rama `dev`. Desde la raíz del repositorio puede importarse mediante `import { romberg } from './src/index.js'`. Para utilizarlo desde el paquete npm, se necesita una versión publicada que incluya esta exportación.

### 3.8. Método de Gauss-Legendre

Utiliza puntos y pesos de cuadratura para aproximar integrales.

En esta implementación se admiten 2, 3, 4 o 5 puntos.

Ejemplo:

```javascript
import { gaussLegendre } from 'chuspanumeric';

const resultado = gaussLegendre(
  x => x ** 2,
  0,
  1,
  5
);

console.log(resultado.resultado);
```

Resultado obtenido:

```text
0.33333333333333326
```

Es especialmente útil para obtener aproximaciones precisas con pocas evaluaciones de la función en casos adecuados.

### 3.9. Método de Monte Carlo

Estima la integral utilizando muestras aleatorias dentro del intervalo.

Es un método probabilístico: dos ejecuciones pueden producir resultados ligeramente diferentes.

Ejemplo:

```javascript
import { integracionMonteCarlo } from 'chuspanumeric';

const resultado = integracionMonteCarlo(
  x => x ** 2,
  0,
  1,
  10000
);

console.log(resultado.resultado);
console.log(resultado.errorEstandar);
```

Una ejecución real produjo:

```text
Resultado: 0.33228337394742014
Error estándar: 0.0029704391373441092
```

El resultado puede variar en cada ejecución debido al muestreo aleatorio. El error estándar permite tener una referencia sobre la variabilidad de la estimación.

## 4. Ejemplos completos

### Ejemplo 1. Integrar una función cuadrática

Se desea calcular:

\[
I=\int_0^1 x^2\,dx
\]

**Paso 1. Identificar la función:**

\[
f(x)=x^2
\]

**Paso 2. Establecer los límites:**

- Límite inferior: 0.
- Límite superior: 1.

**Paso 3. Ejecutar el método de Simpson 1/3:**

```javascript
import { simpson13 } from 'chuspanumeric';

const resultado = simpson13({
  f: x => x ** 2,
  a: 0,
  b: 1,
  n: 100
});

console.log('Resultado:', resultado.resultado);
console.log('Convergió:', resultado.convergio);
```

**Paso 4. Comparar con el valor exacto:**

\[
I=\left[\frac{x^3}{3}\right]_0^1
=\frac{1}{3}
\]

Resultado numérico obtenido:

```text
0.33333333333333337
```

Valor exacto:

```text
0.3333333333333333
```

La aproximación coincide con el valor exacto dentro de la precisión numérica de JavaScript.

### Ejemplo 2. Comparar diferentes métodos

Se comparan los métodos utilizando la misma función y los mismos límites:

\[
I=\int_0^1 x^2\,dx=\frac{1}{3}
\]

El valor exacto es \(1/3 \approx 0.3333333333\).

#### Código reproducible

Desde la raíz del repositorio, crea un archivo temporal llamado `ejemplo-integracion-comparacion.mjs` con este contenido:

```javascript
import { trapecio } from './src/integracion/trapecio.js';
import { simpson13 } from './src/integracion/simpson-13.js';
import { simpson38 } from './src/integracion/simpson-38.js';
import { simpsonCompuesto } from './src/integracion/simpson_compuesto.js';
import { simpsonAdaptativo, romberg } from './src/index.js';
import { puntoMedio } from './src/integracion/punto_medio.js';
import gaussLegendre from './src/integracion/gauss_legendre.js';
import { integracionMonteCarlo } from './src/integracion/monte_carlo.js';

const f = x => x ** 2;

const resultados = [
  ['Trapecio', trapecio({ f, a: 0, b: 1, n: 100 })],
  ['Simpson 1/3', simpson13({ f, a: 0, b: 1, n: 100 })],
  ['Simpson 3/8', simpson38({ f, a: 0, b: 1, n: 99 })],
  ['Simpson compuesto', simpsonCompuesto(f, 0, 1, 100)],
  ['Simpson adaptativo', simpsonAdaptativo({
    f, a: 0, b: 1, tolerancia: 1e-6, profundidadMaxima: 20
  })],
  ['Punto medio', puntoMedio({ f, a: 0, b: 1, n: 100 })],
  ['Romberg', romberg({ f, a: 0, b: 1, nMax: 10, tolerancia: 1e-8 })],
  ['Gauss-Legendre', gaussLegendre(f, 0, 1, 4)],
  ['Monte Carlo', integracionMonteCarlo(f, 0, 1, 100000)]
];

for (const [metodo, resultado] of resultados) {
  console.log(`${metodo}:`, resultado);
}
```

Ejecuta el ejemplo desde la raíz del repositorio:

```bash
node ejemplo-integracion-comparacion.mjs
```

En este ejemplo, Simpson adaptativo y Romberg se importan desde la API pública de `src/index.js`. Los demás métodos se importan directamente desde sus archivos internos para documentar las implementaciones utilizadas.

#### Parámetros y resultados observados

| Método | Parámetros principales | Resultado |
|---|---|---:|
| Trapecio | n = 100 | 0.3333500000 |
| Simpson 1/3 | n = 100 | 0.3333333333 |
| Simpson 3/8 | n = 99 | 0.3333333333 |
| Simpson compuesto | n = 100 | 0.3333333333 |
| Simpson adaptativo | tolerancia = 1e-6; profundidad máxima = 20 | 0.3333333333 |
| Punto medio | n = 100 | 0.3333250000 |
| Romberg | nMax = 10; tolerancia = 1e-8 | 0.3333333333 |
| Gauss-Legendre | 4 puntos | 0.3333333333 |
| Monte Carlo | 100000 muestras | 0.3320196437 |

Los resultados corresponden a ejecuciones reales con \(f(x)=x^2\), \(a=0\) y \(b=1\). Los valores de la tabla se muestran redondeados a diez decimales.

**Interpretación:**

- Trapecio y punto medio presentan pequeñas diferencias respecto al valor exacto.
- Simpson, Romberg y Gauss-Legendre obtuvieron aproximaciones muy cercanas al valor exacto.
- Monte Carlo produjo una aproximación diferente debido a la aleatoriedad del muestreo. Su resultado puede variar en ejecuciones posteriores.
- La precisión observada depende de la función, el intervalo y los parámetros elegidos.
- Simpson adaptativo y Romberg también están disponibles mediante las exportaciones públicas de `src/index.js` en la rama `dev`.

## 5. Errores frecuentes y consejos prácticos

| Problema | Causa | Solución |
|---|---|---|
| Simpson 1/3 produce un error | `n` es impar | Utilizar un número par positivo |
| Simpson 3/8 produce un error | `n` no es múltiplo de 3 | Utilizar valores como 3, 6, 9, 12 o 99 |
| Simpson compuesto produce un error | `n` es impar o menor que 2 | Utilizar un número par igual o mayor que 2 |
| La función no devuelve un resultado válido | La función evaluada produce valores no numéricos | Verificar la expresión y sus parámetros |
| Monte Carlo produce resultados diferentes | Utiliza muestras aleatorias | Aumentar la cantidad de muestras y considerar el error estándar |
| Un método adaptativo no converge | Puede alcanzar la profundidad máxima | Revisar la tolerancia y la profundidad permitida |
| No se puede importar Romberg o Simpson adaptativo | Se utiliza una versión del paquete que todavía no incluye esas exportaciones o una ruta de importación incorrecta | Verificar las exportaciones disponibles en `src/index.js` y utilizar una versión publicada que las incluya |

### Recomendaciones prácticas

1. Verificar siempre los límites de integración.
2. Comprobar las restricciones de `n` antes de ejecutar.
3. Comparar los resultados con una solución analítica cuando esté disponible.
4. No interpretar el resultado de Monte Carlo como un valor determinista.
5. Revisar la propiedad `convergio` cuando el método la devuelve.
6. Comprobar que el método esté exportado antes de importarlo desde el paquete.

## 6. Evidencias de ejecución

Las siguientes capturas muestran ejecuciones reales de los métodos de integración sobre la función \(f(x)=x^2\), en el intervalo \([0,1]\).

### 6.1. Trapecio y métodos de Simpson

Se utilizaron 100 subintervalos para Trapecio, Simpson 1/3 y Simpson compuesto, y 99 subintervalos para Simpson 3/8. La captura muestra los resultados obtenidos y la convergencia de cada método.

![Ejecución de los métodos del trapecio y Simpson con sus resultados](./captura-01-trapecio-simpson.png)

### 6.2. Romberg y Gauss-Legendre

Se ejecutó Romberg con `nMax = 10` y tolerancia `1e-8`, y Gauss-Legendre con cuatro puntos. La captura muestra que ambos métodos obtuvieron aproximaciones cercanas a \(1/3\).

![Ejecución de Romberg y Gauss-Legendre con sus resultados](./captura-02-romberg-gauss-legendre.png)

### 6.3. Integración Monte Carlo

Se ejecutó Monte Carlo con 100000 muestras. La captura muestra la aproximación obtenida y el error estándar. Debido al muestreo aleatorio, el resultado puede variar en otras ejecuciones.

![Ejecución de integración Monte Carlo con 100000 muestras y error estándar](./captura-03-monte-carlo.png)

## 7. Navegación de la documentación

- [Índice general de la documentación](../README.md)
- [Guía de sistemas de ecuaciones lineales](../06-guia-sistemas-de-ecuaciones-lineales/README.md)
- [Guía de ecuaciones diferenciales ordinarias](../08-guia-ecuaciones-diferenciales-edo/README.md)

---

**Fin del capítulo 07.**
