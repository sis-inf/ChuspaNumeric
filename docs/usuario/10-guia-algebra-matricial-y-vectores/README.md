# Capítulo 10 — Guía práctica de álgebra matricial y vectores

## 1. Propósito y qué aprenderás en este capítulo

Este capítulo te enseña a usar ChuspaNumeric para trabajar con **matrices** y **vectores**: sumar, restar y multiplicar matrices, calcular un determinante, medir el "tamaño" de un vector o de una matriz (normas), saber cuántas filas son realmente independientes (rango) y comprobar si una matriz es confiable para resolver sistemas de ecuaciones (número de condición).

Al terminar sabrás:

- Realizar operaciones básicas con matrices y con vectores.
- Calcular el determinante de una matriz de 3×3 con la regla de Sarrus.
- Calcular normas: euclideana, infinita, norma 1 y norma de Frobenius.
- Calcular el rango de una matriz.
- Interpretar el número de condición y reconocer una matriz mal condicionada.
- Entender los mensajes de error más comunes y corregir los datos de entrada.

**Requisitos previos**

- Tener ChuspaNumeric disponible en tu equipo (consulta [Instalación](../../instalacion.md)).
- Tener Node.js instalado y saber ejecutar un archivo con el comando `node`.
- Conocer lo básico de matrices: filas, columnas y qué significa multiplicar una matriz por otra.

## 2. Explicación detallada paso a paso

### 2.1 Cómo se usan las funciones

Las operaciones de este capítulo se usan **desde código JavaScript**. No hay botones ni menús, y el comando `chuspanumeric` de la terminal solo ofrece `biseccion` y `newtonRaphson`, por lo que no incluye estas operaciones.

Cada ejemplo es un archivo con extensión `.mjs` que se ejecuta con `node nombre-del-archivo.mjs`. Las primeras líneas del archivo importan las funciones que se van a usar. Esta tabla indica de dónde se importa cada una:

| Funciones | Desde dónde se importan |
|---|---|
| `sumaMatrices`, `restaMatrices`, `multiplicarMatrices`, `transpuesta`, `multiplicarEscalar`, `determinanteSarrus`, `normaEuclideana`, `normaInfinita`, `normaFrobenius`, `calcularNumeroCondicion`, `sumaVectores`, `restaVectores`, `productoPunto`, `productoCruz`, `magnitudVector`, `normalizarVector`, `escalarPorVector` | Punto de entrada principal: `./src/index.js` (con el paquete instalado, `chuspanumeric`) |
| `trazaMatriz`, `potenciaMatriz` | `./src/matricial/algebra_matrices.js` |
| `norma1Matriz`, `normaInfinitaMatriz` | `./src/matricial/norma_matriz.js` |
| `calcularRango` | `./src/matricial/rango.js` |
| `distanciaEuclidiana`, `anguloEntreVectores` | `./src/utils/algebra_vectores.js` |

Las funciones de las últimas cuatro filas todavía no forman parte del punto de entrada principal. Se usan desde una copia del repositorio, ejecutando el archivo desde la carpeta raíz del proyecto (donde está la carpeta `src`).

### 2.2 Qué devuelve cada función

- **Matrices, determinante, normas, rango y número de condición** devuelven un objeto. El valor que buscas está en la propiedad `resultado`, y la propiedad `mensaje` indica qué se calculó:

  ```js
  const suma = sumaMatrices(A, B);
  console.log(suma.resultado); // [[6,8],[10,12]]
  console.log(suma.mensaje);   // Operación directa completada correctamente (no iterativa).
  ```

- **Las operaciones con vectores** devuelven el valor directamente, sin objeto:

  ```js
  console.log(sumaVectores(u, v)); // [5,7,9]
  ```

Un error muy común es olvidar `.resultado` en las matrices y ver en pantalla todo el objeto en lugar del número o de la matriz.

Los decimales se muestran con punto (por ejemplo `5.477225575051661`) porque Node.js usa esa notación.

### 2.3 Operaciones con matrices

Una matriz se escribe como un arreglo de filas. En los ejemplos usamos:

```js
const A = [[1, 2], [3, 4]];
const B = [[5, 6], [7, 8]];
```

Pasos para cualquier operación: escribe las matrices, llama a la función con ellas y lee `.resultado`.

