# Suite manual de smoke test — Playground y CLI (`ChuspaNumeric`)

## 1. Objetivo y alcance

### Objetivo
Definir una suite manual de *smoke test* rápida y verificable para comprobar el flujo base de **ChuspaNumeric**: instalación de dependencias (`npm install`), compilación (`npm run build`), generación de artefactos en `dist/`, ejecución de la CLI (`node src/cli/trazo-cli.js`), apertura y carga del Playground web (`playground/index.html`) y ejecución de un método representativo por categoría (ecuaciones no lineales con bisección y sistemas lineales con Gauss), verificando retorno estructurado.

### Funcionalidades, rutas y pantallas cubiertas
* Instalación y compilación en raíz del repositorio: `npm install`, `npm run build` (`rollup -c`) y artefactos en `dist/`.
* Interfaz de línea de comandos: `node src/cli/trazo-cli.js` (y bin `./src/cli/trazo-cli.js`).
* Interfaz web del Playground: `playground/index.html` y lógica en `playground/playground.js`.
* Métodos numéricos representativos por categoría: bisección (ecuaciones no lineales) y eliminación gaussiana / Gauss (sistemas de ecuaciones lineales), comprobando retorno estructurado.

### Fuera de alcance
* Modificación de código fuente en `src/`, `playground/` o configuración de compilación (`rollup.config.mjs`).
* Ejecución real de las pruebas ni redacción del informe de ejecución (corresponde a una ejecución posterior e independiente una vez fusionado este PR en `dev`).
* Pruebas exhaustivas de precisión, convergencia fina, casos complejos o *benchmarks* completos de rendimiento.

---

## 2. Entorno y precondiciones

* **Entorno de ejecución**: **Node.js 18+** (`node -v` en `v18.x.x` o superior) y `npm` instalados en el sistema.
* **Dependencias y compilación**: `npm install` ejecutado en la raíz del repositorio y verificación del estado del *bundle* UMD / artefactos en `dist/` (mediante `npm run build`).
* **Herramientas de prueba**: terminal compatible (`Git Bash`, PowerShell o terminal de Linux/macOS) para ejecutar comandos `npm` y `node src/cli/trazo-cli.js`, además de un navegador web moderno para abrir `playground/index.html`.
* **Rama base**: pruebas planificadas sobre el estado vigente de la rama `dev` en `sis-inf/ChuspaNumeric`.

---

## 3. Casos de prueba

### NUM-SMK-01
* **ID**: `NUM-SMK-01`
* **Tipo**: `Válido`
* **Escenario**: Instalación limpia o verificada de dependencias del proyecto desde la raíz del repositorio.
* **Datos de entrada concretos**: comando `npm install` ejecutado en la raíz de `ChuspaNumeric`.
* **Pasos de ejecución numerados**:
  1. Abrir la terminal en la raíz del repositorio (`ChuspaNumeric`) y comprobar `node -v` (Node.js 18+).
  2. Ejecutar `npm install`.
  3. Verificar que el comando finalice con código de salida `0` y que exista `node_modules/`.
* **Resultado esperado verificable**: `npm install` termina sin errores fatales (código de salida `0`) y las dependencias necesarias quedan disponibles en `node_modules/`.

### NUM-SMK-02
* **ID**: `NUM-SMK-02`
* **Tipo**: `Válido`
* **Escenario**: Compilación del proyecto mediante el script `npm run build`.
* **Datos de entrada concretos**: comando `npm run build` (`rollup -c`) ejecutado en la raíz del repositorio.
* **Pasos de ejecución numerados**:
  1. Posicionarse en la raíz del repositorio con las dependencias instaladas.
  2. Ejecutar `npm run build`.
  3. Revisar la salida de consola y el código de salida del proceso.
* **Resultado esperado verificable**: `rollup -c` completa la compilación sin errores y finaliza con código de salida `0`.

### NUM-SMK-03
* **ID**: `NUM-SMK-03`
* **Tipo**: `Válido`
* **Escenario**: Comprobación de existencia y no vaciado de los artefactos generados en `dist/` (incluyendo *bundle* UMD / salidas compiladas).
* **Datos de entrada concretos**: directorio `dist/` tras ejecutar `npm run build`.
* **Pasos de ejecución numerados**:
  1. Ejecutar `ls -la dist/` desde la terminal en la raíz del repositorio.
  2. Comprobar los archivos generados en `dist/` (incluyendo el *bundle* UMD y módulos exportados).
  3. Verificar que los archivos tengan tamaño mayor a `0` bytes.
* **Resultado esperado verificable**: el directorio `dist/` existe, contiene los artefactos compilados (incluido el *bundle* UMD) y ninguno está vacío.

