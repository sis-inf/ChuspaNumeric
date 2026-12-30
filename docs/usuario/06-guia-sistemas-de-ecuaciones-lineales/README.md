# Capítulo 06. Guía práctica de sistemas de ecuaciones lineales

## 1. Propósito y objetivos

Un sistema de ecuaciones lineales está formado por varias ecuaciones que comparten un conjunto de incógnitas. Resolverlo consiste en encontrar los valores que satisfacen todas las ecuaciones simultáneamente.

ChuspaNumeric proporciona métodos directos e iterativos para resolver sistemas lineales, además de funciones para calcular determinantes y matrices inversas.

En este capítulo aprenderás a representar un sistema mediante una matriz y un vector, seleccionar un procedimiento de resolución, ejecutar los métodos disponibles e interpretar sus resultados.

### ¿Qué aprenderás?

- Representar un sistema mediante una matriz de coeficientes A y un vector de términos independientes b.
- Diferenciar los métodos directos de los iterativos.
- Resolver sistemas con Gauss, Gauss con pivoteo parcial, Gauss-Jordan, LU y Cholesky.
- Utilizar los métodos iterativos Jacobi, Gauss-Seidel y SOR.
- Calcular determinantes de matrices 2×2 y 3×3.
- Obtener la matriz inversa cuando existe.
- Interpretar las aproximaciones, las iteraciones y los mensajes de error.
- Reconocer las condiciones matemáticas que requiere cada método.

### Requisitos previos

Se recomienda tener conocimientos básicos de:

- Operaciones con matrices y vectores.
- Sistemas de ecuaciones lineales.
- Determinantes y matrices inversas.
- Matrices triangulares.
- JavaScript y ejecución de programas con Node.js.

## 2. Conceptos básicos

### 2.1. Representación matricial

Un sistema de ecuaciones lineales puede expresarse mediante:

\[
Ax=b
\]

Donde:

- A es la matriz cuadrada de coeficientes.
- x es el vector de incógnitas.
- b es el vector de términos independientes.
- n es el número de ecuaciones y de incógnitas.

Por ejemplo, el sistema:

\[
\begin{aligned}
2x+y-z&=8\\
-3x-y+2z&=-11\\
-2x+y+2z&=-3
\end{aligned}
\]

Se representa como:

\[
A=
\begin{bmatrix}
2&1&-1\\
-3&-1&2\\
-2&1&2
\end{bmatrix},
\qquad
b=
\begin{bmatrix}
8\\-11\\-3
\end{bmatrix}
\]

Su solución es:

\[
x=
\begin{bmatrix}
2\\3\\-1
\end{bmatrix}
\]

Por tanto, las incógnitas son x = 2, y = 3 y z = -1.

### 2.2. Métodos directos e iterativos

Los métodos directos realizan transformaciones algebraicas para obtener la solución del sistema.

| Método | Descripción |
|---|---|
| Gauss | Elimina los elementos situados debajo de los pivotes y después realiza sustitución hacia atrás. |
| Gauss con pivoteo parcial | Intercambia filas para utilizar un pivote de mayor valor absoluto en cada columna. |
| Gauss-Jordan | Transforma la matriz aumentada para eliminar los elementos situados tanto encima como debajo de cada pivote. |
| LU | Descompone A en una matriz triangular inferior L y una superior U. |
| Cholesky | Descompone una matriz simétrica definida positiva como L por su transpuesta. |

Los métodos iterativos comienzan con una aproximación inicial y calculan nuevas aproximaciones hasta cumplir una tolerancia o alcanzar el máximo de iteraciones.

| Método | Descripción |
|---|---|
| Jacobi | Calcula cada componente nueva utilizando exclusivamente los valores de la iteración anterior. |
| Gauss-Seidel | Utiliza inmediatamente los valores nuevos que ya se calcularon durante la misma iteración. |
| SOR | Modifica las actualizaciones de Gauss-Seidel mediante un factor de relajación omega. |