| Operación | Función | Resultado |
|---|---|---|
| A + B | `sumaMatrices(A, B)` | `[[6,8],[10,12]]` |
| A − B | `restaMatrices(A, B)` | `[[-4,-4],[-4,-4]]` |
| A × B | `multiplicarMatrices(A, B)` | `[[19,22],[43,50]]` |
| Transpuesta de A | `transpuesta(A)` | `[[1,3],[2,4]]` |
| 2 × A | `multiplicarEscalar(2, A)` | `[[2,4],[6,8]]` |
| Traza de A | `trazaMatriz(A)` | `5` |
| A al cuadrado | `potenciaMatriz(A, 2)` | `[[7,10],[15,22]]` |

Cómo se obtiene cada resultado:

- **Producto**: cada elemento es la fila de A por la columna de B. Por ejemplo, el primero es 1·5 + 2·7 = 19.
- **Traza**: suma de la diagonal principal, 1 + 4 = 5.
- **Potencia**: A² es A × A. El exponente debe ser un entero mayor o igual a 0.

Reglas que debes cumplir:

- Para sumar o restar, las dos matrices deben tener el mismo tamaño.
- Para multiplicar, el número de columnas de la primera debe ser igual al número de filas de la segunda.
- La traza y la potencia exigen una matriz cuadrada.
- Todos los elementos deben ser números finitos (no `NaN`, no `Infinity`, no texto).

### 2.4 Determinante con la regla de Sarrus (3×3)

El determinante de una matriz de 3×3 se calcula con `determinanteSarrus`. **Solo acepta matrices de 3×3.**

Usamos:

```js
const S = [[2, -1, 0], [-1, 2, -1], [0, -1, 2]];
```

Pasos de la regla de Sarrus, para una matriz con elementos `a11 … a33`:

1. Suma los productos de las tres diagonales que bajan de izquierda a derecha:
   `a11·a22·a33 + a12·a23·a31 + a13·a21·a32`
   = 2·2·2 + (−1)(−1)·0 + 0·(−1)(−1) = 8.
2. Suma los productos de las tres diagonales que suben:
   `a13·a22·a31 + a11·a23·a32 + a12·a21·a33`
   = 0·2·0 + 2·(−1)(−1) + (−1)(−1)·2 = 4.
3. Resta: 8 − 4 = **4**.

`determinanteSarrus(S).resultado` devuelve `4`. Si el determinante es distinto de cero, la matriz es invertible; si es cero, no lo es.

### 2.5 Normas

Una norma es un número que mide el "tamaño" de un vector o de una matriz.

| Norma | Función | Qué calcula | Ejemplo |
|---|---|---|---|
| Euclideana (vector) | `normaEuclideana(v)` | Raíz de la suma de cuadrados | Para `[3, -4, 12]`: √(9 + 16 + 144) = 13 |
| Infinita (vector) | `normaInfinita(v)` | Mayor valor absoluto | Para `[3, -4, 12]`: 12 |
| Frobenius (matriz) | `normaFrobenius(M)` | Raíz de la suma de los cuadrados de todos los elementos | Para A: √30 ≈ 5.4772 |
| Norma 1 (matriz) | `norma1Matriz(M)` | Mayor suma de valores absolutos por columna | Para A: máx(1+3, 2+4) = 6 |
| Norma infinito (matriz) | `normaInfinitaMatriz(M)` | Mayor suma de valores absolutos por fila | Para A: máx(1+2, 3+4) = 7 |

Para la matriz S de la sección anterior, las tres normas de matriz valen 4.

### 2.6 Rango

El **rango** es el número de filas realmente independientes de una matriz: una fila que se obtiene multiplicando o sumando otras no aporta información nueva. Se calcula con `calcularRango`, que recibe un **objeto** con la matriz en la propiedad `A`:

```js
calcularRango({ A: R }).resultado
```

- La matriz `R = [[1, 2, 3], [2, 4, 6], [1, 0, 1]]` tiene rango 2, porque su segunda fila es el doble de la primera.
- La matriz S de la sección 2.4 tiene rango 3 (el máximo posible para 3×3), y por eso es invertible.
- Acepta matrices rectangulares: `[[1, 2, 3], [4, 5, 6]]` tiene rango 2.
- Los valores menores que `1e-12` se tratan como cero.

### 2.7 Número de condición

El **número de condición** de una matriz cuadrada indica qué tan sensible es un sistema de ecuaciones a los pequeños errores de los datos:

- Un número **pequeño** (cercano a 1) indica una matriz **bien condicionada**: pequeños errores en los datos producen pequeños errores en el resultado.
- Un número **muy grande** indica una matriz **mal condicionada**: errores diminutos se amplifican y el resultado puede ser poco confiable.

