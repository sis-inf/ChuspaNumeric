# Plan de pruebas manuales: diferencias finitas, análisis y polinomios

- **Issue:** #1862 (sis-inf/ChuspaNumeric)
- **Base de la planificación:** `dev` (d4af998)
- **Módulos revisados:** `src/diferencias/*.js`, `src/analisis/*.js`, `src/polinomios/horner.js`

## 1. Objetivo y alcance

**Objetivo.** Verificar manualmente, contra la implementación vigente en `dev`, las derivadas numéricas frente a la derivada exacta, la mejora de precisión de Richardson, los ajustes por mínimos cuadrados (lineal, polinomial y no lineal), la tabla de diferencias finitas y la evaluación de polinomios con Horner. Incluye los casos límite: paso `h` igual a cero o negativo, arreglos vacíos y datos insuficientes.

**Cubierto por esta suite**

| Función | Archivo | Firma |
|---------|---------|-------|
| `diferenciaCentrada`, `diferenciaCentradaSegundaDerivada` | `src/diferencias/diferencia_centrada.js` | `(f, x, h = 1e-5)` |
| `diferenciasAdelanteGrado1`, `derivadaAdelanteOrden2` | `src/diferencias/diferencia_hacia_adelante.js` | `(f, x, h)` |
| `diferenciasAtrasGrado1`, `derivadaAtrasOrden2` | `src/diferencias/diferencia_hacia_atras.js` | `(f, x, h)` |
| `derivadaRichardson` | `src/diferencias/richardson.js` | `({ f, x, h = 0.1, tolerancia = 1e-8, maxIter = 10 })` |
| `generarTablaDiferencias`, `formatearTabla` | `src/analisis/tabla_diferencias.js` | `(y, tipo = 'adelante')`, `(tabla)` |
| `regresionLineal`, `regresionPolinomial` | `src/analisis/ajuste_minimos_cuadrados.js` | `(xs, ys)`, `(xs, ys, grado)` |
| `regresionNoLineal`, `ajusteExponencial`, `ajustePotencial` | `src/analisis/regresion_no_lineal.js` | `({ puntos, modelo, jacobianoModelo, parametrosIniciales, tolerancia, maxIter })`, `(x, y)` |
| `evaluarHorner` | `src/polinomios/horner.js` | `(coeficientes, x)` |

**Funciones de referencia usadas en los casos**

- f(x) = sin(x) en x = 1. Derivada exacta: cos(1) = 0.5403023058681398. Segunda derivada exacta: −sin(1) = −0.8414709848078965.
- Rectas y polinomios con coeficientes conocidos (y = 2x, y = 2x² + 1) y el modelo y = 2·e^(0.5x).

**Fuera de esta suite**

- La CLI: `node src/cli/trazo-cli.js` solo ejecuta `biseccion` y `newtonRaphson`, así que no expone ninguno de estos métodos.
- El playground (`playground/index.html`) solo ofrece Horner entre estos módulos (casos NUM-ANA-24 y NUM-ANA-25). Las derivadas y los ajustes no están en el playground.
- Rendimiento, funciones con singularidades y validaciones genéricas de tipo no listadas en los casos.

## 2. Entorno y precondiciones

- Node.js 18 o superior (la planificación se verificó con Node v22.23.5).
- `npm install` ejecutado en la raíz del repo (en Windows PowerShell: `npm.cmd install`). Los casos 01 a 23 no usan dependencias externas, pero el caso 24 necesita el bundle, que se construye con las dependencias instaladas.
- Todos los comandos se ejecutan **desde la raíz del repo** y funcionan en PowerShell y en bash.
- Cada caso usa `node --input-type=module -e "..."`: importa las funciones directamente de sus archivos y escribe en consola los valores que se comparan. Cuando un caso espera un error, la salida es `etiqueta NombreDelError: mensaje`.
- CLI: `node src/cli/trazo-cli.js` (solo `biseccion` y `newtonRaphson`; no se usa en esta suite).
- Navegador moderno para `playground/index.html`. **Estado del bundle UMD:** en `dev` no existe `dist/` y el playground carga `../dist/chuspanumeric.umd.js`. Sin el bundle, la página muestra `No se detectó el bundle UMD. Verifica que exista dist/chuspanumeric.umd.js.`. Para los casos 24 y 25 construir el bundle antes con `npm run build` (en Windows PowerShell: `npm.cmd run build`); debe crear `dist/chuspanumeric.umd.js`. Registrar en el informe que el bundle se construyó localmente.
- Los decimales se comparan como los imprime Node (por ejemplo `0.5403022158176896`). Cuando el resultado esperado indica una tolerancia, los últimos dígitos pueden variar entre equipos. Se ignora `meta.tiempo_ms`, que cambia en cada ejecución.
- Los valores esperados de esta suite se obtuvieron ejecutando exactamente estos comandos sobre `dev` (d4af998) con Node v22.23.5.

## 3. Casos de prueba

### Diferencias finitas