La elección depende de las características de la matriz, el tamaño del sistema y la precisión deseada.

### 2.3. Condiciones importantes de las matrices

Antes de elegir un método, conviene comprobar las propiedades del sistema.

| Propiedad | Significado | Importancia |
|---|---|---|
| Matriz cuadrada | Tiene igual número de filas y columnas. | Es el formato requerido por estos métodos. |
| Matriz no singular | Su determinante es distinto de cero. | Tiene inversa y permite una solución única. |
| Diagonal no nula | Todos los elementos de la diagonal principal son distintos de cero. | Es requisito de Jacobi, Gauss-Seidel y SOR. |
| Diagonal dominante estricta | En cada fila, el valor absoluto del elemento diagonal supera la suma de los valores absolutos restantes. | Es una condición suficiente de convergencia para Jacobi y Gauss-Seidel. |
| Matriz simétrica | A es igual a su transpuesta. | Es requisito de Cholesky. |
| Definida positiva | Es simétrica y su forma cuadrática es positiva para todo vector no nulo. | Es requisito de Cholesky. |

La diagonal dominante estricta por filas se comprueba mediante:

\[
|a_{ii}|>\sum_{j\ne i}|a_{ij}|
\]

Esta condición garantiza la convergencia de Jacobi y Gauss-Seidel. No es la única condición que puede permitirles converger.

### 2.4. ¿Qué significan la tolerancia y las iteraciones?

La tolerancia establece qué tan pequeña debe ser la diferencia entre dos aproximaciones consecutivas para que el método considere que ha convergido.

En Jacobi, Gauss-Seidel y SOR se pueden configurar:

- `x0`: aproximación inicial. Si no se proporciona, se utiliza un vector de ceros.
- `tolerancia`: número positivo que determina el criterio de parada. Su valor predeterminado es `1e-6`.
- `maxIter`: máximo de iteraciones permitido. Su valor predeterminado es `100`.
- `omega`: factor de relajación de SOR. Su valor predeterminado es `1` y debe estar estrictamente entre 0 y 2.

Si el método alcanza `maxIter` sin cumplir la tolerancia, devuelve `convergio: false`. Esto no significa que haya encontrado una solución suficientemente precisa.


## 3. Preparación y ejecución

### 3.1. Entorno de trabajo

Los métodos de esta guía se pueden utilizar mediante las exportaciones públicas de ChuspaNumeric. Los ejemplos se ejecutan desde la raíz del repositorio y utilizan módulos ES.

Comprueba que Node.js está instalado:

```powershell
node --version
```

Para ejecutar los ejemplos, guarda el código JavaScript en un archivo con extensión `.mjs` dentro de la raíz del proyecto y ejecútalo con:

```powershell
node ejemplo.mjs
```

### 3.2. Estructura de entrada

Los métodos que resuelven sistemas reciben normalmente un objeto con la matriz `A` y el vector `b`.

```javascript
const A = [
  [2, 1, -1],
  [-3, -1, 2],
  [-2, 1, 2]
];

const b = [8, -11, -3];
```

Cada fila de `A` representa los coeficientes de una ecuación. La posición correspondiente de `b` contiene su término independiente. El número de filas y columnas de `A` debe coincidir y la longitud de `b` debe ser igual al orden de la matriz.

### 3.3. Métodos directos

Importa únicamente las funciones que necesites desde `src/index.js`.

**Gauss:**

```javascript
import { gauss } from './src/index.js';

const resultado = gauss({ A, b });

console.log('Solución:', resultado.resultado);
console.log('Convergió:', resultado.convergio);
console.log('Mensaje:', resultado.mensaje);
```

Gauss realiza eliminación hacia adelante y sustitución hacia atrás. Esta implementación no intercambia filas automáticamente. Si aparece un pivote nulo, puede ser necesario utilizar Gauss con pivoteo parcial.

