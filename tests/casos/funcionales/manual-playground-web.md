# Plan de pruebas manuales del Playground web

## 1. Objetivo y alcance

Verificar manualmente el funcionamiento del Playground web de ChuspaNumeric en un navegador moderno, comprobando la carga del bundle UMD, la selección de métodos numéricos, la carga de ejemplos, la ejecución de cálculos y la visualización de resultados.

**Archivos y componentes cubiertos:**
- `playground/index.html`: estructura y carga de recursos.
- `playground/playground.js`: formulario, selección y ejecución de métodos.
- `playground/comparacion.js`: comparación de métodos y visualización asociada.
- `rollup.config.mjs`: generación del bundle UMD.

**Fuera del alcance:**
- Pruebas automatizadas de la biblioteca.
- Cambios en la implementación de los métodos numéricos.
- Pruebas de rendimiento y compatibilidad con navegadores obsoletos.

## 2. Entorno y precondiciones

- Node.js 18 o superior.
- npm instalado.
- Dependencias instaladas desde la raíz del repositorio mediante `npm install`.
- Compilación realizada mediante `npm run build`.
- CLI disponible en `node src/cli/trazo-cli.js`.
- Navegador moderno actualizado.
- Repositorio ubicado en la rama `dev` o en un commit que contenga la versión del Playground que se desea probar.
- Archivo `playground/index.html` disponible.
- Verificar la existencia de `dist/chuspanumeric.umd.js` después de ejecutar la compilación.

**Nota sobre el bundle:** si `dist/chuspanumeric.umd.js` no se genera después de `npm run build`, registrar los casos dependientes del bundle como `Bloqueado`, adjuntar la salida de compilación y abrir un issue si se confirma un problema. No modificar archivos de configuración como parte de esta ejecución.

## 3. Casos de prueba

### NUM-PLAY-01 — Apertura del Playground en el navegador

- **Tipo:** Válido
- **Escenario:** Abrir la interfaz principal.
- **Datos de entrada concretos:** `playground/index.html`.
- **Pasos de ejecución:**
  1. Ejecutar `npm run build` desde la raíz.
  2. Abrir `playground/index.html` en un navegador moderno.
  3. Revisar que se muestre el encabezado del Playground y sus paneles.
- **Resultado esperado verificable:** Se muestra la interfaz con el selector de métodos, formulario, botones y sección de resultados.

### NUM-PLAY-02 — Estado de carga del bundle UMD

- **Tipo:** Válido
- **Escenario:** Comprobar que el bundle se carga correctamente.
- **Datos de entrada concretos:** `dist/chuspanumeric.umd.js`.
- **Pasos de ejecución:**
  1. Ejecutar `npm run build`.
  2. Verificar que exista `dist/chuspanumeric.umd.js`.
  3. Abrir el Playground.
  4. Revisar el elemento `#bundle-status`.
- **Resultado esperado verificable:** El archivo existe y el estado informa que el bundle UMD se cargó correctamente. Si no se genera, registrar el caso como `Bloqueado` con la evidencia correspondiente.

### NUM-PLAY-03 — Carga del selector de métodos

- **Tipo:** Válido
- **Escenario:** Verificar los métodos disponibles.
- **Datos de entrada concretos:** Selector `#method-select`.
- **Pasos de ejecución:**
  1. Abrir el Playground con el bundle disponible.
  2. Desplegar el selector de métodos.
  3. Revisar las opciones mostradas.
- **Resultado esperado verificable:** Se muestran los métodos definidos por la interfaz: Bisección, Newton-Raphson, Secante, Eliminación Gaussiana, Horner, Regla del Trapecio y Euler mejorado.

### NUM-PLAY-04 — Cambio de método seleccionado

- **Tipo:** Válido
- **Escenario:** Cambiar de Bisección a Newton-Raphson.
- **Datos de entrada concretos:** Método `newton`.
- **Pasos de ejecución:**
  1. Seleccionar Bisección.
  2. Cambiar la selección a Newton-Raphson.
  3. Revisar la descripción y los campos del formulario.
- **Resultado esperado verificable:** La descripción corresponde a Newton-Raphson y aparecen los campos `f`, `df`, `x0`, `tolerancia` y `maxIteraciones`.

### NUM-PLAY-05 — Cargar ejemplo de Bisección

