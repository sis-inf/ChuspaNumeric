# Plan de pruebas manuales: CLI y gráficos ASCII

## 1. Objetivo y alcance

Verificar manualmente el funcionamiento de la interfaz de línea de comandos (CLI) de ChuspaNumeric y la generación de gráficos ASCII de convergencia.

Se comprobarán:

- Visualización de la ayuda y sus opciones.
- Ejecución de los métodos de bisección y Newton-Raphson.
- Validación de parámetros obligatorios y valores inválidos.
- Manejo de métodos no soportados.
- Generación de gráficos ASCII mediante la opción `--grafico`.
- Códigos de salida de los comandos.
- Comprobación de versión durante el inicio de la CLI.
- Configuración del punto de entrada ejecutable declarado en `package.json`.

Archivos y componentes considerados:

- `src/cli/trazo-cli.js`
- `src/cli/grafico_ascii.js`
- `src/cli/verificar_version.js`
- `package.json`
- `playground/index.html`
- Bundle UMD: `dist/chuspanumeric.umd.js`

No se modificarán archivos de implementación durante la ejecución de estas pruebas. Este documento define pruebas manuales; no reemplaza las pruebas automatizadas.

## 2. Entorno y precondiciones

Antes de ejecutar los casos:

1. Contar con Node.js 18 o superior.
2. Ubicarse en la raíz del repositorio.
3. Instalar las dependencias con:

   ```bash
   npm install
   ```

4. Verificar la versión instalada:

   ```bash
   node --version
   npm --version
   ```

5. La CLI se invoca mediante:

   ```bash
   node src/cli/trazo-cli.js
   ```

6. Para las pruebas del playground, utilizar un navegador moderno y abrir `playground/index.html`.
7. Verificar que exista el bundle `dist/chuspanumeric.umd.js`, requerido por el playground.
8. Para comprobar la verificación de versión, disponer de conexión a Internet. Si el registro de npm no está disponible, registrar esa condición y no considerarla por sí sola un fallo de los métodos numéricos.

## 3. Casos de prueba

### NUM-CLI-01 — Mostrar ayuda mediante --help

- **Tipo:** Válido
- **Escenario:** Solicitar la ayuda de la CLI.
- **Entrada:**

  ```bash
  node src/cli/trazo-cli.js --help
  ```

- **Pasos:**
  1. Abrir una terminal en la raíz del repositorio.
  2. Ejecutar el comando indicado.
  3. Revisar el contenido mostrado.
  4. Comprobar el código de salida.

- **Resultado esperado:**
  - Se muestra la información de uso de la CLI.
  - Se identifican los métodos `biseccion` y `newtonRaphson`.
  - Se muestran las opciones y ejemplos disponibles.
  - El proceso termina con código `0`.

### NUM-CLI-02 — Mostrar ayuda sin especificar un método

- **Tipo:** Borde
- **Escenario:** Ejecutar la CLI sin argumentos.
- **Entrada:**

  ```bash
  node src/cli/trazo-cli.js
  ```

- **Pasos:**
  1. Ejecutar el comando sin argumentos.
  2. Revisar la salida de la terminal.
  3. Comprobar el código de salida.

- **Resultado esperado:**
  - Se muestra la ayuda de la CLI.
  - El proceso termina con código `0`.

### NUM-CLI-03 — Ejecutar bisección con parámetros válidos

- **Tipo:** Válido
- **Escenario:** Calcular una raíz mediante el método de bisección.
- **Entrada:**

  ```bash
  node src/cli/trazo-cli.js biseccion --f "x^2 - 4" --a 0 --b 3 --tol 0.0001
  ```

- **Pasos:**
  1. Ejecutar el comando.
  2. Revisar el resultado JSON.
  3. Comprobar el valor calculado y el estado de convergencia.

- **Resultado esperado:**
  - La ejecución termina correctamente.
  - El resultado se aproxima a `2`.
  - Se muestra información de las iteraciones.
  - El resultado indica convergencia para la tolerancia proporcionada.
  - El proceso termina con código `0`.