**Gauss con pivoteo parcial:**

```javascript
import { gaussPivoteoParcial } from './src/index.js';

const resultado = gaussPivoteoParcial({
  A: [[0, 2], [1, 1]],
  b: [4, 3]
});

console.log('Solución:', resultado.resultado);
```

Este método selecciona el mayor pivote en valor absoluto entre las filas disponibles de la columna y puede intercambiar filas. En el ejemplo, la solución es `[1, 2]`.

**Gauss-Jordan:**

```javascript
import { gaussJordan } from './src/index.js';

const resultado = gaussJordan({
  A: [[2, 1], [1, 3]],
  b: [5, 7]
});

console.log('Solución:', resultado.resultado);
```

El método normaliza cada fila pivote y elimina los demás elementos de su columna. Para el ejemplo, la solución es `[1.6, 1.8]`.

**Descomposición LU:**

```javascript
import { lu } from './src/index.js';

const resultado = lu({ A, b });

console.log('Solución:', resultado.resultado.x);
console.log('Matriz L:', resultado.resultado.L);
console.log('Matriz U:', resultado.resultado.U);
```

La función devuelve las matrices triangulares `L` y `U`, además de la solución. Esta implementación utiliza la descomposición de Doolittle y no realiza pivoteo.

**Cholesky:**

```javascript
import {
  descomposicionCholesky,
  resolverCholesky
} from './src/index.js';

const matriz = [
  [4, 1, 1],
  [1, 3, 0],
  [1, 0, 2]
];

const vector = [7, 4, 5];

const factorizacion = descomposicionCholesky(matriz);
const L = factorizacion.resultado.L;

const solucion = resolverCholesky(L, vector);

console.log('Matriz L:', L);
console.log('Solución:', solucion.resultado.x);
```

Cholesky requiere una matriz simétrica definida positiva. Primero se calcula `A = L × Lᵀ` y después se resuelven los dos sistemas triangulares. La solución del ejemplo es `[1, 1, 2]`.

### 3.4. Métodos iterativos

Jacobi, Gauss-Seidel y SOR reciben `A` y `b`, y permiten configurar la aproximación inicial, la tolerancia y el máximo de iteraciones.

**Jacobi:**

```javascript
import { jacobi } from './src/index.js';

const resultado = jacobi({
  A: [
    [10, -1, 2],
    [-1, 11, -1],
    [2, -1, 10]
  ],
  b: [6, 22, -10],
  tolerancia: 1e-8,
  maxIter: 100
});

console.log('Solución:', resultado.resultado);
console.log('Convergió:', resultado.convergio);
console.log('Iteraciones:', resultado.iteraciones.length);
console.log('Mensaje:', resultado.mensaje);
```

**Gauss-Seidel:**

```javascript
import { gaussSeidel } from './src/index.js';

const resultado = gaussSeidel({
  A: [
    [10, -1, 2],
    [-1, 11, -1],
    [2, -1, 10]
  ],
  b: [6, 22, -10],
  tolerancia: 1e-8,
  maxIter: 100
});

console.log('Solución:', resultado.resultado);
console.log('Convergió:', resultado.convergio);
console.log('Iteraciones:', resultado.iteraciones.length);
console.log('Mensaje:', resultado.mensaje);
```

**SOR:**

```javascript
import { sor } from './src/index.js';

const resultado = sor({
  A: [
    [10, -1, 2],
    [-1, 11, -1],
    [2, -1, 10]
  ],
  b: [6, 22, -10],
  omega: 1.2,
  tolerancia: 1e-8,
  maxIter: 100
});

console.log('Solución:', resultado.resultado);
console.log('Convergió:', resultado.convergio);
console.log('Iteraciones:', resultado.iteraciones.length);
```

En SOR, `omega` debe ser mayor que 0 y menor que 2. Un valor de 1 corresponde a la actualización de Gauss-Seidel. Elegir un valor permitido no garantiza por sí solo la convergencia.

