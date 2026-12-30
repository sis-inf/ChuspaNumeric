# Capítulo 05. Guía práctica de ecuaciones no lineales

## 1. Propósito y objetivos

Una ecuación no lineal es una ecuación en la que la incógnita aparece en expresiones como potencias, productos, funciones exponenciales, logaritmos o funciones trigonométricas. Resolverla numéricamente permite encontrar aproximaciones de sus raíces cuando no es posible o práctico obtener una solución exacta.

En este capítulo aprenderás a utilizar los métodos de ecuaciones no lineales disponibles en ChuspaNumeric, seleccionar sus parámetros e interpretar los resultados de cada iteración.

### ¿Qué aprenderás?

- Reconocer cuándo conviene utilizar cada método.
- Identificar los datos iniciales que necesita cada algoritmo.
- Comprender la importancia de las derivadas y de los intervalos iniciales.
- Interpretar las aproximaciones, los errores y los criterios de convergencia.
- Reconocer problemas frecuentes y saber cómo corregirlos.

### Requisitos previos

Se recomienda conocer:

- Conceptos básicos de funciones y ecuaciones.
- Evaluación de funciones matemáticas.
- Noción de raíz de una función.
- Uso básico de JavaScript y Node.js.
- Manejo de funciones mediante expresiones como `x => x ** 2 - 2`.

## 2. Conceptos básicos

Resolver una ecuación no lineal consiste en encontrar un valor de \(x\) que satisfaga:

\[
f(x)=0
\]

Una raíz es un valor que hace que la función sea cero. Por ejemplo:

\[
f(x)=x^2-2
\]

La raíz positiva es:

\[
x=\sqrt{2}\approx 1.4142135624
\]

Los métodos numéricos generan aproximaciones sucesivas hasta satisfacer un criterio de precisión o alcanzar el máximo de iteraciones.

### 2.1. Parámetros principales

| Parámetro | Significado |
|---|---|
| `f` | Función cuya raíz se desea encontrar. |
| `a`, `b` | Extremos del intervalo inicial en métodos de intervalo. |
| `x0` | Primera aproximación inicial. |
| `x1`, `x2` | Aproximaciones adicionales, según el método. |
| `df` | Primera derivada de la función. |
| `d2f` | Segunda derivada de la función. |
| `g` | Función de iteración utilizada por Punto Fijo. |
| `tolerancia` | Precisión solicitada para el criterio de convergencia. |
| `maxIter` | Número máximo de iteraciones permitidas. |

Los valores predeterminados utilizados por estos métodos son, generalmente, `tolerancia = 1e-6` y `maxIter = 100`. Cada método tiene requisitos particulares que deben respetarse.

### 2.2. ¿Qué significa converger?

Un método converge cuando cumple el criterio de precisión implementado en su algoritmo. Esto no significa que todos los métodos utilicen exactamente la misma medida de error.

Por ejemplo:

- Bisección utiliza la mitad de la longitud del intervalo.
- Newton-Raphson utiliza la diferencia absoluta entre aproximaciones consecutivas.
- Secante utiliza la diferencia absoluta entre el nuevo valor y el valor actual.

Por eso, al comparar métodos, es necesario considerar qué representa el error que devuelve cada uno.

## 3. Comparación de los métodos

ChuspaNumeric expone siete métodos para resolver ecuaciones no lineales.

| Método | Datos iniciales | ¿Necesita derivadas? | Comportamiento habitual |
|---|---|---|---|
| Bisección | Intervalo `[a, b]` con cambio de signo | No | Convergencia segura y gradual si se cumplen las condiciones. |
| Falsa Posición | Intervalo `[a, b]` con cambio de signo | No | Puede avanzar más rápido que Bisección, aunque puede estancarse. |
| Newton-Raphson | Una aproximación `x0` | Primera derivada | Suele converger rápidamente cerca de una raíz adecuada. |
| Secante | Dos aproximaciones `x0`, `x1` | No | Puede converger rápidamente sin calcular derivadas. |
| Punto Fijo | Aproximación `x0` y función `g` | No | Depende de la elección de `g`; puede ser lento o no converger. |
| Müller | Tres aproximaciones `x0`, `x1`, `x2` | No | Puede converger rápidamente, pero depende de los puntos iniciales. |
| Halley | Una aproximación `x0` | Primera y segunda derivada | Puede converger muy rápidamente cerca de una raíz adecuada. |

