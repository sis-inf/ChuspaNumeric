# Plan de pruebas de rendimiento: estabilidad y tiempos de cálculo

## 1. Objetivo y alcance

Evaluar el tiempo de respuesta y la estabilidad de ChuspaNumeric con entradas grandes: generación y conversión de matrices de 50×50 a 1000×1000, integración Monte Carlo con 100 000 y 1 000 000 de muestras, mejora real de tiempo con `memoizarFuncion` y ejecución en paralelo con Worker Threads sin bloquear el hilo principal.

**Funcionalidades y rutas incluidas:**
- `src/utils/generadores_matrices.js`: `matrizIdentidad`, `matrizHilbert`, `matrizDiagonalDominante`, `matrizSimetricaDefinidaPositiva`, `esDiagonalDominante` y `esSimetrica`.
- `src/utils/matriz_typed.js`: `crearMatrizTyped`, `desdeArreglo`, `aArreglo` y `obtener` (almacenamiento en `Float64Array`).
- `src/utils/memoizar.js`: `memoizarFuncion` y su método `estadisticas()`.
- `src/utils/ejecutar_paralelo.js`: `ejecutarParalelo` (Worker Threads de Node.js).
- `src/integracion/monte_carlo.js`: `integracionMonteCarlo` en 1D y en modo multidimensional, con `meta.tiempo_ms`.

**Fuera de alcance:** la precisión matemática de los demás métodos, el CLI (`src/cli/trazo-cli.js`), el Playground (`playground/index.html`) y el bundle de `dist/`, que se usan solo para verificar el entorno; además, las pruebas automatizadas con Jest, la carga concurrente de varios procesos y la seguridad.

## 2. Entorno y precondiciones

1. Registrar el sistema operativo y su versión, el modelo de CPU, el número de núcleos lógicos y la RAM.
2. Instalar **Node.js 18 o superior** y registrar la versión con `node --version` y `npm --version`.
3. Clonar o actualizar el repositorio en la rama `dev`, ubicarse en su raíz e instalar dependencias:

   ```bash
   git checkout dev
   git pull
   npm install
   ```

4. Registrar el SHA probado con `git rev-parse --short HEAD`.
5. Comprobar que el CLI arranca: `node src/cli/trazo-cli.js --help` o cualquier subcomando disponible. Si falla, anotarlo como observación del entorno; no bloquea estos casos.
6. Estado del bundle UMD: `dist/` está ignorado por Git. Ejecutar `npm run build` y confirmar que existe `dist/chuspanumeric.umd.js`. Si el build falla, registrarlo; los casos de este documento importan directamente desde `src/` y no dependen del bundle.
7. Para revisar el Playground basta un navegador moderno (Chrome, Edge o Firefox) que abra `playground/index.html` y muestre que el bundle se cargó. Solo verifica el entorno.
8. Ejecutar los comandos en **Git Bash**, o en una terminal de Linux o macOS, desde la raíz del repositorio. En CMD y PowerShell las comillas de `node -e '...'` no funcionan igual.
9. Cerrar otras aplicaciones pesadas y no cambiar de equipo entre casos. Los tiempos dependen del hardware: los umbrales son **máximos** para detectar degradaciones graves, no metas de velocidad.

**Condición de inicio:** si `npm install` falla o Node.js es menor a 18, marcar todos los casos como `Bloqueado` y adjuntar la salida del error.

## 3. Casos de prueba

### NUM-PERF-01: generar matrices diagonalmente dominantes de 50×50 y 100×100

- **Tipo:** Válido
- **Escenario:** generación de matrices de prueba de tamaño medio con semilla fija.
- **Datos de entrada concretos:** `matrizDiagonalDominante(50, 42)` y `matrizDiagonalDominante(100, 42)`.
- **Pasos de ejecución:**
  1. Ejecutar:

     ```bash
     node --input-type=module -e '
     import { matrizDiagonalDominante, esDiagonalDominante } from "./src/utils/generadores_matrices.js";
     for (const n of [50, 100]) {
       const t0 = performance.now();
       const A = matrizDiagonalDominante(n, 42);
       const ms = performance.now() - t0;
       console.log(`n=${n} filas=${A.length} columnas=${A[0].length} dominante=${esDiagonalDominante(A)} tiempo_ms=${ms.toFixed(2)}`);
     }'
     ```

  2. Copiar la salida en el registro.