### 3.5. Determinantes y matriz inversa

ChuspaNumeric ofrece funciones para calcular determinantes de matrices 2×2 y 3×3.

```javascript
import { det2x2, det3x3 } from './src/index.js';

const determinante2 = det2x2([
  [4, 7],
  [2, 6]
]);

const determinante3 = det3x3([
  [2, 1, -1],
  [-3, -1, 2],
  [-2, 1, 2]
]);

console.log('Determinante 2×2:', determinante2.resultado);
console.log('Determinante 3×3:', determinante3.resultado);
```

Para obtener la matriz inversa:

```javascript
import { calcularInversa } from './src/index.js';

const A2 = [
  [4, 7],
  [2, 6]
];

const resultado = calcularInversa(A2);

console.log('Matriz inversa:', resultado.resultado);
```

La función acepta directamente la matriz o un objeto con la propiedad `A`. Una matriz singular no tiene inversa.


## 4. Ejemplos resueltos paso a paso

### 4.1. Resolver un sistema 3×3 mediante Gauss y LU

Se utilizará el siguiente sistema:

\[
\begin{aligned}
2x+y-z&=8\\
-3x-y+2z&=-11\\
-2x+y+2z&=-3
\end{aligned}
\]

**Paso 1. Construir la matriz y el vector.**

```javascript
const A = [
  [2, 1, -1],
  [-3, -1, 2],
  [-2, 1, 2]
];

const b = [8, -11, -3];
```

**Paso 2. Ejecutar Gauss.**

```javascript
import { gauss } from './src/index.js';

const resultado = gauss({ A, b });

console.log(resultado.resultado);
```

**Paso 3. Interpretar el resultado.**

La ejecución devuelve:

```text
[2, 3, -1]
```

Por tanto:

\[
x=2,\qquad y=3,\qquad z=-1
\]

**Paso 4. Resolver el mismo sistema mediante LU.**

```javascript
import { lu } from './src/index.js';

const resultado = lu({ A, b });

console.log('Solución:', resultado.resultado.x);
console.log('L:', resultado.resultado.L);
console.log('U:', resultado.resultado.U);
```

La solución obtenida también es `[2, 3, -1]`. La descomposición utiliza las matrices:

\[
L=
\begin{bmatrix}
1&0&0\\
-1.5&1&0\\
-1&4&1
\end{bmatrix}
\]

\[
U=
\begin{bmatrix}
2&1&-1\\
0&0.5&0.5\\
0&0&-1
\end{bmatrix}
\]

Ambos métodos resuelven el mismo sistema y permiten comprobar que se obtiene la misma solución.

### 4.2. Resolver un sistema mediante Jacobi y Gauss-Seidel

Se utilizará el sistema:

\[
\begin{aligned}
10x-y+2z&=6\\
-x+11y-z&=22\\
2x-y+10z&=-10
\end{aligned}
\]

**Paso 1. Identificar los datos.**

```javascript
const A = [
  [10, -1, 2],
  [-1, 11, -1],
  [2, -1, 10]
];

const b = [6, 22, -10];
```

La matriz es estrictamente diagonal dominante por filas, una condición suficiente para la convergencia de Jacobi y Gauss-Seidel.

**Paso 2. Configurar los parámetros.**

Se utilizará una tolerancia de `1e-8` y un máximo de 100 iteraciones. Si no se indica `x0`, los métodos comienzan con un vector de ceros.

**Paso 3. Ejecutar Jacobi.**

```javascript
import { jacobi } from './src/index.js';

const resultado = jacobi({
  A,
  b,
  tolerancia: 1e-8,
  maxIter: 100
});

console.log('Solución:', resultado.resultado);
console.log('Convergió:', resultado.convergio);
console.log('Iteraciones:', resultado.iteraciones.length);
console.log('Error final:', resultado.iteraciones.at(-1)?.error);
```