#### NUM-ANA-01 — Centrada: sin(x) frente a cos(x)
- **Tipo:** Válido
- **Escenario:** Comparar la primera derivada centrada de sin(x) con la derivada exacta cos(x).
- **Datos de entrada:** f(x) = sin(x), x = 1, h = 0.001. Exacta: cos(1) = 0.5403023058681398
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { diferenciaCentrada, diferenciaCentradaSegundaDerivada } from './src/diferencias/diferencia_centrada.js'; const E=Math.cos(1); const r=diferenciaCentrada(Math.sin,1,0.001).resultado; console.log(JSON.stringify([r,Math.abs(r-E)]));"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  [0.5403022158176896,9.005045020771263e-8]
  ```
  Criterio: la salida coincide con la de arriba y el error absoluto es menor que 1e-6 (el valor está a menos de 1e-6 de cos(1) = 0.5403023058681398).

#### NUM-ANA-02 — Adelante y atrás: orden 1 frente a orden 2
- **Tipo:** Válido
- **Escenario:** Comprobar que las fórmulas de tres puntos (orden 2) se acercan mucho más a cos(x) que las de dos puntos (orden 1).
- **Datos de entrada:** f(x) = sin(x), x = 1, h = 0.001. Se imprime el error absoluto |aproximada − cos(1)| de cada fórmula.
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { diferenciasAdelanteGrado1, derivadaAdelanteOrden2 } from './src/diferencias/diferencia_hacia_adelante.js'; import { diferenciasAtrasGrado1, derivadaAtrasOrden2 } from './src/diferencias/diferencia_hacia_atras.js'; const E=Math.cos(1); const v=s=>typeof s==='number'?s:s.resultado; console.log(JSON.stringify({adelante1:Math.abs(v(diferenciasAdelanteGrado1(Math.sin,1,0.001))-E),adelante2:Math.abs(v(derivadaAdelanteOrden2(Math.sin,1,0.001))-E),atras1:Math.abs(v(diferenciasAtrasGrado1(Math.sin,1,0.001))-E),atras2:Math.abs(v(derivadaAtrasOrden2(Math.sin,1,0.001))-E)}));"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  {"adelante1":0.0004208255078128609,"adelante2":1.7989028622267256e-7,"atras1":0.00042064540691244545,"atras2":1.8031083870440057e-7}
  ```
  Criterio: los errores de adelante1 y atras1 son del orden de 4e-4 y los de adelante2 y atras2 del orden de 2e-7, es decir, más de 1000 veces menores.

#### NUM-ANA-03 — Centrada: segunda derivada de sin(x)
- **Tipo:** Válido
- **Escenario:** Comparar la segunda derivada centrada con la exacta f''(x) = −sin(x).
- **Datos de entrada:** f(x) = sin(x), x = 1, h = 0.001. Exacta: −sin(1) = −0.8414709848078965
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { diferenciaCentrada, diferenciaCentradaSegundaDerivada } from './src/diferencias/diferencia_centrada.js'; const r=diferenciaCentradaSegundaDerivada(Math.sin,1,0.001).resultado; console.log(JSON.stringify([r,Math.abs(r+Math.sin(1))]));"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  [-0.8414709147253063,7.008259017560192e-8]
  ```
  Criterio: el error absoluto respecto de −sin(1) es menor que 1e-6.

#### NUM-ANA-04 — Richardson: convergencia sobre sin(x)
- **Tipo:** Válido
- **Escenario:** Calcular la derivada de sin(x) con extrapolación de Richardson y revisar el contrato del resultado.
- **Datos de entrada:** f(x) = sin(x), x = 1, h = 0.1 (tolerancia 1e-8 y maxIter 10 por defecto).
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { derivadaRichardson } from './src/diferencias/richardson.js'; const E=Math.cos(1); const q=derivadaRichardson({f:Math.sin,x:1,h:0.1}); console.log(JSON.stringify({resultado:q.resultado,error:Math.abs(q.resultado-E),convergio:q.convergio,refinamientos:q.iteraciones.length,metodo:q.meta.metodo}));"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  {"resultado":0.5403023054284484,"error":4.3969139440491745e-10,"convergio":true,"refinamientos":3,"metodo":"derivadaRichardson"}
  ```
  Criterio: `convergio` es `true`, hay 3 refinamientos y el error es menor que 1e-8 (tolerancia por defecto).

#### NUM-ANA-05 — Richardson mejora la precisión de la diferencia centrada
- **Tipo:** Válido
- **Escenario:** Con el mismo paso inicial, comparar el error de la diferencia centrada simple con el de Richardson.
- **Datos de entrada:** f(x) = sin(x), x = 1, h = 0.1.
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { diferenciaCentrada, diferenciaCentradaSegundaDerivada } from './src/diferencias/diferencia_centrada.js'; import { derivadaRichardson } from './src/diferencias/richardson.js'; const E=Math.cos(1); const c=diferenciaCentrada(Math.sin,1,0.1).resultado; const q=derivadaRichardson({f:Math.sin,x:1,h:0.1}).resultado; const ec=Math.abs(c-E); const er=Math.abs(q-E); console.log(JSON.stringify({errorCentrada:ec,errorRichardson:er,mejoraMayorQue1000:ec/er>1000}));"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  {"errorCentrada":0.0009000536983797547,"errorRichardson":4.3969139440491745e-10,"mejoraMayorQue1000":true}
  ```
  Criterio: `mejoraMayorQue1000` es `true`. El error de Richardson es de orden 1e-10 y el de la centrada simple de orden 1e-3.

#### NUM-ANA-06 — Richardson sin alcanzar la tolerancia
- **Tipo:** Borde
- **Escenario:** Limitar los refinamientos a 1 para forzar que no se alcance la tolerancia.
- **Datos de entrada:** f(x) = sin(x), x = 1, h = 0.1, maxIter = 1 (tolerancia por defecto 1e-8).
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { derivadaRichardson } from './src/diferencias/richardson.js'; const E=Math.cos(1); const q=derivadaRichardson({f:Math.sin,x:1,h:0.1,maxIter:1}); console.log(JSON.stringify({resultado:q.resultado,error:Math.abs(q.resultado-E),convergio:q.convergio,mensaje:q.mensaje}));"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  {"resultado":0.5403021933386563,"error":1.1252948350914949e-7,"convergio":false,"mensaje":"Derivada por Richardson: no alcanzó la tolerancia 1e-8 tras 1 refinamientos."}
  ```
  Criterio: `convergio` es `false` y el mensaje indica que no se alcanzó la tolerancia. El valor sigue siendo mejor que la centrada simple (error 1.1e-7 frente a 9.0e-4).

