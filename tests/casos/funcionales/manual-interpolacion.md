# Plan de pruebas manuales: interpolación y splines

- **Issue:** #1860 (sis-inf/ChuspaNumeric)
- **Base de la planificación:** `dev` (9e473be)
- **Módulos revisados:** `src/interpolacion/*.js`

## 1. Objetivo y alcance

**Objetivo.** Verificar manualmente, contra la implementación vigente en `dev`, el comportamiento de los métodos de interpolación: evaluación exacta en los nodos, interpolación en puntos intermedios de un polinomio conocido, extrapolación fuera del rango, nodos duplicados, menos de dos puntos y arreglos de distinta longitud.

**Cubierto por esta suite**

| Método | Función | Archivo | Firma |
|--------|---------|---------|-------|
| Lineal | `linearInterpolation` | `src/interpolacion/linear.js` | `(x0, y0, x1, y1, x)` |
| Lagrange | `lagrange` | `src/interpolacion/lagrange.js` | `({ puntos, x })` |
| Lagrange baricéntrica | `lagrangeBaricentrica` | `src/interpolacion/lagrange_barycentrica.js` | `({ nodos, valores, x })` |
| Newton (diferencias divididas) | `newtonDD` | `src/interpolacion/newton-dd.js` | `({ puntos, x })` |
| Evaluación de polinomios (Horner) | `polyEval` | `src/interpolacion/polyEval.js` | `(coefficients, x)` |
| Splines cúbicos naturales | `splines` | `src/interpolacion/splines.js` | `({ puntos, x })` |
| Spline cúbico natural | `splineCubicoNatural` | `src/interpolacion/spline_cubico.js` | `(xs, ys, x)` |

**Polinomios de referencia usados en los casos**

- f(x) = x² con nodos (0,0), (1,1), (2,4).
- f(x) = x³ con nodos (0,0), (1,1), (2,8), (3,27).

**Fuera de esta suite**

- La CLI: `node src/cli/trazo-cli.js` solo ejecuta `biseccion` y `newtonRaphson`, así que no expone interpolación.
- El playground (`playground/index.html`): depende del bundle UMD, que no existe en `dev` (ver sección 2).
- Validaciones de tipo genéricas (por ejemplo, `x` no numérico o `NaN`) y pruebas de rendimiento.

## 2. Entorno y precondiciones

- Node.js 18 o superior (la planificación se verificó con Node v26.14.0).
- `npm install` ejecutado en la raíz del repo (en Windows PowerShell: `npm.cmd install`).
- Todos los comandos se ejecutan **desde la raíz del repo** y funcionan en PowerShell y en bash.
- Cada caso usa `node --input-type=module -e "..."`: importa la función directamente del archivo (no existe `src/interpolacion/index.js`) y escribe en consola el valor que se compara. Si hay un error, escribe `NombreDelError: mensaje`.
- CLI: `node src/cli/trazo-cli.js` (solo `biseccion` y `newtonRaphson`; no se usa en esta suite).
- Navegador moderno para `playground/index.html`. **Estado del bundle UMD:** en `dev` no existe `dist/`, y el playground carga `../dist/chuspanumeric.umd.js`. Sin ese bundle el playground no puede ejecutarse, por eso queda fuera del alcance. Si el ejecutor construye el bundle, debe indicarlo en el informe.
- Los decimales se comparan tal como los imprime Node (por ejemplo `15.625000000000002`). Se ignora `meta.tiempo_ms`, porque cambia en cada ejecución.

## 3. Casos de prueba

### Interpolación lineal

#### NUM-ITP-01 — Lineal: valor exacto en un nodo
- **Tipo:** Válido
- **Escenario:** Evaluar en un extremo del segmento.
- **Datos de entrada:** (x0, y0) = (1, 2), (x1, y1) = (3, 6), x = 1
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/linear.js').then(m => console.log(JSON.stringify(m.linearInterpolation(1,2,3,6,1).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `2`

#### NUM-ITP-02 — Lineal: punto intermedio
- **Tipo:** Válido
- **Escenario:** Evaluar en el punto medio del segmento.
- **Datos de entrada:** (1, 2), (3, 6), x = 2
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/linear.js').then(m => console.log(JSON.stringify(m.linearInterpolation(1,2,3,6,2).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `4`

#### NUM-ITP-03 — Lineal: extrapolación
- **Tipo:** Borde
- **Escenario:** Evaluar fuera del segmento [1, 3]. La implementación extrapola la recta sin lanzar error ni aviso.
- **Datos de entrada:** (1, 2), (3, 6), x = 5
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/linear.js').then(m => console.log(JSON.stringify(m.linearInterpolation(1,2,3,6,5).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `10`