### NUM-CLI-04 — Ejecutar bisección sin un parámetro obligatorio

- **Tipo:** Inválido
- **Escenario:** Omitir el extremo derecho del intervalo.
- **Entrada:**

  ```bash
  node src/cli/trazo-cli.js biseccion --f "x^2 - 4" --a 0
  ```

- **Pasos:**
  1. Ejecutar el comando incompleto.
  2. Revisar el mensaje de error.
  3. Comprobar el código de salida.

- **Resultado esperado:**
  - Se informa que deben proporcionarse `--f`, `--a` y `--b`.
  - El proceso termina con código `1`.

### NUM-CLI-05 — Ejecutar bisección con un parámetro numérico inválido

- **Tipo:** Inválido
- **Escenario:** Proporcionar texto en lugar de un número para el extremo inicial.
- **Entrada:**

  ```bash
  node src/cli/trazo-cli.js biseccion --f "x^2 - 4" --a abc --b 3
  ```

- **Pasos:**
  1. Ejecutar el comando.
  2. Revisar el mensaje de error.
  3. Comprobar el código de salida.

- **Resultado esperado:**
  - Se informa que `--a` debe ser un número válido.
  - No se presenta un resultado numérico como si la ejecución hubiera sido correcta.
  - El proceso termina con código `1`.

### NUM-CLI-06 — Ejecutar Newton-Raphson con parámetros válidos

- **Tipo:** Válido
- **Escenario:** Calcular una raíz mediante Newton-Raphson.
- **Entrada:**

  ```bash
  node src/cli/trazo-cli.js newtonRaphson --f "x^2 - 4" --df "2*x" --x0 3 --tol 0.0001
  ```

- **Pasos:**
  1. Ejecutar el comando.
  2. Revisar el resultado JSON.
  3. Comprobar el valor calculado y el estado de convergencia.

- **Resultado esperado:**
  - La ejecución termina correctamente.
  - El resultado se aproxima a `2`.
  - Se presenta información de las iteraciones.
  - El proceso termina con código `0`.

### NUM-CLI-07 — Ejecutar Newton-Raphson sin la derivada

- **Tipo:** Inválido
- **Escenario:** Omitir el parámetro obligatorio `--df`.
- **Entrada:**

  ```bash
  node src/cli/trazo-cli.js newtonRaphson --f "x^2 - 4" --x0 3
  ```

- **Pasos:**
  1. Ejecutar el comando.
  2. Revisar el mensaje de error.
  3. Comprobar el código de salida.

- **Resultado esperado:**
  - Se informa que deben proporcionarse `--f`, `--df` y `--x0`.
  - El proceso termina con código `1`.

### NUM-CLI-08 — Generar un gráfico ASCII de convergencia

- **Tipo:** Válido
- **Escenario:** Solicitar un gráfico ASCII durante una ejecución de bisección.
- **Entrada:**

  ```bash
  node src/cli/trazo-cli.js biseccion --f "x^2 - 4" --a 0 --b 3 --tol 0.0001 --grafico
  ```

- **Pasos:**
  1. Ejecutar el comando.
  2. Revisar el resultado del método.
  3. Revisar la sección del gráfico ASCII.
  4. Comprobar el contenido de la tabla y las barras.

- **Resultado esperado:**
  - Se muestra el resultado del método.
  - Se muestra el título `Gráfico ASCII de convergencia`.
  - Se presenta información de errores por iteración.
  - Se visualizan barras utilizando el carácter `█`.
  - El proceso termina con código `0`.

### NUM-CLI-09 — Ejecutar un método no soportado

- **Tipo:** Inválido
- **Escenario:** Introducir un nombre de método inexistente.
- **Entrada:**

  ```bash
  node src/cli/trazo-cli.js metodoInexistente
  ```

- **Pasos:**
  1. Ejecutar el comando.
  2. Revisar el mensaje de error.
  3. Comprobar si se muestra la ayuda.
  4. Comprobar el código de salida.