#### NUM-ANA-07 — Paso h = 0 en todas las fórmulas
- **Tipo:** Inválido
- **Escenario:** Pasar h = 0 a cada método de derivación y comprobar que se rechaza con un mensaje claro.
- **Datos de entrada:** f(x) = sin(x), x = 1, h = 0.
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { diferenciaCentrada, diferenciaCentradaSegundaDerivada } from './src/diferencias/diferencia_centrada.js'; import { diferenciasAdelanteGrado1, derivadaAdelanteOrden2 } from './src/diferencias/diferencia_hacia_adelante.js'; import { diferenciasAtrasGrado1, derivadaAtrasOrden2 } from './src/diferencias/diferencia_hacia_atras.js'; import { derivadaRichardson } from './src/diferencias/richardson.js'; const t=(l,f)=>{try{console.log(l,JSON.stringify(f()))}catch(e){console.log(l,e.constructor.name+': '+e.message)}}; t('centrada',()=>diferenciaCentrada(Math.sin,1,0)); t('centrada2',()=>diferenciaCentradaSegundaDerivada(Math.sin,1,0)); t('adelante1',()=>diferenciasAdelanteGrado1(Math.sin,1,0)); t('adelante2',()=>derivadaAdelanteOrden2(Math.sin,1,0)); t('atras1',()=>diferenciasAtrasGrado1(Math.sin,1,0)); t('atras2',()=>derivadaAtrasOrden2(Math.sin,1,0)); t('richardson',()=>derivadaRichardson({f:Math.sin,x:1,h:0}));"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  centrada ErrorParametros: ChuspaNumeric.diferenciaCentrada: 'h' debe ser un número finito distinto de cero.
  centrada2 ErrorParametros: ChuspaNumeric.diferenciaCentradaSegundaDerivada: 'h' debe ser un número finito distinto de cero.
  adelante1 ErrorParametros: ChuspaNumeric.diferenciasAdelanteGrado1: el parámetro "h" no puede ser 0 (esperado: número finito distinto de 0, recibido: 0).
  adelante2 ErrorParametros: ChuspaNumeric.derivadaAdelanteOrden2: el parámetro "h" no puede ser 0 (esperado: número finito distinto de 0, recibido: 0).
  atras1 ErrorParametros: ChuspaNumeric.diferenciasAtrasGrado1: 'h' debe ser un número positivo. Se recibió: 0.
  atras2 ErrorParametros: ChuspaNumeric.derivadaAtrasOrden2: 'h' debe ser un número positivo. Se recibió: 0.
  richardson ErrorParametros: ChuspaNumeric.derivadaRichardson: 'h' debe ser distinto de cero.
  ```
  Criterio: las 7 llamadas lanzan `ErrorParametros`. Ninguna devuelve un número ni `NaN`.

#### NUM-ANA-08 — Paso h negativo (h < 0)
- **Tipo:** Borde
- **Escenario:** Pasar h = −0.1 y registrar qué métodos lo aceptan y cuáles lo rechazan.
- **Datos de entrada:** f(x) = sin(x), x = 1, h = −0.1.
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { diferenciaCentrada, diferenciaCentradaSegundaDerivada } from './src/diferencias/diferencia_centrada.js'; import { diferenciasAdelanteGrado1, derivadaAdelanteOrden2 } from './src/diferencias/diferencia_hacia_adelante.js'; import { diferenciasAtrasGrado1, derivadaAtrasOrden2 } from './src/diferencias/diferencia_hacia_atras.js'; import { derivadaRichardson } from './src/diferencias/richardson.js'; const t=(l,f)=>{try{console.log(l,JSON.stringify(f()))}catch(e){console.log(l,e.constructor.name+': '+e.message)}}; const v=s=>typeof s==='number'?s:s.resultado; t('centrada',()=>v(diferenciaCentrada(Math.sin,1,-0.1))); t('adelante1',()=>v(diferenciasAdelanteGrado1(Math.sin,1,-0.1))); t('atras1',()=>v(diferenciasAtrasGrado1(Math.sin,1,-0.1))); t('atras2',()=>v(derivadaAtrasOrden2(Math.sin,1,-0.1))); t('richardson',()=>derivadaRichardson({f:Math.sin,x:1,h:-0.1}).resultado);"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  centrada 0.53940225216976
  adelante1 0.5814407518041309
  atras1 ErrorParametros: ChuspaNumeric.diferenciasAtrasGrado1: 'h' debe ser un número positivo. Se recibió: -0.1.
  atras2 ErrorParametros: ChuspaNumeric.derivadaAtrasOrden2: 'h' debe ser un número positivo. Se recibió: -0.1.
  richardson 0.5403023054284484
  ```
  Criterio: `centrada`, `adelante1` y `richardson` devuelven un valor; `atras1` y `atras2` lanzan `ErrorParametros`. Registrar esta diferencia en el informe (ver Observaciones).