- **Resultado esperado verificable:** dos líneas, `n=50 filas=50 columnas=50 dominante=true` y `n=100 filas=100 columnas=100 dominante=true`, cada una con `tiempo_ms` menor que **500**.

### NUM-PERF-02: matriz simétrica definida positiva de 100×100, reproducible con semilla

- **Tipo:** Válido
- **Escenario:** generación de una matriz para Cholesky (A = BᵀB + nI) y reproducibilidad con la misma semilla.
- **Datos de entrada concretos:** `matrizSimetricaDefinidaPositiva(100, 42)`, generada dos veces.
- **Pasos de ejecución:**
  1. Ejecutar:

     ```bash
     node --input-type=module -e '
     import { matrizSimetricaDefinidaPositiva, esSimetrica } from "./src/utils/generadores_matrices.js";
     const t0 = performance.now();
     const A = matrizSimetricaDefinidaPositiva(100, 42);
     const ms = performance.now() - t0;
     const B = matrizSimetricaDefinidaPositiva(100, 42);
     console.log(`simetrica=${esSimetrica(A)} reproducible=${JSON.stringify(A) === JSON.stringify(B)} tiempo_ms=${ms.toFixed(2)}`);'
     ```

- **Resultado esperado verificable:** `simetrica=true reproducible=true` y `tiempo_ms` menor que **1000**.

### NUM-PERF-03: ida y vuelta con matriz tipada (`Float64Array`) de 100×100

- **Tipo:** Válido
- **Escenario:** convertir una matriz densa a almacenamiento tipado y de vuelta sin perder valores.
- **Datos de entrada concretos:** `A = matrizDiagonalDominante(100, 7)`; `desdeArreglo(A)` y luego `aArreglo(T)`; se comprueba el elemento `(57, 13)`.
- **Pasos de ejecución:**
  1. Ejecutar:

     ```bash
     node --input-type=module -e '
     import { matrizDiagonalDominante } from "./src/utils/generadores_matrices.js";
     import { desdeArreglo, aArreglo, obtener } from "./src/utils/matriz_typed.js";
     const A = matrizDiagonalDominante(100, 7);
     const t0 = performance.now();
     const T = desdeArreglo(A);
     const B = aArreglo(T);
     const ms = performance.now() - t0;
     console.log(`tipo=${T.datos.constructor.name} longitud=${T.datos.length} identica=${JSON.stringify(A) === JSON.stringify(B)} A[57][13]=${obtener(T, 57, 13) === A[57][13]} tiempo_ms=${ms.toFixed(2)}`);'
     ```

- **Resultado esperado verificable:** `tipo=Float64Array longitud=10000 identica=true A[57][13]=true` y `tiempo_ms` menor que **500**.

### NUM-PERF-04: matriz de Hilbert de 100×100 (mal condicionada)

- **Tipo:** Borde
- **Escenario:** matriz de valores muy pequeños y mal condicionada. Todos los valores deben ser finitos y exactos según la fórmula `1 / (i + j + 1)`.
- **Datos de entrada concretos:** `matrizHilbert(100)`.
- **Pasos de ejecución:**
  1. Ejecutar:

     ```bash
     node --input-type=module -e '
     import { matrizHilbert } from "./src/utils/generadores_matrices.js";
     const t0 = performance.now();
     const H = matrizHilbert(100);
     const ms = performance.now() - t0;
     console.log(`H00=${H[0][0]} H99_99=${H[99][99]} esperado=${1 / 199} finitos=${H.flat().every(Number.isFinite)} tiempo_ms=${ms.toFixed(2)}`);'
     ```

- **Resultado esperado verificable:** `H00=1`, `H99_99` igual a `esperado` (`0.005025125628140704`), `finitos=true` y `tiempo_ms` menor que **500**.