Como regla práctica, con un número de condición κ pierdes aproximadamente log₁₀(κ) dígitos de precisión en la solución.

Se calcula como `κ = ‖A‖ · ‖A⁻¹‖`. ChuspaNumeric usa la norma de Frobenius, y `calcularNumeroCondicion(A, inversaA)` necesita que **tú le entregues la inversa**. Para una matriz de 2×2, la inversa se calcula a mano:

```text
Si A = [[a, b], [c, d]] y det = a·d − b·c ≠ 0,
entonces la inversa es (1/det) · [[d, −b], [−c, a]]
```

- Para `A = [[1, 2], [3, 4]]`: det = −2, inversa `[[-2, 1], [1.5, -0.5]]`, y κ = 15 (pierdes alrededor de 1 dígito).
- Para `M = [[1, 1], [1, 1.0001]]`: det = 0.0001, inversa `[[10001, -10000], [-10000, 10000]]`, y κ ≈ 40002 (pierdes alrededor de 4.6 dígitos). Dos filas casi iguales hacen que la matriz sea mal condicionada.

Puedes comprobar que la inversa es correcta multiplicando `A` por su inversa: debes obtener la matriz identidad.

### 2.8 Operaciones con vectores

Un vector se escribe como un arreglo simple. Usamos `u = [1, 2, 3]` y `v = [4, 5, 6]`:

| Operación | Función | Resultado |
|---|---|---|
| u + v | `sumaVectores(u, v)` | `[5,7,9]` |
| u − v | `restaVectores(u, v)` | `[-3,-3,-3]` |
| 2 × u | `escalarPorVector(2, u)` | `[2,4,6]` |
| Producto punto | `productoPunto(u, v)` | `32` |
| Producto cruz | `productoCruz(u, v)` | `[-3,6,-3]` |
| Magnitud de u | `magnitudVector(u)` | `3.7416573867739413` |
| u normalizado | `normalizarVector(u)` | `[0.2672612419124244,0.5345224838248488,0.8017837257372732]` |
| Distancia entre u y v | `distanciaEuclidiana(u, v)` | `5.196152422706632` |
| Ángulo entre u y v | `anguloEntreVectores(u, v)` | `0.2257261285527342` (radianes) |

Notas:

- El **producto punto** es 1·4 + 2·5 + 3·6 = 32.
- El **producto cruz** solo está definido para vectores de 3 componentes.
- Un vector **normalizado** tiene magnitud 1 y la misma dirección. No se puede normalizar el vector cero.
- El **ángulo** se entrega en radianes. Para pasarlo a grados, multiplícalo por `180 / Math.PI`: 0.2257… rad ≈ 12.93°.

## 3. Ejemplos completos

En los tres ejemplos, ejecuta el archivo desde la carpeta raíz del proyecto (la que contiene `src`). Cada ejemplo muestra los datos, los pasos, el código completo y el resultado exacto obtenido al ejecutarlo.

### Ejemplo 1: operaciones con matrices, determinante y normas

**Datos de entrada:** las matrices `A = [[1, 2], [3, 4]]`, `B = [[5, 6], [7, 8]]`, la matriz de 3×3 `S = [[2, -1, 0], [-1, 2, -1], [0, -1, 2]]` y el vector `v = [3, -4, 12]`.

**Pasos:**

1. En la carpeta raíz del proyecto, crea un archivo llamado `ejemplo-matrices.mjs`.
2. Copia en él este código:

   ```js
   import { sumaMatrices, restaMatrices, multiplicarMatrices, transpuesta, multiplicarEscalar, determinanteSarrus, normaEuclideana, normaInfinita, normaFrobenius } from './src/index.js';
   import { trazaMatriz, potenciaMatriz } from './src/matricial/algebra_matrices.js';
   import { norma1Matriz, normaInfinitaMatriz } from './src/matricial/norma_matriz.js';

   const A = [[1, 2], [3, 4]];
   const B = [[5, 6], [7, 8]];
   const S = [[2, -1, 0], [-1, 2, -1], [0, -1, 2]];
   const v = [3, -4, 12];
   const m = (titulo, r) => console.log(titulo.padEnd(30), JSON.stringify(r.resultado));

   console.log('== Operaciones con matrices ==');
   m('A + B', sumaMatrices(A, B));
   m('A - B', restaMatrices(A, B));
   m('A x B', multiplicarMatrices(A, B));
   m('Transpuesta de A', transpuesta(A));
   m('2 x A', multiplicarEscalar(2, A));
   m('Traza de A', trazaMatriz(A));
   m('A al cuadrado', potenciaMatriz(A, 2));
   console.log('== Determinante (Sarrus 3x3) ==');
   m('det(S)', determinanteSarrus(S));
   console.log('== Normas ==');
   m('Euclideana de [3,-4,12]', normaEuclideana(v));
   m('Infinita de [3,-4,12]', normaInfinita(v));
   m('Frobenius de A', normaFrobenius(A));
   m('Norma 1 de A', norma1Matriz(A));
   m('Norma infinito de A', normaInfinitaMatriz(A));
   m('Frobenius de S', normaFrobenius(S));
   m('Norma 1 de S', norma1Matriz(S));
   m('Norma infinito de S', normaInfinitaMatriz(S));
   ```

