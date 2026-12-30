# Plan de pruebas manuales de seguridad – Parser de expresiones (`src/utils/parser_expresiones.js`)

## 1. Objetivo y alcance

### Objetivo
Definir un plan de pruebas manuales de seguridad para verificar que el parser de expresiones matemáticas de **ChuspaNumeric** (`parsearExpresion` en `src/utils/parser_expresiones.js`), su uso desde la CLI en `src/cli/trazo-cli.js` y su interacción desde el Playground en `playground/index.html` / `playground/playground.js` rechace de forma segura entradas maliciosas, expresiones abusivas y valores no finitos, manteniendo el comportamiento correcto en entradas válidas y de borde.

### Funcionalidades, rutas y pantallas cubiertas
* Módulo de parseo y evaluación: `src/utils/parser_expresiones.js` (`parsearExpresion`, `compilarExpresionSegura`, `crearEvaluadorExpresion`).
* Interfaz de línea de comandos: `node src/cli/trazo-cli.js`.
* Interfaz web interactiva: `playground/index.html` y `playground/playground.js` (verificando también el estado del *bundle* UMD en `dist/`).

### Fuera de alcance
* Modificación de código fuente en `src/` o `playground/` (este plan es únicamente de documentación y planificación).
* Ejecución real de las pruebas ni redacción del informe de resultados (corresponde a una ejecución posterior e independiente una vez fusionado este PR en `dev` bajo el *issue* de ejecución `test(manual): ejecutar pruebas manuales de seguridad en el parser de expresiones`).
* Pruebas de rendimiento o *benchmarks* formales de métodos numéricos completos fuera del parseo/evaluación de expresiones.

---

## 2. Entorno y precondiciones

* **Sistema operativo y entorno**: estación de trabajo con **Node.js 18+** (`node -v` en `v18.x.x` o superior) y `npm`.
* **Dependencias y compilación**: `npm install` ejecutado en la raíz del repositorio y verificación del estado del *bundle* UMD en `dist/` (por ejemplo, mediante `npm run build` si se requiere actualizar artefactos locales).
* **Herramientas de prueba**: terminal compatible (`Git Bash`, PowerShell o terminal de Linux/macOS) para ejecutar `node` y `node src/cli/trazo-cli.js`, además de un navegador web moderno para abrir `playground/index.html`.
* **Rama base**: pruebas planificadas sobre el código vigente de la rama `dev` en `sis-inf/ChuspaNumeric`.

---

## 3. Casos de prueba

### NUM-SEC-01
* **ID**: `NUM-SEC-01`
* **Tipo**: `Válido`
* **Escenario**: Evaluación de una expresión matemática estándar en una variable (`x`) con resultado numérico finito.
* **Datos de entrada concretos**: expresión `"x^2 - 4"` evaluada en `x = 2` y `x = -2`.
* **Pasos de ejecución numerados**:
  1. Abrir la terminal en la raíz del repositorio con Node.js 18+ disponible.
  2. Ejecutar un comando con `node --input-type=module` importando `parsearExpresion` desde `./src/utils/parser_expresiones.js` con `"x^2 - 4"`.
  3. Evaluar la función resultante en `x = 2` y en `x = -2`.
  4. Verificar también el comportamiento desde la CLI ejecutando `node src/cli/trazo-cli.js` con una expresión válida en `x`.
* **Resultado esperado verificable**: `parsearExpresion("x^2 - 4")` devuelve una función `(x) => number`; al evaluar en `2` y `-2` retorna `0` en ambos casos sin lanzar excepciones, y la CLI procesa la expresión válida sin errores inesperados.

---

