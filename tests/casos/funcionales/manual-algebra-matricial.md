# Plan de pruebas manuales: álgebra matricial y vectorial

## 1. Objetivo y alcance

**Objetivo:** verificar manualmente el comportamiento real en `dev` (commit `9e473be`) de las operaciones de matrices, determinante por Sarrus, normas, rango, número de condición y álgebra de vectores de ChuspaNumeric.

**Cubierto:**
- `src/matricial/algebra_matrices.js`: `sumaMatrices`, `multiplicarMatrices`, `transpuesta`.
- `src/matricial/determinante_sarrus.js`: `determinanteSarrus`.
- `src/matricial/norma_matriz.js`: `norma1Matriz`, `normaInfinitaMatriz`, `normaFrobenius`.
- `src/matricial/rango.js`: `calcularRango`.
- `src/matricial/numero_condicion.js`: `calcularNumeroCondicion`.
- `src/utils/algebra_vectores.js`: `productoPunto`, `productoCruz`.
- Todas se invocan por la API pública `src/index.js`.

**Fuera de alcance:**
- La CLI (`node src/cli/trazo-cli.js`): solo ejecuta `biseccion` y `newtonRaphson`, no expone operaciones matriciales.
- `playground/index.html` y el bundle UMD: solo se verifica su estado (ver sección 2).
- Operaciones no listadas arriba: `restaMatrices`, `multiplicarEscalar`, `trazaMatriz`, `potenciaMatriz`, `normaEuclideana`, `normaInfinita` (vectores), `magnitudVector`, `normalizarVector`, `distanciaEuclidiana`, `anguloEntreVectores`, `sumaVectores`, `restaVectores`, `escalarPorVector`.
- Métodos de sistemas lineales, no lineales, interpolación y demás módulos.

## 2. Entorno y precondiciones

- Node.js 18 o superior (`node -v`).
- `npm install` ejecutado en la raíz del repo.
- Terminal abierta en la raíz del repo (PowerShell o bash). Los comandos de la sección 3 funcionan en ambas.
- CLI: `node src/cli/trazo-cli.js` (no se usa en esta suite, ver "Fuera de alcance").
- Navegador moderno solo si se quiere abrir `playground/index.html`. El playground carga `../dist/chuspanumeric.umd.js`. En `dev` la carpeta `dist/` no existe tras `npm install`: para generarla, ejecutar `npm run build` y comprobar que el estado "Verificando bundle UMD..." del playground cambia a bundle cargado. Los casos NUM-MAT-01 a NUM-MAT-24 no dependen de `dist/`.
- Registrar antes de ejecutar: sistema operativo, versión de Node y npm, y `git rev-parse HEAD`.

## 3. Casos de prueba

Cada comando imprime el resultado como JSON, o `NombreError: mensaje` si la función lanza una excepción. Para los casos Inválido, el resultado esperado es el mensaje exacto observado en `dev`.

### NUM-MAT-01