La rapidez indicada es orientativa, no una garantía. Depende de la función, de las aproximaciones iniciales y de las condiciones matemáticas del problema.

### 3.1. ¿Cómo elegir un método?

- **Bisección:** elige este método cuando conoces un intervalo en el que la función cambia de signo y buscas un procedimiento sencillo y controlado.
- **Falsa Posición:** úsalo cuando dispones de un intervalo con cambio de signo y deseas estimar la raíz mediante una recta secante.
- **Newton-Raphson:** es conveniente cuando puedes calcular la primera derivada y tienes una aproximación inicial razonable.
- **Secante:** es una alternativa a Newton-Raphson cuando no dispones de la derivada, pero puedes proporcionar dos aproximaciones.
- **Punto Fijo:** utilízalo cuando puedes expresar la ecuación en la forma \(x=g(x)\) y tienes razones para esperar que la iteración converja.
- **Müller:** puede ser útil cuando puedes proporcionar tres aproximaciones iniciales y deseas utilizar una interpolación cuadrática.
- **Halley:** resulta apropiado cuando puedes calcular la primera y la segunda derivada y dispones de una buena aproximación inicial.

## 4. Uso de los métodos

Los siguientes ejemplos utilizan las funciones públicas exportadas desde `src/index.js`. Se pueden ejecutar desde la raíz del repositorio con Node.js.

Para utilizar una versión instalada y publicada del paquete, se puede importar desde `chuspanumeric`, siempre que dicha versión incluya los métodos correspondientes.

### 4.1. Método de Bisección

Bisección divide repetidamente un intervalo en dos partes. Conserva la mitad en la que existe un cambio de signo y calcula el punto medio como nueva aproximación.

Su llamada tiene esta estructura:

```javascript
import { biseccion } from './src/index.js';

const resultado = biseccion({
  f: x => x ** 2 - 2,
  a: 1,
  b: 2,
  tolerancia: 1e-6,
  maxIter: 100
});

console.log(resultado.resultado);
```

**Requisitos:**

- La función debe ser válida y evaluable en el intervalo.
- Los extremos deben ser números finitos.
- Debe cumplirse `a < b`.
- La función debe presentar un cambio de signo: `f(a) * f(b) < 0`.
- La tolerancia debe ser positiva y `maxIter` debe ser un entero positivo.

El resultado incluye las aproximaciones, el estado de convergencia y la información de las iteraciones.

### 4.2. Método de Falsa Posición

Falsa Posición utiliza una recta que une los puntos correspondientes a los extremos del intervalo. La intersección de esa recta con el eje horizontal proporciona una nueva aproximación.

Su llamada tiene esta estructura:

```javascript
import { falsaPosicion } from './src/index.js';

const resultado = falsaPosicion({
  f: x => x ** 2 - 2,
  a: 1,
  b: 2,
  tolerancia: 1e-6,
  maxIter: 100
});

console.log(resultado.resultado);
```

**Requisitos:**

- Debe existir un cambio de signo entre los extremos.
- Los extremos deben ser finitos y cumplir `a < b`.
- La tolerancia debe ser positiva.
- `maxIter` debe ser un entero positivo.

En las iteraciones se registran los extremos, la aproximación calculada, los valores de la función y el error. El error de la primera iteración aparece como `null`, porque todavía no existe una aproximación anterior con la cual comparar.

Si no se alcanza el criterio de convergencia dentro del máximo de iteraciones, el método puede producir un error de convergencia.

### 4.3. Método de Newton-Raphson

Newton-Raphson utiliza la recta tangente a la función para obtener una nueva aproximación de la raíz.

La actualización se expresa como:

\[
x_{n+1}=x_n-\frac{f(x_n)}{f'(x_n)}
\]

Su llamada tiene esta estructura:

```javascript
import { newtonRaphson } from './src/index.js';

const resultado = newtonRaphson({
  f: x => x ** 2 - 2,
  df: x => 2 * x,
  x0: 1.5,
  tolerancia: 1e-6,
  maxIter: 100
});

console.log(resultado.resultado);
```

**Requisitos:**

- `f` debe ser una función.
- `df` debe proporcionar la primera derivada.
- `x0` debe ser una aproximación numérica inicial.
- La derivada no debe ser cero durante una actualización.

El usuario debe proporcionar la derivada: el método no la calcula automáticamente. Si la derivada es cero, puede producirse un error de dominio.

### 4.4. Método de la Secante

La Secante utiliza dos aproximaciones para estimar la raíz sin necesitar la primera derivada.

Su llamada tiene esta estructura:

```javascript
import { secante } from './src/index.js';

const resultado = secante({
  f: x => x ** 2 - 2,
  x0: 1,
  x1: 2,
  tolerancia: 1e-6,
  maxIter: 100
});

console.log(resultado.resultado);
```

**Requisitos:**

- `f` debe ser una función.
- `x0` y `x1` deben ser números finitos.
- La tolerancia debe ser positiva.
- `maxIter` debe ser un entero positivo.
- El denominador de la actualización no debe ser cero.

A diferencia de Bisección y Falsa Posición, no exige que los dos valores iniciales formen un intervalo con cambio de signo. Sin embargo, una elección inadecuada puede impedir la convergencia.

### 4.5. Método de Punto Fijo

Punto Fijo transforma el problema en una expresión de la forma:

\[
x=g(x)
\]

La aproximación se actualiza mediante:

\[
x_{n+1}=g(x_n)
\]

Su llamada tiene esta estructura:

```javascript
import { puntoFijo } from './src/index.js';

const resultado = puntoFijo({
  g: x => (x + 2 / x) / 2,
  x0: 1.5,
  tolerancia: 1e-6,
  maxIter: 100
});

console.log(resultado.resultado);
```

En este ejemplo se utiliza una función de iteración que permite aproximar la raíz positiva de \(x^2-2=0\).

**Requisitos:**

- `g` debe ser una función de iteración válida.
- `x0` debe ser un número.
- La tolerancia debe ser positiva.
- `maxIter` debe ser un entero positivo.

No basta con proporcionar la función original `f`: el usuario debe construir una función `g` adecuada. Una elección incorrecta puede provocar divergencia.

### 4.6. Método de Müller

Müller utiliza tres aproximaciones iniciales para construir una interpolación cuadrática y estimar una nueva raíz.

Su llamada tiene esta estructura:

```javascript
import { muller } from './src/index.js';

const resultado = muller({
  f: x => x ** 2 - 2,
  x0: 1,
  x1: 1.5,
  x2: 2,
  tolerancia: 1e-6,
  maxIter: 100
});

console.log(resultado.resultado);
```

**Requisitos:**

- `f` debe ser una función.
- `x0`, `x1` y `x2` deben ser números finitos y distintos.
- La tolerancia debe ser positiva.
- `maxIter` debe ser un entero positivo.

El método puede producir errores de dominio o convergencia cuando no puede construir la interpolación necesaria, por ejemplo, ante puntos repetidos o denominadores no válidos.

### 4.7. Método de Halley

Halley utiliza la primera y la segunda derivada para mejorar la aproximación de la raíz.

Su actualización es:

\[
x_{n+1}=x_n-\frac{2f(x_n)f'(x_n)}
{2[f'(x_n)]^2-f(x_n)f''(x_n)}
\]

Su llamada tiene esta estructura:

```javascript
import { halley } from './src/index.js';

const resultado = halley({
  f: x => x ** 2 - 2,
  df: x => 2 * x,
  d2f: x => 2,
  x0: 1.5,
  tolerancia: 1e-6,
  maxIter: 100
});

console.log(resultado.resultado);
```

**Requisitos:**

- `f` debe ser una función.
- `df` debe proporcionar la primera derivada.
- `d2f` debe proporcionar la segunda derivada.
- `x0` debe ser un número.
- La tolerancia debe ser positiva.
- `maxIter` debe ser un entero positivo.

Si el denominador de la actualización es cero, el método produce un error de dominio. El usuario debe proporcionar ambas derivadas; no se calculan automáticamente.

## 5. Ejemplos completos resueltos

### 5.1. Ejemplo 1: encontrar la raíz de \(x^2-2=0\)

**Objetivo:** aproximar la raíz positiva de la función:

\[
f(x)=x^2-2
\]

El valor exacto de referencia es:

\[
\sqrt{2}\approx 1.4142135624
\]

**Datos de entrada:**

- Función: `x => x ** 2 - 2`.
- Intervalo inicial: `[1, 2]`.
- Tolerancia: `1e-6`.
- Máximo de iteraciones: `100`.

**Pasos:**

1. Abre una terminal en la raíz del repositorio.
2. Comprueba que Node.js está disponible con `node --version`.
3. Importa `biseccion` desde `./src/index.js`.
4. Define la función `f(x) = x ** 2 - 2`.
5. Ejecuta el método con `a: 1`, `b: 2` y `tolerancia: 1e-6`.
6. Consulta `resultado`, `iteraciones` y `convergio`.

**Código ejecutado:**

```javascript
import { biseccion } from './src/index.js';

const f = x => x ** 2 - 2;

const resultado = biseccion({
  f,
  a: 1,
  b: 2,
  tolerancia: 1e-6
});

console.log(resultado);
```

**Resultado real obtenido:**

```text
resultado: 1.4142141342163086
iteraciones: 20
convergio: true
mensaje: Convergió en 20 iteraciones.
```

La aproximación obtenida está cerca de \(\sqrt{2}\). El método redujo progresivamente el intervalo hasta que su error, definido como la mitad de la longitud del intervalo, fue inferior a la tolerancia.

### 5.2. Ejemplo 2: encontrar la raíz de \(x^3-x-2=0\)

**Objetivo:** aproximar una raíz real de:

\[
f(x)=x^3-x-2
\]

**Datos de entrada:**

- Función: `x => x ** 3 - x - 2`.
- Intervalo inicial: `[1, 2]`.
- Tolerancia: `1e-6`.
- Máximo de iteraciones: `100`.

**Pasos:**

1. Define la función cúbica en JavaScript.
2. Selecciona el intervalo `[1, 2]`.
3. Comprueba que los extremos presentan signos opuestos.
4. Ejecuta Bisección con tolerancia `1e-6`.
5. Consulta la aproximación final y el estado de convergencia.

**Código ejecutado:**

```javascript
import { biseccion } from './src/index.js';

const f = x => x ** 3 - x - 2;

const resultado = biseccion({
  f,
  a: 1,
  b: 2,
  tolerancia: 1e-6
});

console.log(resultado.resultado);
console.log(resultado.iteraciones.length);
console.log(resultado.convergio);
```

**Resultado real obtenido:**

```text
resultado: 1.5213804244995117
iteraciones: 20
convergio: true
mensaje: Convergió en 20 iteraciones.
```

La raíz aproximada es `1.5213804244995117`. El resultado confirma que el método encontró una aproximación dentro del criterio de tolerancia establecido.

## 6. Interpretación de las iteraciones y resultados

Los métodos devuelven un objeto que contiene información sobre la aproximación y el proceso numérico. La estructura concreta de cada fila depende del método utilizado.

### 6.1. Campos generales del resultado

| Campo | Interpretación |
|---|---|
| `resultado` | Aproximación final de la raíz. |
| `iteraciones` | Lista de pasos realizados por el algoritmo. |
| `convergio` | Indica si se cumplió el criterio de convergencia. |
| `mensaje` | Descripción del estado final. |
| `meta` | Información adicional del método y sus parámetros. |

### 6.2. ¿Cómo leer la tabla de iteraciones?

Cada método registra variables diferentes:

| Método | Campos principales |
|---|---|
| Bisección | `n`, `a`, `b`, `c`, `fa`, `fb`, `fc`, `error` |
| Falsa Posición | `n`, `a`, `b`, `c`, `fa`, `fb`, `fc`, `error` |
| Newton-Raphson | `n`, `x`, `fx`, `dfx`, `error` |
| Secante | `n`, `xPrev`, `xActual`, `xNuevo`, `fxPrev`, `fxActual`, `error` |
| Punto Fijo | `n`, `x`, `gx`, `error` |
| Müller | `n`, `x0`, `x1`, `x2`, `xNuevo`, `fxNuevo`, `error` |
| Halley | `n`, `x`, `fx`, `dfx`, `d2fx`, `error` |

El número `n` identifica la iteración. Los demás campos muestran los valores utilizados o calculados durante ese paso.

En Bisección y Falsa Posición:

- `a` y `b` representan los extremos actuales.
- `c` representa la nueva aproximación.
- `fa`, `fb` y `fc` son los valores de la función.
- `error` representa la medida de error utilizada por el método.

En Newton-Raphson y Halley:

- `x` es la aproximación actual.
- `fx` es el valor de la función.
- `dfx` es la primera derivada.
- `d2fx` es la segunda derivada, en Halley.
- `error` es la diferencia absoluta entre aproximaciones consecutivas.

En Secante y Punto Fijo se registran los valores necesarios para seguir las actualizaciones sucesivas.

**Importante:** no compares directamente los errores de dos métodos sin comprobar qué mide cada uno. Un error pequeño es útil, pero también conviene comprobar el valor de la función en la aproximación final.

### 6.3. Interpretación de las capturas

Las siguientes imágenes corresponden a ejecuciones reales de los métodos desde Node.js, utilizando la función \(f(x)=x^2-2\).

#### Ejecución de Bisección

![Ejecución real del método de Bisección: tabla de iteraciones, aproximación de la raíz y estado de convergencia](./captura-01-biseccion.png)

La captura muestra los intervalos sucesivos, los puntos medios y los errores calculados. El resultado final es aproximadamente `1.4142141342`, obtenido en 20 iteraciones.

#### Ejecución de Newton-Raphson

![Ejecución real de Newton-Raphson: aproximaciones sucesivas, valores de la función y derivada, y raíz calculada](./captura-02-newton-raphson.png)

La tabla muestra cuatro iteraciones. Se observa cómo las aproximaciones se acercan rápidamente a la raíz positiva de la función.

#### Ejecución de Secante

![Ejecución real del método de la Secante: valores anteriores, actuales y nuevos, error y raíz aproximada](./captura-03-secante.png)

La captura muestra seis iteraciones y las aproximaciones sucesivas que permiten obtener una raíz cercana a `1.4142135624`.

## 7. Problemas frecuentes y soluciones

### 7.1. El intervalo inicial no presenta cambio de signo

**Problema:** Bisección o Falsa Posición rechazan el intervalo porque los valores de la función en sus extremos no tienen signos opuestos.

**Causa:** no se cumple la condición `f(a) * f(b) < 0`.

**Solución:**

1. Evalúa la función en los dos extremos.
2. Busca otro intervalo en el que los valores tengan signos opuestos.
3. Comprueba que ambos extremos sean números finitos y que `a < b`.

### 7.2. La derivada es cero en Newton-Raphson

**Problema:** Newton-Raphson no puede realizar una actualización.

**Causa:** la primera derivada es cero en la aproximación actual.

**Solución:**

1. Comprueba la expresión de la derivada.
2. Revisa el valor inicial `x0`.
3. Prueba otra aproximación inicial más adecuada.
4. Considera Secante o Bisección si cumplen sus respectivos requisitos.

### 7.3. El denominador de una actualización es cero

**Problema:** Secante o Halley no pueden calcular la siguiente aproximación.

**Causa:** el denominador de la fórmula de actualización es cero.

**Solución:**

1. Revisa los valores iniciales.
2. Comprueba que la función y sus derivadas estén correctamente definidas.
3. Prueba aproximaciones iniciales diferentes.
4. Considera otro método que sea adecuado para la función.

### 7.4. El método no converge

**Problema:** se alcanza el máximo de iteraciones sin satisfacer la tolerancia o se produce un error de convergencia.

**Causa:** las aproximaciones iniciales pueden ser inadecuadas, la función puede presentar dificultades numéricas o la función de iteración puede no ser convergente.

**Solución:**

1. Comprueba que la función esté correctamente escrita.
2. Revisa los valores iniciales.
3. Prueba una tolerancia razonable.
4. Comprueba si la función presenta discontinuidades o valores no finitos.
5. Selecciona otro método compatible con el problema.

Aumentar `maxIter` no garantiza que un método converja.

### 7.5. La función devuelve valores no finitos

**Problema:** aparecen valores como `Infinity` o `NaN`, o se produce un error de divergencia.

**Causa:** la función o alguna operación matemática genera un valor no finito.

**Solución:**

1. Evalúa la función en los valores iniciales.
2. Revisa divisiones entre cero, raíces y logaritmos.
3. Comprueba el dominio de la función.
4. Evita aproximaciones iniciales fuera del dominio válido.

## 8. Recomendaciones finales

- Comprueba las condiciones matemáticas antes de ejecutar un método.
- Selecciona valores iniciales adecuados.
- No confundas la tolerancia con el número máximo de iteraciones.
- Revisa `convergio` antes de utilizar el resultado como solución.
- Examina la tabla de iteraciones cuando necesites comprender el comportamiento del algoritmo.
- Contrasta la aproximación con la función original cuando sea posible.

## 9. Navegación de la documentación

- [Índice de la documentación de usuario](../README.md)
- [Capítulo 04. Entendiendo el resultado y los errores](../04-entendiendo-el-resultado-y-errores/README.md)
- [Capítulo 06. Guía de sistemas de ecuaciones lineales](../06-guia-sistemas-de-ecuaciones-lineales/README.md)