### NUM-PERF-05: Monte Carlo 1D con 100 000 muestras

- **Tipo:** Válido
- **Escenario:** integración de ∫₀¹ x² dx = 1/3 con 100 000 muestras y tiempo registrado por la propia biblioteca.
- **Datos de entrada concretos:** `integracionMonteCarlo(x => x * x, 0, 1, 100000)`.
- **Pasos de ejecución:**
  1. Ejecutar:

     ```bash
     node --input-type=module -e '
     import { integracionMonteCarlo } from "./src/integracion/monte_carlo.js";
     const r = integracionMonteCarlo(x => x * x, 0, 1, 100000);
     console.log(`resultado=${r.resultado} error_abs=${Math.abs(r.resultado - 1 / 3).toExponential(2)} errorEstandar=${r.errorEstandar} tiempo_ms=${r.meta.tiempo_ms}`);'
     ```

  2. Repetir 3 veces y anotar los tres tiempos (el resultado varía porque no se fija semilla).
- **Resultado esperado verificable:** en las tres ejecuciones, `error_abs` menor que **0.01**, `errorEstandar` menor que **0.005** y `meta.tiempo_ms` presente y menor que **2000**.

### NUM-PERF-06: Monte Carlo 3D con 100 000 muestras y semilla fija

- **Tipo:** Válido
- **Escenario:** integración multidimensional ∫₀¹∫₀¹∫₀¹ (x + y + z) = 1.5, reproducible con semilla.
- **Datos de entrada concretos:** objeto `{ f: ([x, y, z]) => x + y + z, limitesInferiores: [0, 0, 0], limitesSuperiores: [1, 1, 1], nMuestras: 100000, semilla: 42 }`, ejecutado dos veces.
- **Pasos de ejecución:**
  1. Ejecutar:

     ```bash
     node --input-type=module -e '
     import { integracionMonteCarlo } from "./src/integracion/monte_carlo.js";
     const cfg = () => ({ f: ([x, y, z]) => x + y + z, limitesInferiores: [0, 0, 0], limitesSuperiores: [1, 1, 1], nMuestras: 100000, semilla: 42 });
     const r1 = integracionMonteCarlo(cfg());
     const r2 = integracionMonteCarlo(cfg());
     console.log(`resultado=${r1.resultado} error_abs=${Math.abs(r1.resultado - 1.5).toExponential(2)} reproducible=${r1.resultado === r2.resultado} tiempo_ms=${r1.meta.tiempo_ms}`);'
     ```

- **Resultado esperado verificable:** `error_abs` menor que **0.02**, `reproducible=true` y `tiempo_ms` menor que **2000**.

### NUM-PERF-07: mejora de tiempo con `memoizarFuncion`

- **Tipo:** Válido
- **Escenario:** una función costosa evaluada 50 veces en el mismo punto, con y sin memoización.
- **Datos de entrada concretos:** función que suma `Math.sin(x + i)` para `i` de 0 a 199 999, evaluada 50 veces con `x = 1.5`.
- **Pasos de ejecución:**
  1. Ejecutar:

     ```bash
     node --input-type=module -e '
     import { memoizarFuncion } from "./src/utils/memoizar.js";
     let llamadas = 0;
     const costosa = x => { llamadas++; let s = 0; for (let i = 0; i < 200000; i++) s += Math.sin(x + i); return s; };
     let t0 = performance.now();
     for (let k = 0; k < 50; k++) costosa(1.5);
     const sinMemo = performance.now() - t0;
     llamadas = 0;
     const fMemo = memoizarFuncion(costosa);
     t0 = performance.now();
     for (let k = 0; k < 50; k++) fMemo(1.5);
     const conMemo = performance.now() - t0;
     console.log(`sin_memo_ms=${sinMemo.toFixed(1)} con_memo_ms=${conMemo.toFixed(1)} llamadas_reales=${llamadas} estadisticas=${JSON.stringify(fMemo.estadisticas())}`);'
     ```