#### NUM-ANA-09 — Función o punto inválidos
- **Tipo:** Inválido
- **Escenario:** Pasar un f que no es función, un x no finito y un objeto de parámetros vacío.
- **Datos de entrada:** diferenciaCentrada('sin', 1, 0.1); diferenciasAdelanteGrado1(null, 1, 0.1); diferenciaCentrada(Math.sin, NaN, 0.1); derivadaRichardson() sin argumentos.
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { diferenciaCentrada, diferenciaCentradaSegundaDerivada } from './src/diferencias/diferencia_centrada.js'; import { diferenciasAdelanteGrado1, derivadaAdelanteOrden2 } from './src/diferencias/diferencia_hacia_adelante.js'; import { derivadaRichardson } from './src/diferencias/richardson.js'; const t=(l,f)=>{try{console.log(l,JSON.stringify(f()))}catch(e){console.log(l,e.constructor.name+': '+e.message)}}; t('f texto',()=>diferenciaCentrada('sin',1,0.1)); t('f null',()=>diferenciasAdelanteGrado1(null,1,0.1)); t('x NaN',()=>diferenciaCentrada(Math.sin,NaN,0.1)); t('richardson vacio',()=>derivadaRichardson());"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  f texto ErrorParametros: ChuspaNumeric.diferenciaCentrada: 'f' debe ser una función.
  f null ErrorParametros: ChuspaNumeric.diferenciasAdelanteGrado1: "f" debe ser una función (esperado: function, recibido: null).
  x NaN ErrorParametros: ChuspaNumeric.diferenciaCentrada: 'x' debe ser un número finito.
  richardson vacio ErrorParametros: ChuspaNumeric: 'f' debe ser una función. Se recibió: undefined.
  ```
  Criterio: las 4 llamadas lanzan `ErrorParametros` con el nombre del parámetro inválido.

### Análisis: tabla de diferencias y mínimos cuadrados

#### NUM-ANA-10 — Tabla de diferencias hacia adelante y hacia atrás
- **Tipo:** Válido
- **Escenario:** Generar la tabla de diferencias finitas de una serie de cuadrados perfectos.
- **Datos de entrada:** y = [1, 4, 9, 16], tipo 'adelante' y tipo 'atras'.
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { generarTablaDiferencias, formatearTabla } from './src/analisis/tabla_diferencias.js'; const t=(l,f)=>{try{console.log(l,JSON.stringify(f()))}catch(e){console.log(l,e.constructor.name+': '+e.message)}}; t('adelante',()=>generarTablaDiferencias([1,4,9,16]).resultado); t('atras',()=>generarTablaDiferencias([1,4,9,16],'atras').resultado); t('texto',()=>formatearTabla(generarTablaDiferencias([1,4,9,16]).resultado));"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  adelante [[1,4,9,16],[3,5,7],[2,2],[0]]
  atras [[1,4,9,16],[3,5,7],[2,2],[0]]
  texto "1\t4\t9\t16\n3\t5\t7\n2\t2\n0"
  ```
  Criterio: ambas tablas son triangulares: la fila 0 es la serie original y cada fila tiene un elemento menos que la anterior.

#### NUM-ANA-11 — Tabla de diferencias con datos inválidos
- **Tipo:** Inválido
- **Escenario:** Pasar series vacías, de un solo elemento, con NaN, un tipo desconocido y una tabla vacía a formatearTabla.
- **Datos de entrada:** y = [], y = [5], y = [1, NaN, 3], tipo 'centrada', formatearTabla([]).
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { generarTablaDiferencias, formatearTabla } from './src/analisis/tabla_diferencias.js'; const t=(l,f)=>{try{console.log(l,JSON.stringify(f()))}catch(e){console.log(l,e.constructor.name+': '+e.message)}}; t('vacio',()=>generarTablaDiferencias([])); t('un elemento',()=>generarTablaDiferencias([5])); t('NaN',()=>generarTablaDiferencias([1,NaN,3])); t('tipo',()=>generarTablaDiferencias([1,2,3],'centrada')); t('formatear vacio',()=>formatearTabla([]));"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  vacio ErrorParametros: ys debe tener al menos 2 elementos.
  un elemento ErrorParametros: ys debe tener al menos 2 elementos.
  NaN ErrorParametros: ys debe contener solo números finitos.
  tipo ErrorParametros: tipo debe ser 'adelante' o 'atras'. Se recibió: centrada.
  formatear vacio ErrorParametros: tabla debe ser un arreglo no vacío de filas.
  ```
  Criterio: las 5 llamadas lanzan `ErrorParametros` y ninguna devuelve una tabla.

#### NUM-ANA-12 — Ajuste lineal con datos exactos
- **Tipo:** Válido
- **Escenario:** Ajustar una recta a puntos que están exactamente sobre y = 2x.
- **Datos de entrada:** xs = [1, 2, 3], ys = [2, 4, 6]; predicción en x = 4.
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { regresionLineal, regresionPolinomial } from './src/analisis/ajuste_minimos_cuadrados.js'; const q=regresionLineal([1,2,3],[2,4,6]); console.log(JSON.stringify({pendiente:q.pendiente,intercepto:q.intercepto,r2:q.r2,prediccion4:q.prediccion(4),residuos:q.residuos}));"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  {"pendiente":2,"intercepto":0,"r2":1,"prediccion4":8,"residuos":[0,0,0]}
  ```
  Criterio: pendiente 2, intercepto 0, r2 1, predicción en x = 4 igual a 8 y residuos todos 0.

