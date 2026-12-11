# Capítulo 09 — Guía práctica de interpolación y splines

## 1. Propósito y qué aprenderás en este capítulo

Este capítulo explica cómo estimar valores intermedios a partir de una tabla de datos conocidos $(x_i, y_i)$ utilizando los métodos de interpolación disponibles en **ChuspaNumeric** (`trazo`), tanto desde la biblioteca en JavaScript/Node.js como desde el Playground web interactivo.

Al finalizar esta guía sabrás:
* Calcular interpolaciones puntuales mediante **interpolación lineal**, **polinomio de Lagrange**, **forma baricéntrica de Lagrange** y **diferencias divididas de Newton**.
* Evaluar directamente polinomios cuyos coeficientes ya conoces usando **`polyEval`** (regla de Horner).
* Construir y evaluar **splines cúbicos naturales** (`splines` y `splineCubicoNatural`) para obtener curvas suaves sin oscilaciones extremas.
* Elegir cuándo conviene usar splines cúbicos frente a polinomios globales de grado alto, y evitar errores habituales como nodos duplicados, puntos desordenados o extrapolación fuera de rango.

### Requisitos previos
* Tener **Node.js 16 o superior** instalado y el repositorio de **ChuspaNumeric** disponible en local.
* Haber revisado los conceptos básicos de entrada de datos y ejecución de scripts en los capítulos anteriores del manual.

---

## 2. Explicación detallada paso a paso

En **ChuspaNumeric**, todas las funciones de interpolación están exportadas en el módulo principal `src/index.js` (tanto en el espacio de nombres `interpolacion` como en la raíz de la biblioteca).

### 2.1. Interpolación lineal (`linearInterpolation`)
Estima un valor intermedio trazando una recta entre dos puntos conocidos $(x_0, y_0)$ y $(x_1, y_1)$:

1. Define los extremos del segmento $(x_0, y_0)$ y $(x_1, y_1)$, verificando que $x_0 \neq x_1$.
2. Llama a `linearInterpolation(x0, y0, x1, y1, x)` indicando el valor `x` a estimar (por ejemplo `linearInterpolation(2, 10, 4, 22, 2.5)`).
3. Obtén directamente el número interpolado $y = y_0 + \frac{y_1 - y_0}{x_1 - x_0}(x - x_0)$ (`13`).

---

### 2.2. Interpolación de Lagrange (`lagrange`)
Construye el único polinomio de grado $n - 1$ que pasa exactamente por $n$ puntos tabulados `[[x0, y0], [x1, y1], ...]`:

1. Prepara un arreglo `puntos` con al menos 2 pares `[xi, yi]`, asegurándote de que **no existan valores de $x$ repetidos**.
2. Invoca `lagrange({ puntos, x })` pasando el objeto de parámetros.
3. Inspecciona el objeto de respuesta estándar de ChuspaNumeric:
   * `resultado`: valor numérico estimado $P(x)$.
   * `iteraciones`: detalle de cada término base $L_i(x)$ y su contribución $y_i \cdot L_i(x)$.
   * `convergio`: `true` cuando el cálculo finaliza sin errores de validación.

---

### 2.3. Interpolación baricéntrica de Lagrange (`lagrangeBaricentrica`)
Ofrece una formulación numéricamente más estable y rápida para evaluar el polinomio de Lagrange cuando necesitas consultar múltiples puntos $x$ sobre la misma tabla de nodos:

1. Prepara los nodos conocidos $(x_i, y_i)$ sin valores de $x$ duplicados.
2. Ejecuta `lagrangeBaricentrica` siguiendo la firma exportada en `src/interpolacion/lagrange_barycentrica.js`.
3. Si el punto $x$ consultado coincide exactamente con uno de los nodos $x_i$, el algoritmo retorna directamente $y_i$ sin división por cero.

---

### 2.4. Diferencias divididas de Newton (`newtonDD`)
Genera el mismo polinomio interpolante que Lagrange, pero organizando los cálculos de forma incremental mediante una tabla de diferencias divididas:

1. Define `puntos` como arreglo de pares `[[x0, y0], [x1, y1], ...]` con valores de $x$ únicos.
2. Llama a `newtonDD({ puntos, x })`.
3. Consulta en el objeto devuelto:
   * `resultado`: valor evaluado del polinomio de Newton en `x`.
   * `iteraciones`: cada nivel de la tabla de diferencias divididas (`nivel: 0, 1, ...`).
   * `meta.parametros.coeficientes`: los coeficientes principales $b_0, b_1, \dots, b_{n-1}$ extraídos de la diagonal superior de la tabla.

---

### 2.5. Evaluación directa de polinomios con `polyEval`
Cuando ya dispones de los coeficientes de un polinomio ordenados de **mayor a menor grado** $[a_n, a_{n-1}, \dots, a_1, a_0]$ (por ejemplo, $P(x) = 2x^3 - 6x^2 + 2x - 1 \rightarrow [2, -6, 2, -1]$), puedes evaluarlo de forma eficiente mediante el esquema de Horner:

1. Declara el arreglo `coefficients` con al menos un elemento numérico (de mayor a menor potencia de $x$).
2. Ejecuta `polyEval(coefficients, x)` (por ejemplo `polyEval([2, -6, 2, -1], 3)`).
3. Obtén el valor numérico directo de $P(x)$ en tiempo lineal $O(n)$ (`5`).

---

### 2.6. Splines cúbicos naturales (`splines` y `splineCubicoNatural`)
En lugar de ajustar un único polinomio de grado alto sobre toda la tabla, los **splines cúbicos naturales** dividen el dominio en subintervalos $[x_i, x_{i+1}]$ y ajustan un polinomio cúbico suave en cada tramo, garantizando continuidad en la función, primera derivada y segunda derivada (con segunda derivada nula en los extremos).

ChuspaNumeric ofrece dos variantes equivalentes según el formato de entrada que prefieras:

1. **Formato por pares de puntos (`splines({ puntos, x })`):**
   * Requiere al menos **3 pares** `[[x0, y0], [x1, y1], [x2, y2], ...]`.
   * Los valores de $x$ deben estar ordenados en **orden estrictamente creciente** ($x_0 < x_1 < \dots < x_n$).
   * El punto `x` a evaluar debe pertenecer al intervalo cerrado $[x_0, x_n]$.
   * Devuelve `resultado` y un arreglo `iteraciones` con los coeficientes locales `(a, b, c, d)` de cada tramo cúbico $S_j(x) = a_j + b_j(x - x_j) + c_j(x - x_j)^2 + d_j(x - x_j)^3$.
2. **Formato por arreglos separados (`splineCubicoNatural(xs, ys, x)`):**
   * Recibe los arreglos `xs` e `ys` de igual longitud ($\ge 3$ elementos) con `xs` ordenado ascendentemente y el escalar `x`.
   * Devuelve `resultado` y `iteraciones` con los momentos $M_i$ en cada nodo.

### ¿Cuándo preferir splines cúbicos sobre Lagrange o Newton?
* **Usa Lagrange o Newton (`lagrange`, `newtonDD`)** cuando tengas pocos puntos (2 a 5 nodos) y sepas que los datos provienen de un fenómeno suave de bajo grado donde deseas una expresión polinómica única.
* **Usa Splines cúbicos (`splines`, `splineCubicoNatural`)** cuando tengas 5 o más puntos, datos experimentales o cambios bruscos de curvatura. Un polinomio único de grado alto tiende a oscilar fuertemente cerca de los extremos (**fenómeno de Runge**), mientras que los splines cúbicos mantienen la curva estable y suave tramo a tramo.

### Advertencias importantes
* **Nodos duplicados:** Nunca ingreses dos puntos con el mismo valor de $x$ ($x_i = x_j$). En `lagrange` y `newtonDD` esto produce división por cero y lanza `ErrorParametros`.
* **Orden de nodos en splines:** A diferencia de `lagrange` y `newtonDD`, los splines cúbicos exigen que $x_0 < x_1 < \dots < x_n$ esté estrictamente ordenado de menor a mayor.
* **Extrapolación:** Evita evaluar fuera del rango $[x_{\min}, x_{\max}]$. La función `splines` bloquea explícitamente cualquier valor $x < x_{\min}$ o $x > x_{\max}$ lanzando `ErrorParametros`; aunque `lagrange` y `newtonDD` permitan evaluar fuera del rango, los polinomios de grado alto divergen rápidamente al extrapolar.

---

## 3. Ejemplos completos de principio a fin

### Ejemplo 1: Estimación de temperatura mediante Lagrange y Newton (`lagrange` y `newtonDD`)

**Objetivo:** Estimar la temperatura de un reactor a las $x = 3.5\text{ horas}$ a partir de cuatro mediciones registradas durante el turno: $(1, 22.0)$, $(2, 25.5)$, $(4, 34.0)$ y $(5, 39.5)$.

#### Pasos de ejecución
1. Abre una terminal en la raíz del repositorio **ChuspaNumeric** o inicia el Playground web (`playground/index.html`).
2. Selecciona los métodos **`lagrange`** y **`newtonDD`** en la sección de Interpolación.
3. Ingresa la tabla de 4 puntos `[[1, 22.0], [2, 25.5], [4, 34.0], [5, 39.5]]` y fija el punto a evaluar en `x = 3.5`.
4. Ejecuta el cálculo para obtener la temperatura estimada y verificar que ambos métodos produzcan el mismo polinomio interpolante cúbico único y los coeficientes de Newton.

#### Resultado exacto obtenido
* **Valor estimado por `lagrange` en $x = 3.5$:** `31.6875` °C
* **Valor estimado por `newtonDD` en $x = 3.5$:** `31.6875` °C
* **Coeficientes de Newton:** `[22, 3.5, 0.25, 0]`

![Ejecución de interpolación de Lagrange y diferencias divididas de Newton](./captura-01-lagrange-newton.png)