- **Resultado esperado verificable:** `llamadas_reales=1`, `estadisticas={"entradas":1,"evaluacionesReales":1}` y `con_memo_ms` menor que la **décima parte** de `sin_memo_ms`.

### NUM-PERF-08: ejecución paralela sin bloquear el hilo principal

- **Tipo:** Válido
- **Escenario:** 4 tareas de cálculo intensivo con `maxWorkers: 2`, mientras un temporizador del hilo principal sigue contando.
- **Datos de entrada concretos:** tareas `[1, 2, 3, 4]`; cada una recorre 50 000 000 de iteraciones y devuelve su número.
- **Pasos de ejecución:**
  1. `ejecutarParalelo` lanza workers con los mismos argumentos de Node, así que **no funciona con `node -e`**. Crear en la raíz del repositorio un archivo temporal `tmp-perf-08.mjs` (no se commitea) con este contenido:

     ```js
     import { ejecutarParalelo } from "./src/utils/ejecutar_paralelo.js";

     let ticks = 0;
     const reloj = setInterval(() => ticks++, 10);
     const t0 = performance.now();
     const res = await ejecutarParalelo(
       [1, 2, 3, 4],
       (n) => { let s = 0; for (let i = 0; i < 5e7; i++) s += i % n; return n; },
       { maxWorkers: 2 }
     );
     clearInterval(reloj);
     console.log(`resultados=${JSON.stringify(res)} ticks_hilo_principal=${ticks} tiempo_ms=${(performance.now() - t0).toFixed(0)}`);
     ```

  2. Ejecutar `node tmp-perf-08.mjs` y, al terminar, borrar el archivo.
- **Resultado esperado verificable:** `resultados=[1,2,3,4]`, en el mismo orden que las tareas, y `ticks_hilo_principal` mayor que **0**. El temporizador siguió funcionando, así que el hilo principal no quedó bloqueado. `tiempo_ms` menor que **30000**.

### NUM-PERF-09: errores en ejecución paralela

- **Tipo:** Inválido
- **Escenario:** una tarea que lanza un error, un `maxWorkers` inválido y una lista vacía.
- **Datos de entrada concretos:** tarea que lanza `RangeError("fallo controlado")`; `maxWorkers: 0`; `tareas = []`.
- **Pasos de ejecución:**
  1. Crear en la raíz el archivo temporal `tmp-perf-09.mjs`:

     ```js
     import { ejecutarParalelo } from "./src/utils/ejecutar_paralelo.js";

     try {
       await ejecutarParalelo([1], () => { throw new RangeError("fallo controlado"); });
       console.log("tarea_fallida -> NO lanzo");
     } catch (e) {
       console.log(`tarea_fallida -> ${e.name}: ${e.message}`);
     }
     try {
       await ejecutarParalelo([1, 2], (x) => x, { maxWorkers: 0 });
       console.log("maxWorkers=0 -> NO lanzo");
     } catch (e) {
       console.log(`maxWorkers=0 -> ${e.name}`);
     }
     console.log(`lista_vacia -> ${JSON.stringify(await ejecutarParalelo([], (x) => x))}`);
     ```

  2. Ejecutar `node tmp-perf-09.mjs` y borrar el archivo.
- **Resultado esperado verificable:** tres líneas exactas: `tarea_fallida -> RangeError: fallo controlado`, `maxWorkers=0 -> Error` y `lista_vacia -> []`. El proceso termina sin errores no controlados.

### NUM-PERF-10: dimensiones y muestras inválidas