#### NUM-ANA-13 — Ajuste lineal con ruido
- **Tipo:** Válido
- **Escenario:** Ajustar una recta a datos con ruido alrededor de y = 2x.
- **Datos de entrada:** xs = [1, 2, 3, 4, 5], ys = [2.1, 3.9, 6.2, 7.8, 10.1]; predicción en x = 6.
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { regresionLineal, regresionPolinomial } from './src/analisis/ajuste_minimos_cuadrados.js'; const q=regresionLineal([1,2,3,4,5],[2.1,3.9,6.2,7.8,10.1]); console.log(JSON.stringify({pendiente:q.pendiente,intercepto:q.intercepto,r2:q.r2,desviacionError:q.desviacionError,prediccion6:q.prediccion(6)}));"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  {"pendiente":1.99,"intercepto":0.05,"r2":0.9973053289009771,"desviacionError":0.18885620632287078,"prediccion6":11.99}
  ```
  Criterio: la pendiente es 1.99 y el intercepto 0.05 (tolerancia 1e-9), r2 está entre 0.99 y 1 y la predicción en x = 6 es 11.99 (tolerancia 1e-9).

#### NUM-ANA-14 — Ajuste polinomial con datos exactos
- **Tipo:** Válido
- **Escenario:** Ajustar un polinomio de grado 2 a puntos de y = 2x² + 1.
- **Datos de entrada:** xs = [0, 1, 2, 3], ys = [1, 3, 9, 19], grado = 2; predicción en x = 4.
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { regresionLineal, regresionPolinomial } from './src/analisis/ajuste_minimos_cuadrados.js'; const q=regresionPolinomial([0,1,2,3],[1,3,9,19],2); console.log(JSON.stringify({coeficientes:q.coeficientes,r2:q.r2,prediccion4:q.prediccion(4)}));"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  {"coeficientes":[1,0,2],"r2":1,"prediccion4":33}
  ```
  Criterio: coeficientes [1, 0, 2] (tolerancia 1e-9), r2 igual a 1 y predicción en x = 4 igual a 33.

#### NUM-ANA-15 — Ajuste polinomial con ruido
- **Tipo:** Borde
- **Escenario:** Ajustar un polinomio de grado 2 a datos de y ≈ 2x² − 0.1x + 1.1 con ruido.
- **Datos de entrada:** xs = [0, 1, 2, 3, 4, 5], ys = [1.1, 2.9, 9.2, 18.8, 33.1, 51.2], grado = 2; predicción en x = 6.
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { regresionLineal, regresionPolinomial } from './src/analisis/ajuste_minimos_cuadrados.js'; const q=regresionPolinomial([0,1,2,3,4,5],[1.1,2.9,9.2,18.8,33.1,51.2],2); console.log(JSON.stringify({coeficientes:q.coeficientes,r2:q.r2,prediccion6:q.prediccion(6)}));"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  {"coeficientes":[1.089285714285701,-0.11392857142855552,2.0267857142857113],"r2":0.9999470212178091,"prediccion6":73.36999999999998}
  ```
  Criterio: coeficientes ≈ [1.0893, −0.1139, 2.0268] (tolerancia 1e-6), r2 mayor que 0.9999 y predicción en x = 6 ≈ 73.37 (tolerancia 1e-6). Los decimales finales pueden variar entre equipos.

#### NUM-ANA-16 — Mínimos cuadrados con arreglos vacíos y datos insuficientes
- **Tipo:** Inválido
- **Escenario:** Pasar arreglos vacíos, un solo punto, xs iguales, longitudes distintas, datos con NaN y grados inválidos.
- **Datos de entrada:** regresionLineal([], []); regresionLineal([1], [1]); regresionLineal([2,2,2], [1,2,3]); regresionLineal([1,2,3], [1,2]); regresionLineal([1,2,3], [1,NaN,3]); regresionPolinomial([0,1,2], [1,2,3], 3); regresionPolinomial([0,1,2], [1,2,3], 0); regresionPolinomial([], [], 1).
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { regresionLineal, regresionPolinomial } from './src/analisis/ajuste_minimos_cuadrados.js'; const t=(l,f)=>{try{console.log(l,JSON.stringify(f()))}catch(e){console.log(l,e.constructor.name+': '+e.message)}}; t('lineal vacio',()=>regresionLineal([],[])); t('lineal 1 punto',()=>regresionLineal([1],[1])); t('lineal xs iguales',()=>regresionLineal([2,2,2],[1,2,3])); t('lineal longitudes',()=>regresionLineal([1,2,3],[1,2])); t('lineal NaN',()=>regresionLineal([1,2,3],[1,NaN,3])); t('poli grado 3',()=>regresionPolinomial([0,1,2],[1,2,3],3)); t('poli grado 0',()=>regresionPolinomial([0,1,2],[1,2,3],0)); t('poli vacio',()=>regresionPolinomial([],[],1));"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  lineal vacio ErrorParametros: ChuspaNumeric.regresionLineal: se necesitan al menos 2 puntos. Se recibió: 0.
  lineal 1 punto ErrorParametros: ChuspaNumeric.regresionLineal: se necesitan al menos 2 puntos. Se recibió: 1.
  lineal xs iguales ErrorParametros: ChuspaNumeric.regresionLineal: xs debe tener al menos 2 valores distintos; con todos los xs iguales a 2 la recta no está definida.
  lineal longitudes ErrorParametros: ChuspaNumeric.regresionLineal: xs e ys deben tener la misma longitud. xs.length=3, ys.length=2.
  lineal NaN ErrorParametros: ChuspaNumeric.regresionLineal: ys debe contener solamente números finitos. ys[1] es NaN.
  poli grado 3 ErrorParametros: ChuspaNumeric.regresionPolinomial: se necesitan al menos 4 puntos para grado 3. Se recibió: 3.
  poli grado 0 ErrorParametros: ChuspaNumeric.regresionPolinomial: 'grado' debe ser un entero >= 1. Se recibió: 0.
  poli vacio ErrorParametros: ChuspaNumeric.regresionPolinomial: se necesitan al menos 2 puntos para grado 1. Se recibió: 0.
  ```
  Criterio: las 8 llamadas lanzan `ErrorParametros` y ninguna devuelve un resultado de ajuste.