- **Tipo:** Válido
- **Escenario:** Restaurar los valores de ejemplo.
- **Datos de entrada concretos:** Método Bisección; `f = x^3 - x - 2`, `a = 1`, `b = 2`, `tolerancia = 0.0001`, `maxIteraciones = 50`.
- **Pasos de ejecución:**
  1. Seleccionar Bisección.
  2. Modificar temporalmente el valor de `a`.
  3. Pulsar **Cargar ejemplo**.
  4. Revisar los valores del formulario y la salida.
- **Resultado esperado verificable:** Se restauran los valores indicados y la salida muestra el mensaje de ejemplo cargado. La tabla de iteraciones queda limpia.

### NUM-PLAY-06 — Ejecutar Bisección con datos válidos

- **Tipo:** Válido
- **Escenario:** Calcular una raíz mediante Bisección.
- **Datos de entrada concretos:** `f = x^3 - x - 2`, `a = 1`, `b = 2`, `tolerancia = 0.0001`, `maxIteraciones = 50`.
- **Pasos de ejecución:**
  1. Seleccionar Bisección.
  2. Introducir los valores indicados.
  3. Pulsar **Ejecutar**.
  4. Revisar la salida JSON y la tabla.
- **Resultado esperado verificable:** Se muestra el resultado devuelto por el método en formato JSON. Si el resultado contiene iteraciones, se presentan sus datos en la tabla.

### NUM-PLAY-07 — Ejecutar Newton-Raphson con datos válidos

- **Tipo:** Válido
- **Escenario:** Calcular una raíz mediante Newton-Raphson.
- **Datos de entrada concretos:** `f = x^2 - 2`, `df = 2*x`, `x0 = 1`, `tolerancia = 0.0001`, `maxIteraciones = 50`.
- **Pasos de ejecución:**
  1. Seleccionar Newton-Raphson.
  2. Introducir los valores indicados.
  3. Pulsar **Ejecutar**.
  4. Revisar el resultado y la tabla.
- **Resultado esperado verificable:** Se muestra el resultado JSON del método y, cuando existan datos de iteración, se muestran en la tabla.

### NUM-PLAY-08 — Ejecutar un método con datos JSON válidos

- **Tipo:** Válido
- **Escenario:** Resolver un sistema mediante Eliminación Gaussiana.
- **Datos de entrada concretos:** `matriz = [[2,1,-1],[-3,-1,2],[-2,1,2]]`, `vector = [8,-11,-3]`.
- **Pasos de ejecución:**
  1. Seleccionar Eliminación Gaussiana.
  2. Introducir la matriz y el vector indicados.
  3. Pulsar **Ejecutar**.
  4. Revisar el resultado.
- **Resultado esperado verificable:** Los campos JSON se procesan sin errores de sintaxis y se muestra la respuesta del método en la salida.

### NUM-PLAY-09 — Expresión matemática inválida

- **Tipo:** Inválido
- **Escenario:** Introducir una expresión que no pueda compilarse.
- **Datos de entrada concretos:** En Bisección, `f = x^^2`, `a = 1`, `b = 2`, `tolerancia = 0.0001`, `maxIteraciones = 50`.
- **Pasos de ejecución:**
  1. Seleccionar Bisección.
  2. Introducir la expresión indicada.
  3. Pulsar **Ejecutar**.
  4. Revisar la salida y la tabla.
- **Resultado esperado verificable:** Se muestra un error comprensible en la salida y no se presenta una tabla de iteraciones con datos anteriores.

### NUM-PLAY-10 — Campo JSON con formato inválido

- **Tipo:** Inválido
- **Escenario:** Introducir JSON mal formado en un campo de matriz.
- **Datos de entrada concretos:** En Eliminación Gaussiana, `matriz = [[2,1],]` y `vector = [3,4]`.
- **Pasos de ejecución:**
  1. Seleccionar Eliminación Gaussiana.
  2. Introducir los datos indicados.
  3. Pulsar **Ejecutar**.
  4. Revisar la salida.
- **Resultado esperado verificable:** La interfaz muestra el error de análisis JSON y limpia la tabla de iteraciones.

### NUM-PLAY-11 — Campo numérico vacío

- **Tipo:** Borde
- **Escenario:** Ejecutar un método con un parámetro numérico vacío.
- **Datos de entrada concretos:** En Bisección, `a` vacío, `b = 2`, `f = x^3 - x - 2`, `tolerancia = 0.0001`, `maxIteraciones = 50`.
- **Pasos de ejecución:**
  1. Seleccionar Bisección.
  2. Vaciar el campo `a`.
  3. Pulsar **Ejecutar**.
  4. Revisar la salida.
