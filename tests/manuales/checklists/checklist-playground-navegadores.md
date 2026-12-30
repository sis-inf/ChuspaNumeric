# Checklist de compatibilidad y usabilidad del Playground en navegadores

## 1. Objetivo y alcance

Verificar la carga, el uso básico, la presentación y la accesibilidad elemental del Playground de ChuspaNumeric en navegadores de escritorio y en una ventana móvil o emulada.

**Rutas y pantallas incluidas:**
- `playground/index.html`, abierto directamente como archivo local (`file://`).
- `http://localhost:8000/playground/`, servido desde la raíz del repositorio mediante un servidor estático.
- Pantalla principal: estado del bundle, selector de método, descripción, formulario dinámico, botones **Ejecutar** y **Cargar ejemplo**, salida y tabla de resultados/iteraciones.

**Funcionalidades incluidas:** carga del bundle UMD, selección de métodos, actualización y restauración de campos, ejecución de Bisección y Eliminación Gaussiana, presentación de errores, visualización de tablas y asociación básica entre etiquetas y controles.

**Fuera de alcance:** validar la precisión matemática de todos los métodos, pruebas de rendimiento o carga, seguridad, pruebas exhaustivas de lectores de pantalla, API/CLI, otros módulos de la biblioteca y la funcionalidad independiente de comparación de métodos.

## 2. Entorno y precondiciones

### Navegadores

Ejecutar los casos en las versiones disponibles de:
- Google Chrome.
- Microsoft Edge.
- Mozilla Firefox.

Registrar la versión exacta de cada navegador. Si alguno no está disponible, marcar sus casos como `Bloqueado` e indicar el motivo; no asumir compatibilidad.

### Sistema y preparación

1. Registrar sistema operativo y versión.
2. Clonar/actualizar el repositorio y ubicarse en su raíz.
3. Instalar dependencias con `npm ci` si todavía no están instaladas.
4. Generar el bundle requerido por el Playground:

   ```bash
   npm run build
   ```

5. Confirmar que existe `dist/chuspanumeric.umd.js`. El directorio `dist/` está ignorado por Git y se genera localmente.
6. Para la prueba con archivo local, abrir `playground/index.html` directamente desde el explorador de archivos en cada navegador.
7. Para la prueba con servidor estático, desde la raíz del repositorio ejecutar:

   ```bash
   python -m http.server 8000
   ```

   Abrir `http://localhost:8000/playground/`. Mantener la terminal del servidor abierta durante la prueba y detenerlo al finalizar con `Ctrl+C`.
8. Abrir las herramientas de desarrollo del navegador. Revisar las pestañas **Console** y **Network** cuando el caso lo indique.
9. Para los casos de diseño adaptable, usar una ventana de escritorio de aproximadamente `1366 × 768` y una vista móvil de `390 × 844` píxeles. Registrar si se utilizó un dispositivo real o emulación.

**Condición de inicio:** no comenzar los casos funcionales si falta `dist/chuspanumeric.umd.js` o si el estado del bundle indica que no se cargó. Registrar esa condición como bloqueo y adjuntar evidencia.

## 3. Casos de prueba

### NUM-CHK-WEB-01 — Apertura mediante archivo local

- **Tipo:** Válido
- **Escenario:** Abrir la página directamente desde `playground/index.html`.
- **Datos/acción:** Ruta local `playground/index.html`; bundle previamente generado.
- **Pasos:**
  1. Abrir `playground/index.html` en el navegador.
  2. Esperar a que termine la carga.
  3. Revisar el encabezado, el selector de método y el estado del bundle.
- **Resultado esperado:** Se muestra la pantalla principal y el estado indica que el bundle está cargado. No aparece una página en blanco ni un error de carga del recurso UMD.

### NUM-CHK-WEB-02 — Apertura mediante servidor estático

- **Tipo:** Válido
- **Escenario:** Abrir el Playground a través de HTTP local.
- **Datos/acción:** Ejecutar `python -m http.server 8000` desde la raíz y visitar `http://localhost:8000/playground/`.
- **Pasos:**
  1. Iniciar el servidor estático.
  2. Abrir la URL indicada.
  3. Revisar que se carguen la página, los estilos y el bundle.
- **Resultado esperado:** La ruta responde y muestra el Playground con estilos y bundle disponibles; no se muestra un error HTTP para los recursos requeridos.

### NUM-CHK-WEB-03 — Carga inicial sin errores de consola

- **Tipo:** Válido
- **Escenario:** Comprobar la carga inicial en el navegador.
- **Datos/acción:** Cargar la pantalla principal con el bundle generado.
- **Pasos:**
  1. Abrir las herramientas de desarrollo antes de recargar.
  2. Limpiar la consola.
  3. Recargar la página y esperar a que finalice la carga.
  4. Revisar Console y las solicitudes de `playground.css`, `chuspanumeric.umd.js` y `playground.js` en Network.