### Análisis: regresión no lineal

#### NUM-ANA-17 — Regresión no lineal con datos exactos
- **Tipo:** Válido
- **Escenario:** Ajustar y = a·e^(b·x) con Gauss-Newton a datos generados con a = 2 y b = 0.5.
- **Datos de entrada:** puntos = (x, 2·e^(0.5x)) para x = 0..4, parametrosIniciales = [1, 0.3], tolerancia = 1e-10.
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { regresionNoLineal, ajusteExponencial, ajustePotencial } from './src/analisis/regresion_no_lineal.js'; const modelo=(x,[a,b])=>a*Math.exp(b*x); const jac=(x,[a,b])=>[Math.exp(b*x),a*x*Math.exp(b*x)]; const P=[0,1,2,3,4].map(x=>[x,2*Math.exp(0.5*x)]); const q=regresionNoLineal({puntos:P,modelo,jacobianoModelo:jac,parametrosIniciales:[1,0.3],tolerancia:1e-10}); console.log(JSON.stringify({resultado:q.resultado,convergio:q.convergio,iteraciones:q.iteraciones.length,metodo:q.meta.metodo}));"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  {"resultado":[1.9999999999999998,0.5],"convergio":true,"iteraciones":8,"metodo":"gauss-newton"}
  ```
  Criterio: `convergio` es `true`, `metodo` es `gauss-newton` y los parámetros están a menos de 1e-8 de [2, 0.5]. El número de iteraciones puede variar levemente.

#### NUM-ANA-18 — Regresión no lineal con ruido
- **Tipo:** Válido
- **Escenario:** Ajustar y = a·e^(b·x) a los datos con ruido del ejemplo de la documentación del método.
- **Datos de entrada:** puntos = [[0,2.1],[1,4.9],[2,10.8],[3,22.1],[4,47.3]], parametrosIniciales = [1, 1], tolerancia = 1e-8.
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { regresionNoLineal, ajusteExponencial, ajustePotencial } from './src/analisis/regresion_no_lineal.js'; const modelo=(x,[a,b])=>a*Math.exp(b*x); const jac=(x,[a,b])=>[Math.exp(b*x),a*x*Math.exp(b*x)]; const P=[[0,2.1],[1,4.9],[2,10.8],[3,22.1],[4,47.3]]; const q=regresionNoLineal({puntos:P,modelo,jacobianoModelo:jac,parametrosIniciales:[1,1],tolerancia:1e-8}); const sse=(a,b)=>P.reduce((s,[x,y])=>s+(y-a*Math.exp(b*x))**2,0); console.log(JSON.stringify({resultado:q.resultado,convergio:q.convergio,iteraciones:q.iteraciones.length,sse:sse(q.resultado[0],q.resultado[1])}));"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  {"resultado":[2.3278025637788438,0.7527567549055394],"convergio":true,"iteraciones":6,"sse":0.1788727834401704}
  ```
  Criterio: `convergio` es `true` y el resultado es ≈ [2.3278, 0.7528] (tolerancia 1e-4) con `sse` ≈ 0.1789. Este caso no coincide con el comentario del código (ver Observaciones).

#### NUM-ANA-19 — Regresión no lineal sin convergencia (maxIter = 1)
- **Tipo:** Borde
- **Escenario:** Limitar a una iteración para comprobar el resultado cuando no se alcanza la tolerancia.
- **Datos de entrada:** Mismos puntos con ruido del caso 18, parametrosIniciales = [1, 1], tolerancia = 1e-12, maxIter = 1.
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { regresionNoLineal, ajusteExponencial, ajustePotencial } from './src/analisis/regresion_no_lineal.js'; const modelo=(x,[a,b])=>a*Math.exp(b*x); const jac=(x,[a,b])=>[Math.exp(b*x),a*x*Math.exp(b*x)]; const P=[[0,2.1],[1,4.9],[2,10.8],[3,22.1],[4,47.3]]; const q=regresionNoLineal({puntos:P,modelo,jacobianoModelo:jac,parametrosIniciales:[1,1],tolerancia:1e-12,maxIter:1}); console.log(JSON.stringify({resultado:q.resultado,convergio:q.convergio,mensaje:q.mensaje}));"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  {"resultado":null,"convergio":false,"mensaje":"Gauss-Newton no convergió en 1 iteraciones. Última ||Δθ|| = 9.591e-1. Intente con mejores parámetros iniciales o aumente maxIter."}
  ```
  Criterio: `resultado` es `null`, `convergio` es `false` y el mensaje sugiere mejores parámetros iniciales o más iteraciones.

#### NUM-ANA-20 — Ajustes exponencial y potencial por linealización
- **Tipo:** Válido
- **Escenario:** Ajustar y = a·e^(b·x) y y = a·x^b con datos exactos.
- **Datos de entrada:** ajusteExponencial: x = [0,1,2,3,4], y = 2·e^(0.5x). ajustePotencial: x = [1,2,3,4], y = [3,12,27,48] (y = 3x²).
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { regresionNoLineal, ajusteExponencial, ajustePotencial } from './src/analisis/regresion_no_lineal.js'; const x=[0,1,2,3,4]; console.log(JSON.stringify(ajusteExponencial(x,x.map(v=>2*Math.exp(0.5*v))).resultado)); console.log(JSON.stringify(ajustePotencial([1,2,3,4],[3,12,27,48]).resultado));"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  {"a":2,"b":0.5}
  {"a":3.000000000000001,"b":2}
  ```
  Criterio: `a` ≈ 2 y `b` ≈ 0.5 en el exponencial; `a` ≈ 3 y `b` ≈ 2 en el potencial (tolerancia 1e-9).

