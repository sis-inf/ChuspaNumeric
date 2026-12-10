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
2. Llama a `linearInterpolation(x0, y0, x1, y1, x)` indicando el valor `x` a estimar.
3. Obtén directamente el número interpolado $y = y_0 + \frac{y_1 - y_0}{x_1 - x_0}(x - x_0)$.

```js
import { linearInterpolation } from './src/index.js';

const y = linearInterpolation(2, 10, 4, 22, 2.5);
// Resultado: 13