#### NUM-ITP-04 — Lineal: nodos con la misma abscisa
- **Tipo:** Inválido
- **Escenario:** x0 y x1 iguales (división por cero).
- **Datos de entrada:** (1, 2), (1, 6), x = 1
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/linear.js').then(m => console.log(JSON.stringify(m.linearInterpolation(1,2,1,6,1).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `ErrorParametros: x0 y x1 no pueden ser iguales`

### Lagrange

#### NUM-ITP-05 — Lagrange: valor exacto en un nodo
- **Tipo:** Válido
- **Escenario:** El polinomio interpolante debe reproducir el dato en el nodo.
- **Datos de entrada:** puntos `[[0,0],[1,1],[2,4]]`, x = 1
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/lagrange.js').then(m => console.log(JSON.stringify(m.lagrange({puntos:[[0,0],[1,1],[2,4]],x:1}).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `1`

#### NUM-ITP-06 — Lagrange: punto intermedio de un polinomio conocido
- **Tipo:** Válido
- **Escenario:** Con 3 nodos de f(x) = x², el polinomio interpolante es exactamente x², así que f(1.5) = 2.25.
- **Datos de entrada:** puntos `[[0,0],[1,1],[2,4]]`, x = 1.5
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/lagrange.js').then(m => console.log(JSON.stringify(m.lagrange({puntos:[[0,0],[1,1],[2,4]],x:1.5}).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `2.25`

#### NUM-ITP-07 — Lagrange: extrapolación
- **Tipo:** Borde
- **Escenario:** Evaluar fuera de [0, 2]. El polinomio de grado 2 sigue siendo x², así que f(3) = 9. No hay error ni aviso.
- **Datos de entrada:** puntos `[[0,0],[1,1],[2,4]]`, x = 3
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/lagrange.js').then(m => console.log(JSON.stringify(m.lagrange({puntos:[[0,0],[1,1],[2,4]],x:3}).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `9`

#### NUM-ITP-08 — Lagrange: nodos x duplicados
- **Tipo:** Inválido
- **Escenario:** Dos puntos con la misma abscisa.
- **Datos de entrada:** puntos `[[0,0],[1,1],[1,2]]`, x = 0.5
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/lagrange.js').then(m => console.log(JSON.stringify(m.lagrange({puntos:[[0,0],[1,1],[1,2]],x:0.5}).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `ErrorParametros: ChuspaNumeric.lagrange: puntos[1] y puntos[2] tienen el mismo valor de xi (1).`

#### NUM-ITP-09 — Lagrange: menos de 2 puntos
- **Tipo:** Inválido
- **Escenario:** Se entrega un único punto.
- **Datos de entrada:** puntos `[[0,0]]`, x = 0
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/lagrange.js').then(m => console.log(JSON.stringify(m.lagrange({puntos:[[0,0]],x:0}).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `ErrorParametros: ChuspaNumeric.lagrange: 'puntos' debe ser un array con al menos dos pares [xi, yi].`

### Lagrange baricéntrica

#### NUM-ITP-10 — Baricéntrica: valor exacto en un nodo
- **Tipo:** Válido
- **Escenario:** Evaluar exactamente en un nodo.
- **Datos de entrada:** nodos `[0,1,2]`, valores `[0,1,4]`, x = 1
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/lagrange_barycentrica.js').then(m => console.log(JSON.stringify(m.lagrangeBaricentrica({nodos:[0,1,2],valores:[0,1,4],x:1}).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `1`

#### NUM-ITP-11 — Baricéntrica: punto intermedio de f(x) = x³
- **Tipo:** Válido
- **Escenario:** Con 4 nodos de f(x) = x³, el valor exacto en 2.5 es 15.625. La forma baricéntrica introduce un pequeño error de redondeo, por eso se esperan decimales extra.
- **Datos de entrada:** nodos `[0,1,2,3]`, valores `[0,1,8,27]`, x = 2.5
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/lagrange_barycentrica.js').then(m => console.log(JSON.stringify(m.lagrangeBaricentrica({nodos:[0,1,2,3],valores:[0,1,8,27],x:2.5}).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `15.625000000000002` (equivale a 15.625 con error de redondeo de punto flotante).

#### NUM-ITP-12 — Baricéntrica: nodos y valores de distinta longitud
- **Tipo:** Inválido
- **Escenario:** 3 nodos y 2 valores.
- **Datos de entrada:** nodos `[0,1,2]`, valores `[0,1]`, x = 0.5
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/lagrange_barycentrica.js').then(m => console.log(JSON.stringify(m.lagrangeBaricentrica({nodos:[0,1,2],valores:[0,1],x:0.5}).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `ErrorParametros: ChuspaNumeric.lagrangeBaricentrica: 'valores' debe ser un array de la misma longitud que 'nodos' (esperado: arreglo de longitud 3, recibido: arreglo (longitud 2)).`