### NUM-SMK-04
* **ID**: `NUM-SMK-04`
* **Tipo**: `Válido`
* **Escenario**: Invocación de la CLI para el método de bisección (categoría de ecuaciones no lineales) y verificación de retorno estructurado.
* **Datos de entrada concretos**: invocación de `node src/cli/trazo-cli.js` con el método de bisección para `f(x) = x^2 - 4` en el intervalo `[1, 3]` (o parámetros equivalentes soportados por la CLI).
* **Pasos de ejecución numerados**:
  1. Ejecutar `node src/cli/trazo-cli.js --help` (o revisar las opciones del comando) para confirmar la sintaxis vigente.
  2. Invocar `node src/cli/trazo-cli.js` pasando el método de bisección, expresión `"x^2 - 4"` y cotas `a = 1`, `b = 3`.
  3. Inspeccionar la salida en consola y el código de salida.
* **Resultado esperado verificable**: la CLI ejecuta bisección con código `0` y devuelve un retorno estructurado claro con la raíz aproximada cercana a `2` e información del proceso/resultado.

### NUM-SMK-05
* **ID**: `NUM-SMK-05`
* **Tipo**: `Válido`
* **Escenario**: Invocación de la CLI para el método de Gauss (categoría de sistemas de ecuaciones lineales) y verificación de retorno estructurado.
* **Datos de entrada concretos**: invocación de `node src/cli/trazo-cli.js` con el método de eliminación gaussiana / Gauss para el sistema `2x + y = 5`, `x - y = 1` (solución esperada `x = 2, y = 1`).
* **Pasos de ejecución numerados**:
  1. Invocar `node src/cli/trazo-cli.js` seleccionando el método de Gauss con los coeficientes de `2x + y = 5` y `x - y = 1`.
  2. Observar la salida impresa en consola y el estado de salida del proceso.
* **Resultado esperado verificable**: el comando finaliza con código `0` y presenta un retorno estructurado con la solución del sistema (`[2, 1]`).

### NUM-SMK-06
* **ID**: `NUM-SMK-06`
* **Tipo**: `Válido`
* **Escenario**: Apertura y carga limpia del Playground web en un navegador moderno.
* **Datos de entrada concretos**: archivo `playground/index.html` (y `playground/playground.js`) abierto en un navegador web moderno (con consola de desarrollador abierta).
* **Pasos de ejecución numerados**:
  1. Abrir `playground/index.html` en el navegador (mediante servidor local o archivo según corresponda al entorno).
  2. Verificar que la interfaz renderice sin bloqueos ni pantalla en blanco.
  3. Revisar la consola del navegador (`DevTools -> Console`) para detectar errores de carga o scripts faltantes.
* **Resultado esperado verificable**: el Playground carga completamente, muestra sus controles principales y no registra errores críticos no controlados en consola.

### NUM-SMK-07
* **ID**: `NUM-SMK-07`
* **Tipo**: `Borde`
* **Escenario**: Invocación de la CLI con intervalo inválido en bisección (mismo signo en los extremos `f(a)` y `f(b)`) para verificar manejo controlado de error.
* **Datos de entrada concretos**: invocación de `node src/cli/trazo-cli.js` con bisección en `"x^2 + 1"` o `"x^2 - 4"` en `[1, 2]` (donde `f(1) = -3` y `f(2) = 0`, o en `[3, 5]` donde ambos son positivos).
* **Pasos de ejecución numerados**:
  1. Ejecutar `node src/cli/trazo-cli.js` con bisección, expresión `"x^2 - 4"` y límites `a = 3`, `b = 5`.
  2. Revisar el mensaje mostrado en consola y el código de salida.
* **Resultado esperado verificable**: la CLI no se cuelga ni muestra un *stack trace* sin formato; informa de forma controlada la condición inválida del intervalo y finaliza con código de error distinto de `0`.

### NUM-SMK-08
* **ID**: `NUM-SMK-08`
* **Tipo**: `Inválido`
* **Escenario**: Ejecución de la CLI con un método inexistente o argumento mal formado para verificar rechazo seguro y retorno estructurado de error.
* **Datos de entrada concretos**: invocación de `node src/cli/trazo-cli.js metodo-inexistente` (o parámetros inválidos).
* **Pasos de ejecución numerados**:
  1. Ejecutar `node src/cli/trazo-cli.js metodo-inexistente` desde la raíz del repositorio.
  2. Comprobar el mensaje de error en consola y el código de salida del proceso.
* **Resultado esperado verificable**: el proceso rechaza el método inválido de forma limpia, muestra un mensaje descriptivo y termina con código de salida distinto de `0`.

---

## 4. Plantilla de registro de resultados

Copia esta tabla en el informe de ejecución (`tests/reportes/ejecucion-smoke-suite.md`) cuando se corran las pruebas:

| ID | Resultado real | Estado (Pasa/Falla/Bloqueado) | Evidencia | Bug (#) |
| :--- | :--- | :--- | :--- | :--- |
| NUM-SMK-01 | | | | |
| NUM-SMK-02 | | | | |
| NUM-SMK-03 | | | | |
| NUM-SMK-04 | | | | |
| NUM-SMK-05 | | | | |
| NUM-SMK-06 | | | | |
| NUM-SMK-07 | | | | |
| NUM-SMK-08 | | | | |