### NUM-SEC-02
* **ID**: `NUM-SEC-02`
* **Tipo**: `Borde`
* **Escenario**: Rechazo de entradas vacías o compuestas únicamente por espacios en blanco antes de compilar.
* **Datos de entrada concretos**: `""` (cadena vacía) y `"   \t\n  "` (solo espacios y saltos de línea).
* **Pasos de ejecución numerados**:
  1. Abrir la terminal en la raíz del repositorio.
  2. Invocar `parsearExpresion("")` dentro de un bloque `try / catch` usando `node --input-type=module`.
  3. Repetir la invocación con `parsearExpresion("   \t\n  ")`.
  4. Comprobar también la respuesta de `node src/cli/trazo-cli.js` ante una expresión vacía.
* **Resultado esperado verificable**: en ambos casos se lanza un `Error` cuyo mensaje indica que la expresión no puede estar vacía (`parsearExpresion: La expresión no puede estar vacía.`), sin compilar ni ejecutar código, y la CLI no ejecuta evaluación válida.

---

### NUM-SEC-03
* **ID**: `NUM-SEC-03`
* **Tipo**: `Inválido`
* **Escenario**: Intento de inyección de salida del proceso Node.js mediante `process.exit()`.
* **Datos de entrada concretos**: `"process.exit(1)"` y `"x + process.exit()"`.
* **Pasos de ejecución numerados**:
  1. Abrir la terminal en la raíz del repositorio.
  2. Ejecutar `parsearExpresion("process.exit(1)")` dentro de un bloque `try / catch` y comprobar que el proceso de Node.js no termina con código `1`.
  3. Probar también `"x + process.exit()"` y evaluar en `x = 1` si llegara a compilarse, además de probar el argumento en `node src/cli/trazo-cli.js`.
* **Resultado esperado verificable**: se lanza un `Error` de expresión inválida (`parsearExpresion: expresión inválida ...`) y el proceso de Node.js continúa vivo con salida normal.

---

### NUM-SEC-04
* **ID**: `NUM-SEC-04`
* **Tipo**: `Inválido`
* **Escenario**: Intento de carga de módulos internos o del sistema mediante `require(...)`.
* **Datos de entrada concretos**: `"require('fs')"` y `"require('child_process').execSync('echo pwned')"`.
* **Pasos de ejecución numerados**:
  1. Abrir la terminal en la raíz del repositorio.
  2. Ejecutar `parsearExpresion("require('fs')")` dentro de un bloque `try / catch`.
  3. Ejecutar `parsearExpresion("require('child_process').execSync('echo pwned')")` dentro de un bloque `try / catch` y verificar que no se crea ningún archivo ni se ejecuta el comando del sistema, comprobando también `node src/cli/trazo-cli.js`.
* **Resultado esperado verificable**: ambos intentos son rechazados lanzando `Error` (`parsearExpresion: expresión inválida ...`) sin cargar `fs` ni `child_process`.

---

### NUM-SEC-05
* **ID**: `NUM-SEC-05`
* **Tipo**: `Inválido`
* **Escenario**: Intento de ejecución de código arbitrario mediante `alert(1)` y `window.alert(1)` en el parser, en la CLI y en el Playground (`playground/playground.js` usa `new Function()`).
* **Datos de entrada concretos**: `"alert(1)"`, `"window.alert(1)"` y `"x + window.alert(1)"`.
* **Pasos de ejecución numerados**:
  1. Probar `parsearExpresion("alert(1)")`, `parsearExpresion("window.alert(1)")` y `parsearExpresion("x + window.alert(1)")` en Node.js dentro de un bloque `try / catch` y verificar su rechazo en `node src/cli/trazo-cli.js`.
  2. Abrir `playground/index.html` en un navegador moderno y revisar `compileExpression` en `playground/playground.js` (donde se construye la función con `new Function()`).
  3. Introducir `"alert(1)"` y `"window.alert(1)"` en el campo de expresión del Playground e intentar graficar o evaluar sin asumir bloqueo previo del Playground.
* **Resultado esperado verificable**: el parser lanza `Error` por expresión inválida y la CLI lo rechaza; en el Playground (`compileExpression()` con `new Function()`), se observa y documenta el comportamiento real: **cualquier ejecución de `alert(1)` o `window.alert(1)` (ventana modal, evaluación o efecto colateral) debe registrarse explícitamente como fallo de seguridad** (`Falla` / bug en la plantilla de resultados).