Resultado obtenido:

```text
Solución aproximada:
[1.000000000412158, 1.999999999715802, -0.9999999995747346]

Convergió: true
Iteraciones: 16
Error final: 3.108993487855426e-9
```

**Paso 4. Ejecutar Gauss-Seidel.**

```javascript
import { gaussSeidel } from './src/index.js';

const resultado = gaussSeidel({
  A,
  b,
  tolerancia: 1e-8,
  maxIter: 100
});

console.log('Solución:', resultado.resultado);
console.log('Convergió:', resultado.convergio);
console.log('Iteraciones:', resultado.iteraciones.length);
console.log('Error final:', resultado.iteraciones.at(-1)?.error);
```

Resultado obtenido:

```text
Solución aproximada:
[0.9999999999043959, 1.999999999999276, -0.9999999999809516]

Convergió: true
Iteraciones: 8
Error final: 1.0725753423181397e-9
```

**Paso 5. Comparar las soluciones.**

La solución exacta es:

\[
x=1,\qquad y=2,\qquad z=-1
\]

Ambos métodos se aproximan a esos valores. En esta ejecución, Gauss-Seidel necesitó 8 iteraciones y Jacobi 16. Esto corresponde a este sistema y a estos parámetros; no significa que Gauss-Seidel siempre sea más rápido.

### 4.3. Interpretar un error por pivote nulo

Considérese:

\[
A=
\begin{bmatrix}
1&2\\
2&4
\end{bmatrix},
\qquad
b=
\begin{bmatrix}
3\\6
\end{bmatrix}
\]

Las filas de la matriz son linealmente dependientes y su determinante es cero.

Al ejecutar Gauss:

```javascript
import { gauss } from './src/index.js';

try {
  const resultado = gauss({
    A: [[1, 2], [2, 4]],
    b: [3, 6]
  });

  console.log(resultado.resultado);
} catch (error) {
  console.log('Tipo de error:', error.name);
  console.log('Mensaje:', error.message);
}
```

La ejecución produce:

```text
Tipo de error: ErrorDominio
Mensaje:
ChuspaNumeric.gauss: pivote nulo en la columna 2.
El sistema no puede resolverse con este método sin pivoteo.
```

Este mensaje corresponde a la implementación de Gauss sin pivoteo. No debe interpretarse como que todos los sistemas singulares carecen de solución: según el vector `b`, pueden ser incompatibles o tener infinitas soluciones. En cualquier caso, una matriz singular no tiene solución única ni inversa.

## 5. Capturas de ejecución

Las siguientes imágenes muestran ejecuciones reales de ChuspaNumeric desde Node.js. Se incluyen como evidencia de los resultados descritos en esta guía.

### 5.1. Gauss y descomposición LU

![Ejecución real de Gauss y LU con un sistema de tres ecuaciones y tres incógnitas](./captura-01-gauss-lu.png)

La captura muestra la matriz de coeficientes, el vector de términos independientes y los resultados de ambos métodos. Los dos obtienen la solución `[2, 3, -1]`. También se muestran las matrices triangulares `L` y `U` de la descomposición LU.

### 5.2. Métodos iterativos Jacobi y Gauss-Seidel

![Ejecución real de Jacobi y Gauss-Seidel con sus aproximaciones, iteraciones y errores finales](./captura-02-jacobi-gauss-seidel.png)

Se observa la convergencia de los dos métodos para el mismo sistema, con tolerancia `1e-8` y máximo de 100 iteraciones. Jacobi converge en 16 iteraciones y Gauss-Seidel en 8 en esta ejecución.

### 5.3. Error de matriz singular

![Mensaje ErrorDominio de Gauss al encontrar un pivote nulo en una matriz singular](./captura-03-error-matriz-singular.png)

La imagen presenta el mensaje de error producido por Gauss al encontrar un pivote nulo. Es un ejemplo de por qué conviene comprobar las características de la matriz y seleccionar el método apropiado.