3. Ejecuta en la terminal:

   ```bash
   node ejemplo-matrices.mjs
   ```

**Resultado obtenido:**

```text
== Operaciones con matrices ==
A + B                          [[6,8],[10,12]]
A - B                          [[-4,-4],[-4,-4]]
A x B                          [[19,22],[43,50]]
Transpuesta de A               [[1,3],[2,4]]
2 x A                          [[2,4],[6,8]]
Traza de A                     5
A al cuadrado                  [[7,10],[15,22]]
== Determinante (Sarrus 3x3) ==
det(S)                         4
== Normas ==
Euclideana de [3,-4,12]        13
Infinita de [3,-4,12]          12
Frobenius de A                 5.477225575051661
Norma 1 de A                   6
Norma infinito de A            7
Frobenius de S                 4
Norma 1 de S                   4
Norma infinito de S            4
```

![Terminal con el resultado de ejecutar ejemplo-matrices.mjs: operaciones con matrices, determinante de Sarrus y normas](./captura-01-matrices-sarrus-normas.png)

**Qué ves en la captura:** la terminal tras ejecutar `node ejemplo-matrices.mjs`. La salida tiene tres bloques, cada uno con un encabezado entre signos `==`:

- **Operaciones con matrices:** siete líneas. En cada una, a la izquierda aparece el nombre de la operación (`A + B`, `A - B`, `A x B`, `Transpuesta de A`, `2 x A`, `Traza de A`, `A al cuadrado`) y a la derecha su resultado. Las matrices se muestran como filas entre corchetes, por ejemplo `[[6,8],[10,12]]`, y la traza como un único número, `5`.
- **Determinante (Sarrus 3x3):** una línea, `det(S)`, con el valor `4`.
- **Normas:** ocho líneas. Las dos primeras son las normas del vector `[3,-4,12]` (13 y 12). Las siguientes son las normas de las matrices A y S: Frobenius, norma 1 y norma infinito. Se ve, por ejemplo, que la norma de Frobenius de A es `5.477225575051661`, y que las tres normas de S valen `4`.

**Cómo leer el resultado:** `det(S) = 4` es distinto de cero, así que S es invertible. Los valores coinciden con los cálculos a mano de las secciones 2.3 a 2.5.

### Ejemplo 2: rango y número de condición

**Datos de entrada:** la matriz `S` del ejemplo anterior, la matriz `R = [[1, 2, 3], [2, 4, 6], [1, 0, 1]]` (su segunda fila es el doble de la primera), la matriz `A = [[1, 2], [3, 4]]` con inversa `[[-2, 1], [1.5, -0.5]]` y la matriz `M = [[1, 1], [1, 1.0001]]` con inversa `[[10001, -10000], [-10000, 10000]]`.

**Pasos:**

1. Crea un archivo llamado `ejemplo-rango-condicion.mjs` en la carpeta raíz del proyecto.
2. Copia en él este código:

   ```js
   import { calcularNumeroCondicion } from './src/index.js';
   import { calcularRango } from './src/matricial/rango.js';

   const S = [[2, -1, 0], [-1, 2, -1], [0, -1, 2]];
   const R = [[1, 2, 3], [2, 4, 6], [1, 0, 1]];
   const A = [[1, 2], [3, 4]];
   const invA = [[-2, 1], [1.5, -0.5]];
   const M = [[1, 1], [1, 1.0001]];
   const invM = [[10001, -10000], [-10000, 10000]];
   const r = (titulo, x) => console.log(titulo.padEnd(38), x.resultado);

   console.log('== Rango ==');
   r('Rango de S (filas independientes)', calcularRango({ A: S }));
   r('Rango de R (fila 2 = 2 x fila 1)', calcularRango({ A: R }));
   r('Rango de [[1,2,3],[4,5,6]]', calcularRango({ A: [[1, 2, 3], [4, 5, 6]] }));
   console.log('== Numero de condicion (norma de Frobenius) ==');
   r('cond(A)  matriz bien condicionada', calcularNumeroCondicion(A, invA));
   r('cond(M)  matriz mal condicionada', calcularNumeroCondicion(M, invM));
   ```