- **Resultado esperado verificable:** Se registra el comportamiento real del método ante el valor numérico vacío. Si aparece un error, debe mostrarse en la salida sin conservar una tabla anterior.

### NUM-PLAY-12 — Visualización del resultado JSON

- **Tipo:** Válido
- **Escenario:** Comprobar el formato de salida.
- **Datos de entrada concretos:** Bisección con `f = x^3 - x - 2`, `a = 1`, `b = 2`, `tolerancia = 0.0001`, `maxIteraciones = 50`.
- **Pasos de ejecución:**
  1. Introducir los datos indicados.
  2. Pulsar **Ejecutar**.
  3. Revisar el elemento `#raw-output`.
- **Resultado esperado verificable:** El resultado se presenta como JSON indentado y legible, sin mostrar `[object Object]` como representación del resultado completo.

### NUM-PLAY-13 — Tabla de iteraciones sin datos

- **Tipo:** Borde
- **Escenario:** Mostrar un resultado de Horner que no incluya una lista de iteraciones.
- **Datos de entrada concretos:** Método Horner; coeficientes `[1, 0, -2]` y valor de `x = 2`.
- **Pasos de ejecución:**
  1. Seleccionar el método Horner.
  2. Introducir los coeficientes `[1, 0, -2]`.
  3. Introducir `x = 2`.
  4. Pulsar **Ejecutar**.
  5. Revisar la sección **Tabla de iteraciones**.
- **Resultado esperado verificable:** Se muestra el resultado de Horner y, si la respuesta no contiene una lista de iteraciones, la tabla muestra el mensaje `El resultado no incluye una tabla de iteraciones.`

### NUM-PLAY-14 — Carga del módulo de comparación

- **Tipo:** Válido
- **Escenario:** Verificar que se incorpora el script de comparación.
- **Datos de entrada concretos:** `playground/comparacion.js`.
- **Pasos de ejecución:**
  1. Abrir el Playground con el bundle disponible.
  2. Abrir las herramientas de desarrollador del navegador.
  3. Revisar la pestaña de red y comprobar la solicitud de `comparacion.js`.
  4. Revisar si se incorpora el panel de comparación.
- **Resultado esperado verificable:** El script se carga sin error HTTP o error de JavaScript y la interfaz de comparación disponible en la implementación se inicializa.

### NUM-PLAY-15 — Comportamiento ante expresiones no permitidas en comparación

- **Tipo:** Seguridad
- **Escenario:** Comprobar el comportamiento del módulo de comparación ante una expresión que intenta ejecutar código JavaScript.
- **Datos de entrada concretos:** Expresión `alert(1)` en el campo de función de la comparación.
- **Pasos de ejecución:**
  1. Abrir el panel de comparación.
  2. Introducir `alert(1)` en el campo de función.
  3. Ejecutar la comparación.
  4. Registrar el comportamiento observado.
- **Resultado esperado verificable:** Se documenta el comportamiento real de la aplicación. Si la expresión consigue ejecutar código JavaScript, registrar el resultado como un fallo de seguridad y crear un Issue de tipo `bug` para su seguimiento. No realizar cambios de implementación en este PR documental.

## 4. Plantilla de registro de resultados

Completar una fila por cada caso ejecutado. Adjuntar la ruta o referencia de la evidencia y el número del issue de bug cuando corresponda.

| ID | Resultado real | Estado (Pasa/Falla/Bloqueado) | Evidencia | Bug (#) |
|---|---|---|---|---|
| NUM-PLAY-01 | | | | |
| NUM-PLAY-02 | | | | |
| NUM-PLAY-03 | | | | |
| NUM-PLAY-04 | | | | |
| NUM-PLAY-05 | | | | |
| NUM-PLAY-06 | | | | |
| NUM-PLAY-07 | | | | |
| NUM-PLAY-08 | | | | |
| NUM-PLAY-09 | | | | |
| NUM-PLAY-10 | | | | |
| NUM-PLAY-11 | | | | |
| NUM-PLAY-12 | | | | |
| NUM-PLAY-13 | | | | |
| NUM-PLAY-14 | | | | |
| NUM-PLAY-15 | | | | |