## 6. Errores frecuentes y recomendaciones

### 6.1. Dimensiones incompatibles

**Problema:** la matriz `A` no es cuadrada o el vector `b` no tiene la misma cantidad de elementos que el orden de la matriz.

**Recomendación:** comprueba que `A` tenga el mismo número de filas y columnas y que `b.length` coincida con ese número. Revisa también que todos los datos sean numéricos y finitos.

### 6.2. Pivote nulo en Gauss o LU

**Problema:** el método encuentra un pivote nulo y no puede continuar con la factorización o eliminación.

**Causa:** Gauss y LU, en sus implementaciones actuales, no realizan pivoteo.

**Recomendación:** prueba `gaussPivoteoParcial` cuando el sistema permita resolver el problema mediante intercambio de filas. El pivoteo parcial no garantiza que cualquier sistema pueda resolverse: una matriz singular seguirá sin tener solución única.

### 6.3. Diagonal principal con ceros en métodos iterativos

**Problema:** Jacobi, Gauss-Seidel o SOR no pueden comenzar el cálculo.

**Causa:** estos métodos requieren que todos los elementos de la diagonal principal sean distintos de cero.

**Recomendación:** revisa el orden de las ecuaciones y, si corresponde, intercambia filas para obtener una diagonal sin ceros. Comprueba también si la matriz presenta condiciones favorables para la convergencia.

### 6.4. Cholesky rechaza la matriz

**Problema:** la descomposición produce un error de dominio.

**Causa:** la matriz no cumple las condiciones de simetría y definición positiva requeridas por Cholesky.

**Recomendación:** comprueba que `A` sea simétrica y definida positiva antes de utilizar `descomposicionCholesky`. Si no cumple esas condiciones, selecciona otro método adecuado.

### 6.5. El método iterativo alcanza el máximo de iteraciones

**Problema:** el resultado contiene `convergio: false`.

**Causa:** el método alcanzó `maxIter` sin que el error entre aproximaciones consecutivas fuera menor que la tolerancia.

**Recomendación:** revisa la matriz, prueba otra aproximación inicial mediante `x0`, aumenta `maxIter` de forma razonable o ajusta la tolerancia según la precisión que necesites. En SOR también puedes experimentar con otro `omega` válido, teniendo en cuenta que ningún valor garantiza por sí solo la convergencia.

### 6.6. Factor de relajación SOR fuera del intervalo permitido

**Problema:** SOR rechaza el valor proporcionado para `omega`.

**Causa:** la implementación exige que el factor sea estrictamente mayor que 0 y menor que 2.

**Recomendación:** utiliza un valor dentro del intervalo abierto `(0, 2)`. Puedes comenzar con `omega: 1`, equivalente a la actualización de Gauss-Seidel.

### 6.7. Recomendaciones generales

- Verifica las dimensiones de `A` y `b` antes de ejecutar un método.
- Comprueba las propiedades matemáticas de la matriz antes de elegir el algoritmo.
- Compara las soluciones de distintos métodos cuando sea posible.
- No interpretes `convergio: false` como una solución suficientemente precisa.
- Recuerda que `det2x2` y `det3x3` calculan determinantes únicamente para matrices de orden 2 y 3.
- La matriz inversa solo existe si la matriz es no singular.
- En el Playground web actual, Gauss es el método lineal disponible en el selector. Para ejecutar Jacobi, Gauss-Seidel, SOR, LU, Cholesky y las demás funciones documentadas en esta guía, utiliza Node.js con las exportaciones de `src/index.js`.

## 7. Navegación

- [Volver al índice de las guías de usuario](../README.md).
- [Capítulo 05. Guía práctica de ecuaciones no lineales](../05-guia-ecuaciones-no-lineales/README.md).
- [Capítulo 07. Guía práctica de integración numérica](../07-guia-integracion-numerica/README.md).