3. Ejecuta:

   ```bash
   node ejemplo-rango-condicion.mjs
   ```

**Resultado obtenido:**

```text
== Rango ==
Rango de S (filas independientes)      3
Rango de R (fila 2 = 2 x fila 1)       2
Rango de [[1,2,3],[4,5,6]]             2
== Numero de condicion (norma de Frobenius) ==
cond(A)  matriz bien condicionada      15
cond(M)  matriz mal condicionada       40002.000100000005
```

![Terminal con el resultado de ejecutar ejemplo-rango-condicion.mjs: rango de tres matrices y número de condición de una matriz bien condicionada y otra mal condicionada](./captura-02-rango-numero-condicion.png)

**Qué ves en la captura:** la terminal tras ejecutar `node ejemplo-rango-condicion.mjs`, con dos bloques:

- **Rango:** tres líneas. La matriz S tiene rango `3`, la matriz R tiene rango `2` (por su fila repetida) y la matriz rectangular `[[1,2,3],[4,5,6]]` tiene rango `2`.
- **Numero de condicion (norma de Frobenius):** dos líneas. `cond(A)` vale `15` y `cond(M)` vale `40002.000100000005`.

**Cómo leer el resultado:**

1. R tiene rango 2 aunque es de 3×3: no es invertible y no se puede resolver un sistema con ella de forma única.
2. `cond(A) = 15` es pequeño: la matriz es bien condicionada y pierdes alrededor de 1 dígito de precisión.
3. `cond(M) ≈ 40002` es muy grande: aunque `M` parece inocente, sus dos filas son casi iguales. Esa matriz es mal condicionada y pierdes alrededor de 4.6 dígitos de precisión.

### Ejemplo 3: operaciones con vectores

**Datos de entrada:** los vectores `u = [1, 2, 3]` y `v = [4, 5, 6]`.

**Pasos:**

1. Crea un archivo llamado `ejemplo-vectores.mjs` en la carpeta raíz del proyecto.
2. Copia en él este código:

   ```js
   import { sumaVectores, restaVectores, productoPunto, productoCruz, magnitudVector, normalizarVector, escalarPorVector } from './src/index.js';
   import { distanciaEuclidiana, anguloEntreVectores } from './src/utils/algebra_vectores.js';

   const u = [1, 2, 3];
   const v = [4, 5, 6];
   const p = (titulo, x) => console.log(titulo.padEnd(32), JSON.stringify(x));
   const angulo = anguloEntreVectores(u, v);

   p('u + v', sumaVectores(u, v));
   p('u - v', restaVectores(u, v));
   p('2 x u', escalarPorVector(2, u));
   p('Producto punto u . v', productoPunto(u, v));
   p('Producto cruz u x v', productoCruz(u, v));
   p('Magnitud de u', magnitudVector(u));
   p('u normalizado', normalizarVector(u));
   p('Distancia entre u y v', distanciaEuclidiana(u, v));
   p('Angulo entre u y v (radianes)', angulo);
   p('Angulo entre u y v (grados)', angulo * 180 / Math.PI);
   ```

3. Ejecuta:

   ```bash
   node ejemplo-vectores.mjs
   ```

**Resultado obtenido:**

```text
u + v                            [5,7,9]
u - v                            [-3,-3,-3]
2 x u                            [2,4,6]
Producto punto u . v             32
Producto cruz u x v              [-3,6,-3]
Magnitud de u                    3.7416573867739413
u normalizado                    [0.2672612419124244,0.5345224838248488,0.8017837257372732]
Distancia entre u y v            5.196152422706632
Angulo entre u y v (radianes)    0.2257261285527342
Angulo entre u y v (grados)      12.933154491899135
```

![Terminal con el resultado de ejecutar ejemplo-vectores.mjs: suma, resta, producto punto, producto cruz, magnitud, vector normalizado, distancia y ángulo entre dos vectores](./captura-03-vectores.png)