- **Resultado esperado:** No aparecen errores JavaScript en Console; los tres recursos se cargan correctamente y el estado del bundle confirma su disponibilidad. Registrar por separado advertencias informativas.

### NUM-CHK-WEB-04 — Selección y actualización inicial del método

- **Tipo:** Válido
- **Escenario:** Verificar que el método inicial presenta sus campos correspondientes.
- **Datos/acción:** Método **Bisección**; `f(x) = x^3 - x - 2`, `a = 1`, `b = 2`, `tolerancia = 0.0001`, `maxIteraciones = 50`.
- **Pasos:**
  1. Cargar el Playground.
  2. Seleccionar **Bisección** si no aparece seleccionada.
  3. Revisar la descripción y los campos visibles.
- **Resultado esperado:** Se muestran los campos `f`, `a`, `b`, `tolerancia` y `maxIteraciones` con los valores indicados; no aparecen campos propios de otro método.

### NUM-CHK-WEB-05 — Cambio de método y limpieza del formulario

- **Tipo:** Válido
- **Escenario:** Cambiar de Bisección a Newton-Raphson.
- **Datos/acción:** Newton-Raphson: `f(x) = x^2 - 2`, `df = 2*x`, `x0 = 1`, `tolerancia = 0.0001`, `maxIteraciones = 50`.
- **Pasos:**
  1. Seleccionar **Bisección**.
  2. Cambiar temporalmente el valor de `a` a `1.2`.
  3. Seleccionar **Newton-Raphson**.
  4. Revisar los campos, sus valores y la descripción.
- **Resultado esperado:** El formulario se reconstruye para Newton-Raphson; aparecen `f`, `df`, `x0`, `tolerancia` y `maxIteraciones` con sus valores de ejemplo. Desaparecen `a` y `b`, incluido el valor temporal `1.2`.

### NUM-CHK-WEB-06 — Restauración del ejemplo

- **Tipo:** Válido
- **Escenario:** Comprobar que **Cargar ejemplo** restaura los valores del método seleccionado.
- **Datos/acción:** En Bisección, cambiar `a` de `1` a `1.2` y luego usar **Cargar ejemplo**.
- **Pasos:**
  1. Seleccionar **Bisección**.
  2. Cambiar `a` a `1.2`.
  3. Pulsar **Cargar ejemplo**.
  4. Revisar el formulario y la salida.
- **Resultado esperado:** `a` vuelve a `1`; los demás campos recuperan los valores de ejemplo; la salida muestra `Ejemplo cargado. Presiona Ejecutar.` y la tabla anterior se limpia.

### NUM-CHK-WEB-07 — Ejecución válida de Bisección

- **Tipo:** Válido
- **Escenario:** Ejecutar el método con los datos de ejemplo.
- **Datos/acción:** `f(x) = x^3 - x - 2`, `a = 1`, `b = 2`, `tolerancia = 0.0001`, `maxIteraciones = 50`.
- **Pasos:**
  1. Seleccionar **Bisección**.
  2. Introducir o confirmar los valores indicados.
  3. Pulsar **Ejecutar**.
  4. Revisar la salida y la tabla de iteraciones.
- **Resultado esperado:** Se presenta un resultado numérico de la raíz cercano a `1.5214`, sin mensaje de error. Si el resultado incluye historial, la tabla presenta encabezados y filas de iteración legibles; si no incluye historial, se muestra el mensaje informativo correspondiente.

### NUM-CHK-WEB-08 — Ejecución válida de Eliminación Gaussiana

- **Tipo:** Válido
- **Escenario:** Ejecutar la resolución de un sistema lineal con datos JSON válidos.
- **Datos/acción:** Matriz A `[[2,1,-1],[-3,-1,2],[-2,1,2]]`; vector b `[8,-11,-3]`.
- **Pasos:**
  1. Seleccionar **Eliminación Gaussiana**.
  2. Confirmar que Matriz A y Vector b contienen el JSON indicado.
  3. Pulsar **Ejecutar**.
  4. Revisar la salida.
- **Resultado esperado:** La operación termina sin error de análisis JSON y la salida contiene una solución compatible con `x = [2, 3, -1]`.

### NUM-CHK-WEB-09 — Manejo visible de expresión inválida

- **Tipo:** Inválido
- **Escenario:** Introducir una expresión incompleta en un método que evalúa funciones.
- **Datos/acción:** En Bisección, establecer `f(x) = x^` y conservar `a = 1`, `b = 2`, `tolerancia = 0.0001`, `maxIteraciones = 50`.
- **Pasos:**
  1. Seleccionar **Bisección**.
  2. Reemplazar el campo `f` por `x^`.
  3. Pulsar **Ejecutar**.
  4. Revisar la zona de salida y la tabla.