**¿Qué se observa en pantalla?**  
En la captura anterior se aprecia la ejecución directa de `lagrange` y `newtonDD` sobre la tabla de 4 mediciones `[1, 22.0]`, `[2, 25.5]`, `[4, 34.0]`, `[5, 39.5]` evaluadas en `x = 3.5`. Se muestra que ambos métodos coinciden exactamente en `31.6875` y se despliegan los coeficientes de Newton (`[22, 3.5, 0.25, 0]`) junto con el desglose de contribuciones de cada nodo.

---

### Ejemplo 2: Perfil suave de elevación con Splines Cúbicos Naturales (`splines` y `splineCubicoNatural`)

**Objetivo:** Obtener la cota interpolada en el kilómetro $x = 2.5$ de un tramo vial topográfico definido por 5 estaciones: $(0, 120)$, $(1, 132)$, $(2, 145)$, $(3, 141)$ y $(4, 155)$.

#### Pasos de ejecución
1. Verifica que los nodos $x = [0, 1, 2, 3, 4]$ estén ordenados en forma estrictamente creciente y que $x = 2.5$ se encuentre dentro del intervalo $[0, 4]$.
2. Selecciona los métodos **`splines`** y **`splineCubicoNatural`** desde la interfaz de **ChuspaNumeric**.
3. Ingresa las 5 estaciones `[[0, 120], [1, 132], [2, 145], [3, 141], [4, 155]]` y el punto de evaluación `x = 2.5`.
4. Ejecuta el cálculo e inspecciona los coeficientes cúbicos `(a, b, c, d)` calculados para cada uno de los 4 intervalos $[0,1]$, $[1,2]$, $[2,3]$ y $[3,4]$.

#### Resultado exacto obtenido
* **Cota interpolada por `splines` en $x = 2.5$:** `143.392857142857` m
* **Cota interpolada por `splineCubicoNatural` en $x = 2.5$:** `143.392857142857` m
* **Tramo activo ($[2, 3]$):** $a_3 = 145$, $b_3 = 5.428571428571$, $c_3 = -13.928571428571$, $d_3 = 4.5$

![Evaluación de spline cúbico natural y coeficientes por tramo](./captura-02-spline-cubico.png)

**¿Qué se observa en pantalla?**  
La captura muestra la salida real al ejecutar `splines` y `splineCubicoNatural` sobre las 5 estaciones topográficas. Se visualiza el resultado idéntico (`143.392857142857`) en ambos métodos y la tabla de tramos cúbicos con los coeficientes `(a, b, c, d)` que garantizan una transición sin quiebres bruscos entre el ascenso hasta el km 2 y el descenso hacia el km 3.

---

## 4. Errores frecuentes y consejos prácticos

| Problema habitual | Causa | Cómo resolverlo |
| :--- | :--- | :--- |
| **`ErrorParametros: ... tienen el mismo valor de x. Los x deben ser únicos.`** | Existen dos o más pares con idéntica coordenada $x$ (por ejemplo `[[1, 10], [1, 12], [2, 15]]`), lo que provoca división por cero en el denominador $(x_i - x_j)$. | Elimina el punto duplicado o promedia previamente las lecturas $y$ correspondientes al mismo valor de $x$ antes de interpolar. |
| **`ErrorParametros: Los valores de x en los puntos deben estar en orden estrictamente creciente.`** | En `splines` o `splineCubicoNatural` se ingresaron nodos desordenados (por ejemplo `[[0, 1], [3, 4], [2, 2]]`) o con menos de 3 puntos. | Ordena la lista de puntos de menor a mayor según su primera coordenada (`puntos.sort((a, b) => a[0] - b[0])`) y asegúrate de proporcionar al menos 3 nodos. |
| **`ErrorParametros: El valor x (...) a evaluar está fuera del rango de los puntos [xMin, xMax].`** | Se intentó evaluar `splines` en un punto $x$ menor que el primer nodo o mayor que el último (extrapolación). | Limita las consultas de `x` al intervalo cerrado $[x_0, x_n]$ cubierto por tus datos tabulados o amplía la muestra con mediciones en los extremos. |
| **Oscilaciones irreales en los bordes con `lagrange` o `newtonDD`** | Se utilizó un polinomio único de grado alto (7 o más puntos) sobre datos con cambios pronunciados (fenómeno de Runge). | Sustituye el polinomio global por `splines({ puntos, x })` o `splineCubicoNatural(xs, ys, x)`, que ajustan cúbicas locales suaves sin sobreoscilación. |
| **Resultado incorrecto al usar `polyEval(coefficients, x)`** | Se pasaron los coeficientes en orden ascendente de potencias $[a_0, a_1, \dots, a_n]$ en lugar de descendente $[a_n, \dots, a_1, a_0]$. | Ordena siempre el arreglo desde el término de mayor grado hasta el término independiente. |

---

## 5. Navegación del manual

* [Volver al índice general del manual de usuario](../README.md)
* [Capítulo anterior: Capítulo 08 — Guía práctica de ecuaciones diferenciales (EDO)](../08-guia-ecuaciones-diferenciales-edo/README.md)
* [Capítulo siguiente: Capítulo 10 — Guía práctica de álgebra matricial y vectores](../10-guia-algebra-matricial-y-vectores/README.md)