**Qué ves en la captura:** la terminal tras ejecutar `node ejemplo-vectores.mjs`, con diez líneas. A la izquierda va el nombre de la operación y a la derecha el resultado: los vectores se muestran entre corchetes (`[5,7,9]`, `[-3,6,-3]`) y los demás resultados como números (`32`, `3.7416573867739413`, `5.196152422706632`). Las dos últimas líneas muestran el mismo ángulo en radianes (`0.2257261285527342`) y en grados (`12.933154491899135`).

**Cómo leer el resultado:** el ángulo es pequeño porque `u` y `v` apuntan casi en la misma dirección. La distancia 5.196… es √27, la longitud del vector `v − u = [3, 3, 3]`.

## 4. Errores frecuentes y consejos prácticos

Cuando los datos no son válidos, las funciones lanzan un error de tipo `ErrorParametros` con un mensaje que explica el problema. Esta tabla reúne los casos más comunes, con el mensaje tal como aparece:

| Problema habitual | Mensaje que verás | Cómo resolverlo |
|---|---|---|
| Sumar o restar matrices de distinto tamaño | `dimensiones incompatibles para suma: A es 2x2, B es 1x3. Ambas deben ser del mismo tamaño.` | Comprueba que las dos matrices tengan las mismas filas y columnas. |
| Multiplicar matrices cuyas dimensiones no encajan | `dimensiones incompatibles para multiplicación: A es 2x2, B es 1x3. Las columnas de A (2) deben igualar las filas de B (1).` | Las columnas de la primera matriz deben ser iguales a las filas de la segunda. |
| Usar Sarrus con una matriz que no es 3×3 | `la matriz debe ser 3x3. Se recibieron 2 filas.` | `determinanteSarrus` solo funciona con matrices de 3×3. |
| Pasar la matriz directamente a `calcularRango` | `'A' debe ser una matriz no vacía (arreglo de arreglos). Se recibió: undefined.` | Envuélvela en un objeto: `calcularRango({ A: matriz })`. |
| Dar a `calcularNumeroCondicion` una inversa de otro tamaño | `A e inversaA deben tener las mismas dimensiones, se recibió 2x2 y 3x3` | La inversa debe ser cuadrada y del mismo tamaño que A. Calcúlala aparte (para 2×2, con la fórmula de la sección 2.7). |
| Usar `NaN`, `Infinity` o texto en una matriz | `'A[0][1]' no es un número finito. Se recibió: NaN.` | Revisa que todos los elementos sean números finitos. |
| Calcular la traza de una matriz que no es cuadrada | `la traza requiere una matriz cuadrada: A es 2x3.` | Usa una matriz con igual número de filas y columnas. |
| Elevar una matriz a un exponente negativo | `el exponente debe ser un entero mayor o igual a 0. Se recibió: -1.` | Usa un exponente entero igual o mayor que 0. |
| Normalizar el vector cero | `no se puede normalizar el vector cero.` | El vector cero no tiene dirección; usa un vector con al menos un componente distinto de cero. |
| Calcular el producto cruz de vectores que no son de 3 componentes | `productoCruz solo está definido para vectores de dimensión 3.` | Usa vectores de exactamente 3 componentes. |
| Calcular el ángulo con un vector cero | `no se puede calcular el ángulo con un vector de magnitud cero.` | Ambos vectores deben tener magnitud distinta de cero. |

Cada mensaje comienza con `ChuspaNumeric.` seguido del nombre de la función; en la tabla se omite ese prefijo para abreviar.

**Consejos prácticos**

- Si ves un objeto largo en lugar de un número, agrega `.resultado` a la llamada. Esto solo aplica a matrices, normas, determinante, rango y número de condición; los vectores devuelven el valor directo.
- Antes de usar una matriz en un sistema de ecuaciones, revisa su determinante o su rango: si el determinante es 0 o el rango es menor que el tamaño de la matriz, el sistema no tiene solución única.
- Un número de condición muy grande (por ejemplo, de miles) es una señal de alerta aunque el determinante no sea cero. Compara siempre el resultado con el orden de magnitud de tus datos.
- Comprueba tu inversa multiplicando `A` por ella: debes obtener la matriz identidad.
- Los ángulos se entregan en radianes; conviértelos a grados si lo necesitas.

## 5. Navegación del manual

- [Índice del manual de usuario](../README.md)
- [Capítulo anterior: guía de interpolación y splines](../09-guia-interpolacion-y-splines/README.md)
- [Capítulo siguiente: guía de diferencias, regresión y polinomios](../11-guia-diferencias-regresion-y-polinomios/README.md)