- **Tipo:** Inválido
- **Escenario:** las entradas inválidas deben rechazarse rápido con el error del contrato, sin colgar el proceso.
- **Datos de entrada concretos:** `matrizDiagonalDominante(0)`, `crearMatrizTyped(0, 3)`, `desdeArreglo([[1, 2], [3]])` e `integracionMonteCarlo(x => x, 0, 1, 1)`.
- **Pasos de ejecución:**
  1. Ejecutar:

     ```bash
     node --input-type=module -e '
     import { matrizDiagonalDominante } from "./src/utils/generadores_matrices.js";
     import { crearMatrizTyped, desdeArreglo } from "./src/utils/matriz_typed.js";
     import { integracionMonteCarlo } from "./src/integracion/monte_carlo.js";
     const casos = [
       ["matrizDiagonalDominante(0)", () => matrizDiagonalDominante(0)],
       ["crearMatrizTyped(0, 3)", () => crearMatrizTyped(0, 3)],
       ["desdeArreglo([[1, 2], [3]])", () => desdeArreglo([[1, 2], [3]])],
       ["integracionMonteCarlo(x => x, 0, 1, 1)", () => integracionMonteCarlo(x => x, 0, 1, 1)],
     ];
     for (const [nombre, fn] of casos) { try { fn(); console.log(`${nombre} -> NO lanzo`); } catch (e) { console.log(`${nombre} -> ${e.name}`); } }'
     ```

- **Resultado esperado verificable:** `matrizDiagonalDominante(0) -> ErrorDominio`, `crearMatrizTyped(0, 3) -> ErrorParametros`, `desdeArreglo([[1, 2], [3]]) -> ErrorParametros` e `integracionMonteCarlo(x => x, 0, 1, 1) -> ErrorParametros`. Ninguna línea con `NO lanzo`.

### NUM-PERF-11: estabilidad con entradas grandes, sin desbordamiento de pila

- **Tipo:** Borde
- **Escenario:** volúmenes grandes que, con implementaciones recursivas, podrían agotar la pila (`RangeError: Maximum call stack size exceeded`) o la memoria.
- **Datos de entrada concretos:** `desdeArreglo(matrizIdentidad(1000))`, es decir 1 000 000 de elementos, e `integracionMonteCarlo(x => Math.exp(-x * x), 0, 1, 1000000)`, cuyo valor de referencia es ≈ 0.7468.
- **Pasos de ejecución:**
  1. Ejecutar:

     ```bash
     node --input-type=module -e '
     import { matrizIdentidad } from "./src/utils/generadores_matrices.js";
     import { desdeArreglo } from "./src/utils/matriz_typed.js";
     import { integracionMonteCarlo } from "./src/integracion/monte_carlo.js";
     let t0 = performance.now();
     const T = desdeArreglo(matrizIdentidad(1000));
     console.log(`identidad_1000x1000 longitud=${T.datos.length} tiempo_ms=${(performance.now() - t0).toFixed(0)}`);
     const r = integracionMonteCarlo(x => Math.exp(-x * x), 0, 1, 1000000);
     console.log(`montecarlo_1e6 resultado=${r.resultado.toFixed(4)} esperado~0.7468 tiempo_ms=${r.meta.tiempo_ms}`);'
     ```

- **Resultado esperado verificable:** `longitud=1000000` con `tiempo_ms` menor que **5000**; `resultado` entre **0.7448** y **0.7488**, con `tiempo_ms` menor que **10000**. Ninguna salida contiene `Maximum call stack size exceeded` ni `heap out of memory`.

## 4. Plantilla de registro de resultados

Copiar esta tabla al informe de ejecución y llenarla. `Estado` admite solo `Pasa`, `Falla` o `Bloqueado`. En `Evidencia`, pegar la salida de consola o el enlace a la captura. Si un caso falla, abrir un issue de tipo `bug` y anotar su número en `Bug (#)`.

| ID | Resultado real | Estado (Pasa/Falla/Bloqueado) | Evidencia | Bug (#) |
|----|----------------|-------------------------------|-----------|---------|
| NUM-PERF-01 | | | | |
| NUM-PERF-02 | | | | |
| NUM-PERF-03 | | | | |
| NUM-PERF-04 | | | | |
| NUM-PERF-05 | | | | |
| NUM-PERF-06 | | | | |
| NUM-PERF-07 | | | | |
| NUM-PERF-08 | | | | |
| NUM-PERF-09 | | | | |
| NUM-PERF-10 | | | | |
| NUM-PERF-11 | | | | |