- **Resultado esperado:** El error se comunica visiblemente en la zona de salida; no se presenta un resultado válido y la tabla queda limpia.

### NUM-CHK-WEB-10 — Manejo visible de JSON inválido

- **Tipo:** Inválido
- **Escenario:** Introducir JSON mal formado en la matriz de un sistema lineal.
- **Datos/acción:** En Eliminación Gaussiana, Matriz A `[[2,1,-1],,]`; Vector b `[8,-11,-3]`.
- **Pasos:**
  1. Seleccionar **Eliminación Gaussiana**.
  2. Pegar el contenido indicado en Matriz A.
  3. Mantener el vector indicado.
  4. Pulsar **Ejecutar**.
  5. Revisar la zona de salida y la tabla.
- **Resultado esperado:** Se muestra un mensaje de error visible relacionado con la entrada inválida; no se presenta una solución y la tabla queda limpia.

### NUM-CHK-WEB-11 — Legibilidad de la tabla en escritorio

- **Tipo:** Válido
- **Escenario:** Revisar la tabla de iteraciones en una ventana de escritorio.
- **Datos/acción:** Ventana de `1366 × 768` píxeles; ejecutar Bisección con los valores del caso `NUM-CHK-WEB-07`.
- **Pasos:**
  1. Configurar la ventana o viewport a `1366 × 768`.
  2. Ejecutar Bisección.
  3. Desplazarse hasta la tabla.
  4. Revisar encabezados, filas, alineación y lectura de valores.
- **Resultado esperado:** Los encabezados y valores se distinguen; la tabla no se superpone con otros elementos ni queda cortada de forma que impida consultar sus datos.

### NUM-CHK-WEB-12 — Legibilidad de la tabla y formulario en móvil

- **Tipo:** Borde
- **Escenario:** Comprobar la adaptación de la interfaz a un viewport estrecho.
- **Datos/acción:** Viewport de `390 × 844` píxeles; ejecutar Bisección con los valores del caso `NUM-CHK-WEB-07`.
- **Pasos:**
  1. Activar la emulación móvil o usar un dispositivo con el viewport indicado.
  2. Recargar la página.
  3. Revisar que los campos del formulario se organicen en una columna.
  4. Ejecutar Bisección y revisar la tabla.
  5. Si la tabla supera el ancho disponible, probar el desplazamiento horizontal dentro de su contenedor.
- **Resultado esperado:** Los controles del formulario permanecen visibles y utilizables; la tabla puede consultarse sin que sus columnas queden inaccesibles, usando desplazamiento horizontal si es necesario. No debe producirse un desbordamiento horizontal de toda la página que oculte controles.

### NUM-CHK-WEB-13 — Asociación básica de etiquetas y controles

- **Tipo:** Válido
- **Escenario:** Verificar etiquetas visibles y navegación básica por teclado.
- **Datos/acción:** Formulario de Bisección y selector de método.
- **Pasos:**
  1. Revisar que el selector tenga la etiqueta visible **Método**.
  2. Inspeccionar el HTML de cada campo y comprobar que el atributo `for` de su etiqueta coincide con el `id` del control asociado.
  3. Recargar la página y navegar con `Tab` y `Shift+Tab` por el selector, los campos y los botones **Ejecutar** y **Cargar ejemplo**.
  4. Comprobar que el foco visible permite identificar el control activo.
- **Resultado esperado:** Cada control del formulario tiene una etiqueta visible asociada mediante identificadores coincidentes; el selector, los campos y ambos botones pueden alcanzarse con teclado y el foco es perceptible.

## 4. Registro de resultados

Registrar una fila por cada caso ejecutado. En **Evidencia**, indicar el nombre del archivo de captura o registro guardado y su ubicación. Si un caso no se pudo ejecutar, explicar el bloqueo. En **Bug (#)**, anotar el número de issue creado para un fallo confirmado; si no corresponde, dejar `—`.

| ID | Resultado real | Estado (Pasa/Falla/Bloqueado) | Evidencia | Bug (#) |
|---|---|---|---|---|
| NUM-CHK-WEB-01 |  |  |  |  |
| NUM-CHK-WEB-02 |  |  |  |  |
| NUM-CHK-WEB-03 |  |  |  |  |
| NUM-CHK-WEB-04 |  |  |  |  |
| NUM-CHK-WEB-05 |  |  |  |  |
| NUM-CHK-WEB-06 |  |  |  |  |
| NUM-CHK-WEB-07 |  |  |  |  |
| NUM-CHK-WEB-08 |  |  |  |  |
| NUM-CHK-WEB-09 |  |  |  |  |
| NUM-CHK-WEB-10 |  |  |  |  |
| NUM-CHK-WEB-11 |  |  |  |  |
| NUM-CHK-WEB-12 |  |  |  |  |
| NUM-CHK-WEB-13 |  |  |  |  |