- **Resultado esperado:**
  - Se informa que el método no está soportado.
  - Se muestra la ayuda de la CLI.
  - El proceso termina con código `1`.

### NUM-CLI-10 — Comprobar el alias -h

- **Tipo:** Válido
- **Escenario:** Solicitar la ayuda utilizando el alias corto.
- **Entrada:**

  ```bash
  node src/cli/trazo-cli.js -h
  ```

- **Pasos:**
  1. Ejecutar el comando.
  2. Revisar el contenido mostrado.
  3. Comprobar el código de salida.

- **Resultado esperado:**
  - Se muestra la misma ayuda que con `--help`.
  - El proceso termina con código `0`.

### NUM-CLI-11 — Comprobar la entrada bin declarada en package.json

- **Tipo:** Válido
- **Escenario:** Verificar que el ejecutable `chuspanumeric` esté correctamente declarado.
- **Entrada y comprobación:**

  Revisar en `package.json` la propiedad:

  ```json
  "bin": {
    "chuspanumeric": "./src/cli/trazo-cli.js"
  }
  ```

- **Pasos:**
  1. Abrir `package.json`.
  2. Comprobar que exista la propiedad `bin`.
  3. Verificar el nombre del ejecutable y su ruta.
  4. Si el entorno lo permite, enlazar el paquete localmente mediante `npm link`.
  5. Ejecutar `chuspanumeric --help`.
  6. Si se realizó el enlace, ejecutar `npm unlink -g chuspanumeric` al finalizar.

- **Resultado esperado:**
  - El nombre del ejecutable es `chuspanumeric`.
  - La ruta apunta a `./src/cli/trazo-cli.js`.
  - Si se ejecuta el bin enlazado, se muestra la ayuda de la CLI.
  - No se modifica el código fuente del proyecto.

### NUM-CLI-12 — Comprobar la verificación de versión al iniciar

- **Tipo:** Borde
- **Escenario:** Verificar el comportamiento de la comprobación de versión de ChuspaNumeric.
- **Entrada:**

  ```bash
  node src/cli/trazo-cli.js --help
  ```

- **Pasos:**
  1. Comprobar que exista conexión a Internet.
  2. Ejecutar el comando.
  3. Observar los mensajes relacionados con la versión.
  4. Comprobar si la ayuda se presenta correctamente.
  5. Repetir la prueba sin conexión, si el entorno lo permite.

- **Resultado esperado:**
  - La comprobación se realiza al iniciar la CLI.
  - Si npm responde, se informa el estado de la versión publicada.
  - Si el registro no está disponible o se produce un error de red, la CLI continúa sin interrumpir la ejecución por esa causa.
  - La ayuda se presenta correctamente.

## 4. Plantilla de registro de resultados

Completar esta tabla durante la ejecución de las pruebas:

| ID | Resultado real | Estado (Pasa/Falla/Bloqueado) | Evidencia | Bug (#) |
|---|---|---|---|---|
| NUM-CLI-01 | | | | |
| NUM-CLI-02 | | | | |
| NUM-CLI-03 | | | | |
| NUM-CLI-04 | | | | |
| NUM-CLI-05 | | | | |
| NUM-CLI-06 | | | | |
| NUM-CLI-07 | | | | |
| NUM-CLI-08 | | | | |
| NUM-CLI-09 | | | | |
| NUM-CLI-10 | | | | |
| NUM-CLI-11 | | | | |
| NUM-CLI-12 | | | | |

## 5. Información de la ejecución

Registrar antes de comenzar:

- **Sistema operativo:**
- **Versión de Node.js:**
- **Versión de npm:**
- **Fecha de ejecución:**
- **Commit SHA probado:**
- **Responsable de ejecución:**

Toda prueba fallida debe documentarse con evidencia verificable. Por cada fallo confirmado se debe abrir un issue con la etiqueta `bug` y registrar su número en la columna correspondiente de la tabla.
