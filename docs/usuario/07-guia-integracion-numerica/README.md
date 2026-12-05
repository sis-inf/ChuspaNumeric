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

**Nota sobre la disponibilidad:** los métodos de Romberg y Simpson adaptativo tienen implementaciones en el código fuente del proyecto, pero actualmente no forman parte de las exportaciones públicas de `chuspanumeric`. Por ello, se explican sus características, pero no se presentan como métodos importables desde el paquete.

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

**Disponibilidad:** este método no está exportado actualmente desde la API pública del paquete. No debe importarse mediante `import { simpsonAdaptativo } from 'chuspanumeric'` hasta que se incorpore esa exportación.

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

**Disponibilidad:** este método no está exportado actualmente desde la API pública del paquete. No debe importarse mediante `import { romberg } from 'chuspanumeric'` hasta que se incorpore esa exportación.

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

Se utiliza nuevamente:

\[
I=\int_0^1 x^2\,dx=\frac{1}{3}
\]

Los siguientes resultados corresponden a ejecuciones realizadas con los parámetros indicados:

| Método | Resultado |
|---|---:|
| Trapecio | 0.3333500000 |
| Simpson 1/3 | 0.3333333333 |
| Simpson 3/8 | 0.3333333333 |
| Simpson compuesto | 0.3333333333 |
| Simpson adaptativo | 0.3333333333 |
| Punto medio | 0.3333250000 |
| Romberg | 0.3333333333 |
| Gauss-Legendre | 0.3333333333 |
| Monte Carlo | 0.3322833739 |

El valor exacto es aproximadamente `0.3333333333`.

**Interpretación:**

- Trapecio y punto medio presentan pequeñas diferencias respecto al valor exacto.
- Los métodos de Simpson, Romberg y Gauss-Legendre obtuvieron aproximaciones muy cercanas al valor exacto.
- Monte Carlo produjo una aproximación diferente debido a la aleatoriedad del muestreo.
- La precisión observada depende de la función, el intervalo y los parámetros elegidos.

Los resultados de Simpson adaptativo y Romberg corresponden a las ejecuciones realizadas sobre sus implementaciones en el código fuente; no implican que estén disponibles como importaciones públicas del paquete.

## 5. Errores frecuentes y consejos prácticos

| Problema | Causa | Solución |
|---|---|---|
| Simpson 1/3 produce un error | `n` es impar | Utilizar un número par positivo |
| Simpson 3/8 produce un error | `n` no es múltiplo de 3 | Utilizar valores como 3, 6, 9, 12 o 99 |
| Simpson compuesto produce un error | `n` es impar o menor que 2 | Utilizar un número par igual o mayor que 2 |
| La función no devuelve un resultado válido | La función evaluada produce valores no numéricos | Verificar la expresión y sus parámetros |
| Monte Carlo produce resultados diferentes | Utiliza muestras aleatorias | Aumentar la cantidad de muestras y considerar el error estándar |
| Un método adaptativo no converge | Puede alcanzar la profundidad máxima | Revisar la tolerancia y la profundidad permitida |
| No se puede importar Romberg o Simpson adaptativo | No están exportados desde la API pública | Consultar la disponibilidad de esos métodos antes de utilizarlos desde el paquete |

### Recomendaciones prácticas

1. Verificar siempre los límites de integración.
2. Comprobar las restricciones de `n` antes de ejecutar.
3. Comparar los resultados con una solución analítica cuando esté disponible.
4. No interpretar el resultado de Monte Carlo como un valor determinista.
5. Revisar la propiedad `convergio` cuando el método la devuelve.
6. Comprobar que el método esté exportado antes de importarlo desde el paquete.

## 6. Evidencias de ejecución

Para documentar el uso de los métodos, se deben incluir capturas de ejecuciones reales:

1. `captura-01-trapecio-simpson.png`: ejecución de los métodos del trapecio y Simpson.
2. `captura-02-romberg-gauss-legendre.png`: ejecución de Romberg y Gauss-Legendre.
3. `captura-03-monte-carlo.png`: ejecución de integración Monte Carlo.

Las capturas deben mostrar el código o comando ejecutado y los resultados obtenidos. No deben sustituirse por imágenes ilustrativas ni resultados inventados.

## 7. Navegación de la documentación

- [Índice general de la documentación](../../indice-general.md)
- [Documentación técnica de integración numérica](../../integracion-numerica.md)
- [Documentación de integración Monte Carlo](../../integracion-monte-carlo.md)

---

**Fin del capítulo 07.**