- **Tipo:** Válido
- **Escenario:** Suma de matrices 2x2
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { sumaMatrices } from './src/index.js'; try { console.log(JSON.stringify(sumaMatrices([[1,2],[3,4]],[[5,6],[7,8]]).resultado)) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `[[6,8],[10,12]]`

### NUM-MAT-02

- **Tipo:** Válido
- **Escenario:** Producto de matrices 2x3 por 3x2
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { multiplicarMatrices } from './src/index.js'; try { console.log(JSON.stringify(multiplicarMatrices([[1,2,3],[4,5,6]],[[7,8],[9,10],[11,12]]).resultado)) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `[[58,64],[139,154]]`

### NUM-MAT-03

- **Tipo:** Válido
- **Escenario:** Transpuesta de una matriz 2x3
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { transpuesta } from './src/index.js'; try { console.log(JSON.stringify(transpuesta([[1,2,3],[4,5,6]]).resultado)) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `[[1,4],[2,5],[3,6]]`

### NUM-MAT-04

- **Tipo:** Borde
- **Escenario:** Transpuesta de una matriz 1x1
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { transpuesta } from './src/index.js'; try { console.log(JSON.stringify(transpuesta([[5]]).resultado)) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `[[5]]`

### NUM-MAT-05

- **Tipo:** Inválido
- **Escenario:** Suma con dimensiones incompatibles (2x2 + 2x3)
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { sumaMatrices } from './src/index.js'; try { console.log(JSON.stringify(sumaMatrices([[1,2],[3,4]],[[1,2,3],[4,5,6]]))) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `ErrorParametros: ChuspaNumeric.sumaMatrices: dimensiones incompatibles para suma: A es 2x2, B es 2x3. Ambas deben ser del mismo tamaño.`

### NUM-MAT-06

- **Tipo:** Inválido
- **Escenario:** Producto con dimensiones incompatibles (2x2 por 3x2)
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { multiplicarMatrices } from './src/index.js'; try { console.log(JSON.stringify(multiplicarMatrices([[1,2],[3,4]],[[1,2],[3,4],[5,6]]))) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `ErrorParametros: ChuspaNumeric.multiplicarMatrices: dimensiones incompatibles para multiplicación: A es 2x2, B es 3x2. Las columnas de A (2) deben igualar las filas de B (3).`

### NUM-MAT-07

- **Tipo:** Válido
- **Escenario:** Determinante 3x3 por Sarrus
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { determinanteSarrus } from './src/index.js'; try { console.log(JSON.stringify(determinanteSarrus([[2,0,1],[1,3,2],[1,1,4]]).resultado)) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `18`

### NUM-MAT-08

- **Tipo:** Borde
- **Escenario:** Determinante Sarrus de matriz singular
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { determinanteSarrus } from './src/index.js'; try { console.log(JSON.stringify(determinanteSarrus([[1,2,3],[4,5,6],[7,8,9]]).resultado)) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `0`

### NUM-MAT-09

- **Tipo:** Inválido
- **Escenario:** Sarrus con matriz 2x2
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { determinanteSarrus } from './src/index.js'; try { console.log(JSON.stringify(determinanteSarrus([[1,2],[3,4]]))) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `ErrorParametros: ChuspaNumeric.determinanteSarrus: la matriz debe ser 3x3. Se recibieron 2 filas.`

### NUM-MAT-10

- **Tipo:** Válido
- **Escenario:** Norma 1 de matriz 3x3
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { norma1Matriz } from './src/index.js'; try { console.log(JSON.stringify(norma1Matriz([[1,-2,3],[4,5,-6],[-7,8,9]]).resultado)) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `18`

### NUM-MAT-11

- **Tipo:** Válido
- **Escenario:** Norma infinito de matriz 3x3
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { normaInfinitaMatriz } from './src/index.js'; try { console.log(JSON.stringify(normaInfinitaMatriz([[1,-2,3],[4,5,-6],[-7,8,9]]).resultado)) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `24`

### NUM-MAT-12

- **Tipo:** Válido
- **Escenario:** Norma de Frobenius de matriz 3x3
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { normaFrobenius } from './src/index.js'; try { console.log(JSON.stringify(normaFrobenius([[1,-2,3],[4,5,-6],[-7,8,9]]).resultado)) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `16.881943016134134`

### NUM-MAT-13

- **Tipo:** Inválido
- **Escenario:** Norma de Frobenius con un elemento NaN
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { normaFrobenius } from './src/index.js'; try { console.log(JSON.stringify(normaFrobenius([[1,NaN],[3,4]]))) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `ErrorParametros: ChuspaNumeric.normaFrobenius: todos los elementos de la matriz deben ser números finitos.`

### NUM-MAT-14

- **Tipo:** Válido
- **Escenario:** Rango completo (identidad 3x3)
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { calcularRango } from './src/index.js'; try { console.log(JSON.stringify(calcularRango({A:[[1,0,0],[0,1,0],[0,0,1]]}).resultado)) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `3`

### NUM-MAT-15

- **Tipo:** Borde
- **Escenario:** Rango de matriz con filas dependientes
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { calcularRango } from './src/index.js'; try { console.log(JSON.stringify(calcularRango({A:[[1,2,3],[4,5,6],[7,8,9]]}).resultado)) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `2`

### NUM-MAT-16

- **Tipo:** Inválido
- **Escenario:** Rango con filas de distinta longitud
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { calcularRango } from './src/index.js'; try { console.log(JSON.stringify(calcularRango({A:[[1,2],[3]]}))) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `ErrorParametros: ChuspaNumeric: todas las filas de 'A' deben tener la misma longitud (2). La fila 1 no cumple.`

### NUM-MAT-17

- **Tipo:** Válido
- **Escenario:** Número de condición de la matriz de Hilbert 3x3
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { calcularNumeroCondicion } from './src/index.js'; try { console.log(JSON.stringify(calcularNumeroCondicion([[1,1/2,1/3],[1/2,1/3,1/4],[1/3,1/4,1/5]],[[9,-36,30],[-36,192,-180],[30,-180,180]]).resultado)) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `526.1588210797192`

### NUM-MAT-18

- **Tipo:** Inválido
- **Escenario:** Número de condición con A (2x2) e inversa (3x3)
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { calcularNumeroCondicion } from './src/index.js'; try { console.log(JSON.stringify(calcularNumeroCondicion([[1,0],[0,1]],[[9,-36,30],[-36,192,-180],[30,-180,180]]))) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `ErrorParametros: ChuspaNumeric.calcularNumeroCondicion: A e inversaA deben tener las mismas dimensiones, se recibió 2x2 y 3x3`

### NUM-MAT-19

- **Tipo:** Válido
- **Escenario:** Producto punto de vectores 3D
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { productoPunto } from './src/index.js'; try { console.log(JSON.stringify(productoPunto([1,2,3],[4,5,6]))) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `32`

### NUM-MAT-20

- **Tipo:** Borde
- **Escenario:** Producto punto de vectores ortogonales
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { productoPunto } from './src/index.js'; try { console.log(JSON.stringify(productoPunto([1,0],[0,1]))) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `0`

### NUM-MAT-21

- **Tipo:** Inválido
- **Escenario:** Producto punto con dimensiones distintas
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { productoPunto } from './src/index.js'; try { console.log(JSON.stringify(productoPunto([1,2,3],[1,2]))) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `ErrorParametros: ChuspaNumeric.algebraVectores: los vectores deben tener la misma dimensión. Se recibió 3 y 2.`

### NUM-MAT-22

- **Tipo:** Válido
- **Escenario:** Producto cruz de vectores 3D
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { productoCruz } from './src/index.js'; try { console.log(JSON.stringify(productoCruz([1,2,3],[4,5,6]))) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `[-3,6,-3]`

### NUM-MAT-23

- **Tipo:** Borde
- **Escenario:** Producto cruz de vectores paralelos
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { productoCruz } from './src/index.js'; try { console.log(JSON.stringify(productoCruz([1,2,3],[2,4,6]))) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `[0,0,0]`

### NUM-MAT-24

- **Tipo:** Inválido
- **Escenario:** Producto cruz con vectores 2D
- **Datos de entrada:** ver el comando del paso 2.

**Pasos de ejecución:**
1. Abrir una terminal en la raíz del repo.
2. Ejecutar:
   ```
   node --input-type=module -e "import { productoCruz } from './src/index.js'; try { console.log(JSON.stringify(productoCruz([1,2],[3,4]))) } catch (e) { console.log(e.name + ': ' + e.message) }"
   ```
3. Comparar la salida con el resultado esperado.

**Resultado esperado:** `ErrorParametros: ChuspaNumeric.algebraVectores: productoCruz solo está definido para vectores de dimensión 3.`

## 4. Plantilla de registro de resultados

Copiar esta tabla en el informe de ejecución y agregar una fila por cada ID NUM-MAT-01 a NUM-MAT-24.

| ID | Resultado real | Estado (Pasa/Falla/Bloqueado) | Evidencia | Bug (#) |
|----|----------------|-------------------------------|-----------|---------|
|    |                |                               |           |         |

## Observaciones de la planificación

- `calcularNumeroCondicion` usa la norma de Frobenius y recibe la inversa ya calculada. Para Hilbert 3x3 se usa la inversa entera exacta `[[9,-36,30],[-36,192,-180],[30,-180,180]]`.
- `norma1Matriz` y `normaInfinitaMatriz` se exportan desde `src/index.js`, pero no desde `src/matricial/index.js`.
- Importar `sumaMatrices` desde `src/matricial/index.js` devuelve el resultado anidado (`r.resultado.resultado` es la matriz). Por eso esta suite usa `src/index.js`.