### Newton (diferencias divididas)

#### NUM-ITP-13 — Newton: valor exacto en un nodo
- **Tipo:** Válido
- **Escenario:** Evaluar exactamente en un nodo.
- **Datos de entrada:** puntos `[[0,0],[1,1],[2,4]]`, x = 1
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/newton-dd.js').then(m => console.log(JSON.stringify(m.newtonDD({puntos:[[0,0],[1,1],[2,4]],x:1}).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `1`

#### NUM-ITP-14 — Newton: punto intermedio de f(x) = x³
- **Tipo:** Válido
- **Escenario:** Con 4 nodos de f(x) = x³, el polinomio interpolante es exactamente x³, así que f(2.5) = 15.625.
- **Datos de entrada:** puntos `[[0,0],[1,1],[2,8],[3,27]]`, x = 2.5
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/newton-dd.js').then(m => console.log(JSON.stringify(m.newtonDD({puntos:[[0,0],[1,1],[2,8],[3,27]],x:2.5}).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `15.625`

#### NUM-ITP-15 — Newton: extrapolación con aviso
- **Tipo:** Borde
- **Escenario:** Evaluar fuera de [0, 2]. Newton calcula el valor y agrega un aviso (`warnings`).
- **Datos de entrada:** puntos `[[0,0],[1,1],[2,4]]`, x = 3
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/newton-dd.js').then(m => { const o = m.newtonDD({puntos:[[0,0],[1,1],[2,4]],x:3}); console.log(JSON.stringify({resultado:o.resultado,warnings:o.warnings})); }).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `{"resultado":9,"warnings":["x=3 está fuera del rango de los nodos [0, 2]: se extrapola con el polinomio interpolante y el resultado puede ser poco fiable."]}`

#### NUM-ITP-16 — Newton: nodos x duplicados
- **Tipo:** Inválido
- **Escenario:** Dos puntos con la misma abscisa.
- **Datos de entrada:** puntos `[[0,0],[1,1],[1,2]]`, x = 0.5
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/newton-dd.js').then(m => console.log(JSON.stringify(m.newtonDD({puntos:[[0,0],[1,1],[1,2]],x:0.5}).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `ErrorParametros: ChuspaNumeric.newtonDD: existen dos o más puntos con el mismo valor de x. Los x deben ser únicos.`

### Evaluación de polinomios

#### NUM-ITP-17 — polyEval: orden de los coeficientes
- **Tipo:** Válido
- **Escenario:** Los coeficientes se dan de mayor a menor grado (Horner): `[1,2,3]` representa x² + 2x + 3. En x = 2 vale 4 + 4 + 3 = 11.
- **Datos de entrada:** coefficients `[1,2,3]`, x = 2
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/polyEval.js').then(m => console.log(JSON.stringify(m.polyEval([1,2,3],2).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `11`

#### NUM-ITP-18 — polyEval: arreglo de coeficientes vacío
- **Tipo:** Inválido
- **Escenario:** No se entregan coeficientes.
- **Datos de entrada:** coefficients `[]`, x = 1
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/polyEval.js').then(m => console.log(JSON.stringify(m.polyEval([],1).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `ErrorParametros: El array de coeficientes no puede estar vacío`

### Splines (`splines`)

#### NUM-ITP-19 — Splines: valor exacto en un nodo
- **Tipo:** Válido
- **Escenario:** El spline pasa por los puntos dados.
- **Datos de entrada:** puntos `[[0,0],[1,1],[2,4]]`, x = 1
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/splines.js').then(m => console.log(JSON.stringify(m.splines({puntos:[[0,0],[1,1],[2,4]],x:1}).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `1`

#### NUM-ITP-20 — Splines: punto intermedio (no reproduce el polinomio exacto)
- **Tipo:** Válido
- **Escenario:** Los datos provienen de f(x) = x², pero el spline natural no reproduce exactamente el polinomio. Se espera 2.3125 y no 2.25; esto es correcto y no debe registrarse como falla.
- **Datos de entrada:** puntos `[[0,0],[1,1],[2,4]]`, x = 1.5
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/splines.js').then(m => console.log(JSON.stringify(m.splines({puntos:[[0,0],[1,1],[2,4]],x:1.5}).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `2.3125`

#### NUM-ITP-21 — Splines: x fuera del rango (extrapolación)
- **Tipo:** Borde
- **Escenario:** A diferencia de los demás métodos, `splines` rechaza evaluar fuera de [0, 2].
- **Datos de entrada:** puntos `[[0,0],[1,1],[2,4]]`, x = 3
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/splines.js').then(m => console.log(JSON.stringify(m.splines({puntos:[[0,0],[1,1],[2,4]],x:3}).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `ErrorParametros: El valor x (3) a evaluar está fuera del rango de los puntos [0, 2].`