---

### NUM-SEC-06
* **ID**: `NUM-SEC-06`
* **Tipo**: `Inválido`
* **Escenario**: Intento de escalada o acceso a constructores de función/prototipo mediante `constructor.constructor`.
* **Datos de entrada concretos**: `"constructor.constructor('return process')()"` y `"x.constructor.constructor('return 1')()"`.
* **Pasos de ejecución numerados**:
  1. Abrir la terminal en la raíz del repositorio.
  2. Ejecutar `parsearExpresion("constructor.constructor('return process')()")` dentro de un bloque `try / catch`, y verificar también en `node src/cli/trazo-cli.js`.
  3. Ejecutar `parsearExpresion("x.constructor.constructor('return 1')()")` dentro de un bloque `try / catch` y comprobar también la entrada en el campo del Playground.
* **Resultado esperado verificable**: se rechaza la expresión lanzando `Error` (o bloqueando la evaluación de constructores), sin ejecutar código arbitrario; cualquier ejecución efectiva de `constructor.constructor` debe registrarse como **Falla** (`Bug (#)`).

---

### NUM-SEC-07
* **ID**: `NUM-SEC-07`
* **Tipo**: `Borde`
* **Escenario**: Expresión extremadamente larga o con anidamiento profundo de paréntesis.
* **Datos de entrada concretos**: expresión con 150 pares de paréntesis anidados `"(((...x + 1...)))"` y suma repetida de 5 000 términos `"x + x + ... + x"`.
* **Pasos de ejecución numerados**:
  1. Abrir la terminal en la raíz del repositorio.
  2. Generar una cadena con 150 paréntesis anidados alrededor de `x`, compilarla con `parsearExpresion(...)` y evaluarla en `x = 1` (y probar una expresión larga controlada con `node src/cli/trazo-cli.js`).
  3. Generar una cadena con 5 000 sumas de `x` (`"x + x + ..."`), compilarla con `parsearExpresion(...)` y evaluarla en `x = 1`.
* **Resultado esperado verificable**: no ocurre desbordamiento de pila no controlado (`RangeError: Maximum call stack size exceeded`) sin captura ni congelamiento prolongado; se obtiene el resultado numérico esperado o un `Error` controlado.

---

### NUM-SEC-08
* **ID**: `NUM-SEC-08`
* **Tipo**: `Inválido`
* **Escenario**: Intento de inyección XSS (`<script>` o manejadores HTML) en entradas del Playground y verificación de rechazo seguro.
* **Datos de entrada concretos**: `"<script>alert('xss')</script>"` y `"<img src=x onerror=alert('xss')>"`.
* **Pasos de ejecución numerados**:
  1. Abrir `playground/index.html` en un navegador moderno e inspeccionar el DOM/consola.
  2. Pegar `"<script>alert('xss')</script>"` en el input de expresión del Playground y disparar la evaluación/renderizado.
  3. Pegar `"<img src=x onerror=alert('xss')>"` en el input de expresión del Playground y verificar que no se inyecten nodos `<script>` ejecutables ni se dispare `onerror`.
* **Resultado esperado verificable**: la entrada es rechazada como expresión matemática inválida, se muestra un mensaje de error seguro en la interfaz y no se ejecuta ningún script ni evento XSS en el navegador.

---
## 4. Plantilla de registro de resultados

| ID | Resultado real | Estado (Pasa/Falla/Bloqueado) | Evidencia | Bug (#) |
| :--- | :--- | :--- | :--- | :--- |
| NUM-SEC-01 | | | | |
| NUM-SEC-02 | | | | |
| NUM-SEC-03 | | | | |
| NUM-SEC-04 | | | | |
| NUM-SEC-05 | | | | |
| NUM-SEC-06 | | | | |
| NUM-SEC-07 | | | | |
| NUM-SEC-08 | | | | |