#### NUM-ANA-21 — Regresión no lineal y ajustes con datos inválidos
- **Tipo:** Inválido
- **Escenario:** Pasar puntos vacíos, menos puntos que parámetros, llamada sin argumentos, tolerancia 0, y <= 0, xs iguales y arreglos vacíos.
- **Datos de entrada:** regresionNoLineal con puntos = [], con un solo punto y dos parámetros, sin argumentos y con tolerancia = 0; ajusteExponencial([1,2,3],[1,0,2]); ajusteExponencial([1,1,1],[1,2,3]); ajusteExponencial([],[]).
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { regresionNoLineal, ajusteExponencial, ajustePotencial } from './src/analisis/regresion_no_lineal.js'; const t=(l,f)=>{try{console.log(l,JSON.stringify(f()))}catch(e){console.log(l,e.constructor.name+': '+e.message)}}; const modelo=(x,[a,b])=>a*Math.exp(b*x); const jac=(x,[a,b])=>[Math.exp(b*x),a*x*Math.exp(b*x)]; const P=[[0,2.1],[1,4.9],[2,10.8]]; t('puntos vacios',()=>regresionNoLineal({puntos:[],modelo,jacobianoModelo:jac,parametrosIniciales:[1,1]})); t('1 punto 2 parametros',()=>regresionNoLineal({puntos:[[0,1]],modelo,jacobianoModelo:jac,parametrosIniciales:[1,1]})); t('sin argumentos',()=>regresionNoLineal()); t('tolerancia 0',()=>regresionNoLineal({puntos:P,modelo,jacobianoModelo:jac,parametrosIniciales:[1,1],tolerancia:0})); t('expo y<=0',()=>ajusteExponencial([1,2,3],[1,0,2])); t('expo xs iguales',()=>ajusteExponencial([1,1,1],[1,2,3])); t('expo vacio',()=>ajusteExponencial([],[]));"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  puntos vacios ErrorParametros: ChuspaNumeric.regresionNoLineal: "puntos" debe ser un array no vacío de pares [x, y].
  1 punto 2 parametros ErrorParametros: ChuspaNumeric.regresionNoLineal: se necesitan al menos 2 puntos para ajustar 2 parámetros. Se recibió: 1.
  sin argumentos ErrorParametros: ChuspaNumeric.regresionNoLineal: se esperaba un objeto con "puntos", "modelo", "jacobianoModelo" y "parametrosIniciales". Se recibió: undefined.
  tolerancia 0 ErrorParametros: ChuspaNumeric.regresionNoLineal: "tolerancia" debe ser un número finito y positivo. Se recibió: 0.
  expo y<=0 ErrorParametros: El modelo requiere y > 0 y, para el ajuste potencial, x > 0.
  expo xs iguales ErrorParametros: Las abscisas deben ser distintas y tener dispersion representable.
  expo vacio ErrorParametros: Se requieren dos arreglos de igual longitud con al menos dos puntos.
  ```
  Criterio: las 7 llamadas lanzan `ErrorParametros`. Ninguna devuelve parámetros ajustados.

### Polinomios (Horner)

#### NUM-ANA-22 — Horner: evaluación de polinomios
- **Tipo:** Válido
- **Escenario:** Evaluar polinomios con coeficientes de mayor a menor grado.
- **Datos de entrada:** [1,-3,2] en x = 2 y x = 3 y x = -1 (x² − 3x + 2); [2,0,-1,5] en x = 3 (2x³ − x + 5); [3,2,1] en x = 0; [7] en x = 100.
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { evaluarHorner } from './src/polinomios/horner.js'; const t=(l,f)=>{try{console.log(l,JSON.stringify(f()))}catch(e){console.log(l,e.constructor.name+': '+e.message)}}; t('x2-3x+2 en 2',()=>evaluarHorner([1,-3,2],2)); t('x2-3x+2 en 3',()=>evaluarHorner([1,-3,2],3)); t('x2-3x+2 en -1',()=>evaluarHorner([1,-3,2],-1)); t('2x3-x+5 en 3',()=>evaluarHorner([2,0,-1,5],3)); t('3x2+2x+1 en 0',()=>evaluarHorner([3,2,1],0)); t('constante',()=>evaluarHorner([7],100));"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  x2-3x+2 en 2 0
  x2-3x+2 en 3 2
  x2-3x+2 en -1 6
  2x3-x+5 en 3 56
  3x2+2x+1 en 0 1
  constante 7
  ```
  Criterio: los 6 valores coinciden exactamente (0, 2, 6, 56, 1 y 7).