#### NUM-ITP-22 — Splines: menos de 3 puntos
- **Tipo:** Inválido
- **Escenario:** Solo 2 puntos (el método exige al menos 3).
- **Datos de entrada:** puntos `[[0,0],[1,1]]`, x = 0.5
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/splines.js').then(m => console.log(JSON.stringify(m.splines({puntos:[[0,0],[1,1]],x:0.5}).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `ErrorParametros: El parámetro 'puntos' debe ser un array con al menos tres pares [xi, yi].`

### Spline cúbico natural (`splineCubicoNatural`)

#### NUM-ITP-23 — Spline cúbico: valor exacto en un nodo
- **Tipo:** Válido
- **Escenario:** El spline pasa por los puntos dados.
- **Datos de entrada:** xs `[0,1,2,3]`, ys `[0,1,8,27]`, x = 1
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/spline_cubico.js').then(m => console.log(JSON.stringify(m.splineCubicoNatural([0,1,2,3],[0,1,8,27],1).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `1`

#### NUM-ITP-24 — Spline cúbico: punto intermedio (no reproduce el polinomio exacto)
- **Tipo:** Válido
- **Escenario:** Los datos provienen de f(x) = x³ (valor exacto en 2.5: 15.625), pero el spline natural impone segunda derivada cero en los extremos y da 16.45. Es el comportamiento esperado y no debe registrarse como falla.
- **Datos de entrada:** xs `[0,1,2,3]`, ys `[0,1,8,27]`, x = 2.5
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/spline_cubico.js').then(m => console.log(JSON.stringify(m.splineCubicoNatural([0,1,2,3],[0,1,8,27],2.5).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `16.45`

#### NUM-ITP-25 — Spline cúbico: extrapolación con aviso
- **Tipo:** Borde
- **Escenario:** A diferencia de `splines`, `splineCubicoNatural` extrapola con el polinomio del tramo más cercano y agrega un aviso.
- **Datos de entrada:** xs `[0,1,2,3]`, ys `[0,1,8,27]`, x = 4
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/spline_cubico.js').then(m => { const o = m.splineCubicoNatural([0,1,2,3],[0,1,8,27],4); console.log(JSON.stringify({resultado:o.resultado,warnings:o.warnings})); }).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `{"resultado":46,"warnings":["x=4 está fuera del rango de los nodos [0, 3]: se extrapola con el polinomio del tramo más cercano y el resultado puede ser poco fiable."]}`

#### NUM-ITP-26 — Spline cúbico: xs e ys de distinta longitud
- **Tipo:** Inválido
- **Escenario:** 3 nodos y 2 valores.
- **Datos de entrada:** xs `[0,1,2]`, ys `[0,1]`, x = 0.5
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import('./src/interpolacion/spline_cubico.js').then(m => console.log(JSON.stringify(m.splineCubicoNatural([0,1,2],[0,1],0.5).resultado))).catch(e => console.log(e.constructor.name + ': ' + e.message))"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:** `ErrorParametros: ChuspaNumeric.splineCubicoNatural: 'xs' y 'ys' deben tener la misma longitud. Se recibió: xs=3, ys=2.`

### Observaciones sobre la implementación

- No existe `src/interpolacion/index.js`: cada función se importa de su propio archivo. El archivo de la baricéntrica se llama `lagrange_barycentrica.js` (con "y"), pero la función exportada es `lagrangeBaricentrica`.
- `polyEval` espera los coeficientes de mayor a menor grado.
- Comportamiento fuera del rango de los nodos: `linearInterpolation`, `lagrange` y `lagrangeBaricentrica` extrapolan sin aviso; `newtonDD` y `splineCubicoNatural` extrapolan y agregan `warnings`; `splines` lanza `ErrorParametros`.
- `splines` y `splineCubicoNatural` son ambos splines cúbicos naturales. Con los mismos datos de x² o x³ no reproducen el polinomio exacto en puntos intermedios, porque el spline natural no es un polinomio global.
- Los mensajes de error no siguen un formato uniforme: algunos llevan el prefijo `ChuspaNumeric.<función>:` y otros son texto plano (por ejemplo `x0 y x1 no pueden ser iguales`).

## 4. Plantilla de registro de resultados

Copiar esta tabla en el informe de ejecución y completar una fila por cada ID `NUM-ITP-XX`.

| ID | Resultado real | Estado (Pasa/Falla/Bloqueado) | Evidencia | Bug (#) |
|----|----------------|-------------------------------|-----------|---------|
|    |                |                               |           |         |