#### NUM-ANA-23 — Horner: arreglo vacío y entradas inválidas
- **Tipo:** Inválido
- **Escenario:** Pasar un arreglo de coeficientes vacío, algo que no es arreglo, x no finito y un coeficiente no numérico.
- **Datos de entrada:** evaluarHorner([], 1); evaluarHorner(5, 1); evaluarHorner([1,2], NaN); evaluarHorner([1,'a'], 2).
- **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del repo.
  2. Ejecutar:
     ```powershell
     node --input-type=module -e "import { evaluarHorner } from './src/polinomios/horner.js'; const t=(l,f)=>{try{console.log(l,JSON.stringify(f()))}catch(e){console.log(l,e.constructor.name+': '+e.message)}}; t('vacio',()=>evaluarHorner([],1)); t('no arreglo',()=>evaluarHorner(5,1)); t('x NaN',()=>evaluarHorner([1,2],NaN)); t('coeficiente texto',()=>evaluarHorner([1,'a'],2));"
     ```
  3. Comparar la salida con el resultado esperado.
- **Resultado esperado:**
  ```text
  vacio ErrorParametros: ChuspaNumeric.evaluarHorner: 'coeficientes' debe ser un array no vacío. Se recibió: [].
  no arreglo ErrorParametros: ChuspaNumeric.evaluarHorner: 'coeficientes' debe ser un array no vacío. Se recibió: 5.
  x NaN ErrorParametros: ChuspaNumeric: 'x' debe ser un número finito. Se recibió: NaN (number).
  coeficiente texto ErrorParametros: ChuspaNumeric: 'coeficientes[1]' debe ser un número finito. Se recibió: a (string).
  ```
  Criterio: las 4 llamadas lanzan `ErrorParametros`.

### Playground (Horner)

#### NUM-ANA-24 — Playground: Horner con el ejemplo por defecto
- **Tipo:** Válido
- **Escenario:** Evaluar un polinomio desde la interfaz del playground con el bundle UMD construido.
- **Datos de entrada:** método `Horner — Polinomios`, coeficientes `[2,-6,2,-1]`, x = `3` (2·27 − 6·9 + 2·3 − 1 = 5).
- **Pasos de ejecución:**
  1. En la raíz del repo ejecutar `npm run build` (PowerShell: `npm.cmd run build`) y comprobar que existe `dist/chuspanumeric.umd.js`.
  2. Abrir `playground/index.html` en un navegador moderno (doble clic o `file:///` con la ruta del repo).
  3. Leer el mensaje de estado del bundle.
  4. Elegir `Horner — Polinomios` en el selector de método, dejar los valores por defecto y pulsar `Ejecutar`.
  5. Leer la salida cruda y, si se desea, hacer una captura.
- **Resultado esperado:** El estado dice `Bundle UMD cargado correctamente desde ../dist/chuspanumeric.umd.js.`. Los campos muestran `[2,-6,2,-1]` y `3`. La salida cruda es exactamente `5`.

#### NUM-ANA-25 — Playground: Horner con coeficientes vacíos
- **Tipo:** Inválido
- **Escenario:** Enviar un arreglo de coeficientes vacío desde el playground.
- **Datos de entrada:** método `Horner — Polinomios`, coeficientes `[]`, x = `3`.
- **Pasos de ejecución:**
  1. Con el bundle construido (caso 24), abrir `playground/index.html`.
  2. Elegir `Horner — Polinomios`.
  3. Reemplazar el campo de coeficientes por `[]` y pulsar `Ejecutar`.
  4. Leer la salida cruda.
- **Resultado esperado:** La salida cruda empieza con `ErrorParametros: ChuspaNumeric.evaluarHorner: 'coeficientes' debe ser un array no vacío. Se recibió: [].` y no se muestra ningún valor numérico.

### Observaciones sobre la implementación

Estas observaciones salen de la revisión del código en `dev`. No son resultados esperados de los casos, sino puntos que el ejecutor debe tener en cuenta al registrar el informe.

- `diferenciasAdelanteGrado1` y `derivadaAdelanteOrden2` devuelven un número. El resto de los métodos de derivación devuelven el objeto del contrato (`{ resultado, ... }`). Los casos 02 y 08 usan un auxiliar que acepta ambas formas.
- Un paso negativo se acepta en las diferencias centradas, hacia adelante y en Richardson, pero se rechaza en las diferencias hacia atrás (`h` debe ser positivo). Con `h = -0.1` la fórmula hacia adelante calcula en realidad una diferencia hacia atrás (caso 08).
- El comentario de `regresionNoLineal` anuncia `[~2.0, ~0.776]` para los datos con ruido del caso 18, pero el método converge a `[2.3278, 0.7528]` con suma de cuadrados 0.1789, mucho menor que la de `[2.0, 0.776]` (12.1). El comentario está desactualizado; el resultado del método es el ajuste correcto.
- Los mensajes de error de `generarTablaDiferencias`, `formatearTabla`, `ajusteExponencial` y `ajustePotencial` no llevan el prefijo `ChuspaNumeric.nombreDeFunción:` que sí usan los demás métodos.
- El playground prueba primero la firma con objeto y luego la posicional; para Horner funciona con la posicional (`evaluarHorner(coeficientes, x)`).

## 4. Plantilla de registro de resultados

Copiar esta tabla en el informe de ejecución y completar una fila por cada ID `NUM-ANA-XX`.

| ID | Resultado real | Estado (Pasa/Falla/Bloqueado) | Evidencia | Bug (#) |
|----|----------------|-------------------------------|-----------|---------|
|    |                |                               |           |         |
