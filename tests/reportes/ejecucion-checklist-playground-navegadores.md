# Informe de ejecución: compatibilidad y usabilidad del Playground

## 1. Información general

- **Issue:** #2033
- **Fecha de ejecución:** 29 de diciembre de 2026
- **Responsable:** derlisomg
- **Rama:** `test/ejecucion-checklist-playground-navegadores`
- **Commit evaluado:** `ed55a0901b3b5bd3bf5e5ff1b053c3df705f7e16`
- **Sistema operativo:** Windows 11 Pro, 64 bits, compilación 10.0.26200.
- **Node.js:** v24.15.0
- **npm:** 11.12.1
- **Python:** 3.13.7

## 2. Navegadores evaluados

| Navegador | Versión | Resultado |
|---|---|---|
| Google Chrome | 159.0.8154.113 | Evaluado |
| Microsoft Edge | 159.0.4402.78 | Evaluado |

Firefox no fue incluido en esta ejecución.

## 3. Preparación del entorno

- Dependencias instaladas en `node_modules`.
- Bundle UMD disponible en `dist/chuspanumeric.umd.js`.
- Se ejecutó `npm run build` correctamente.
- La compilación mostró una advertencia de Rollup sobre la combinación de exportaciones nombradas y por defecto; no impidió generar los archivos.
- Se utilizó `python -m http.server 8000` para las pruebas HTTP.
- Se comprobó el acceso mediante `file://` y `http://localhost:8000/playground/`.

## 4. Resultados de las pruebas

| ID | Prueba | Chrome | Edge |
|---|---|---|---|
| NUM-CHK-WEB-01 | Apertura mediante file:// | APROBADO | APROBADO |
| NUM-CHK-WEB-02 | Apertura mediante HTTP | APROBADO | APROBADO |
| NUM-CHK-WEB-03 | Consola y carga de recursos | APROBADO | APROBADO |
| NUM-CHK-WEB-04 | Formulario inicial de Bisección | APROBADO | APROBADO |
| NUM-CHK-WEB-05 | Cambio a Newton-Raphson | APROBADO | APROBADO |
| NUM-CHK-WEB-06 | Restauración de ejemplo | APROBADO | APROBADO |
| NUM-CHK-WEB-07 | Ejecución de Bisección | APROBADO | APROBADO |
| NUM-CHK-WEB-08 | Eliminación Gaussiana | APROBADO | APROBADO |
| NUM-CHK-WEB-09 | Rechazo de expresión inválida | APROBADO | APROBADO |
| NUM-CHK-WEB-10 | Rechazo de JSON inválido | APROBADO | APROBADO |
| NUM-CHK-WEB-11 | Visualización de escritorio | APROBADO | APROBADO |
| NUM-CHK-WEB-12 | Visualización móvil | APROBADO | APROBADO |
| NUM-CHK-WEB-13 | Accesibilidad básica y teclado | APROBADO | APROBADO |

### 4.1 Observaciones por navegador

**Google Chrome**

- Los recursos `playground.css`, `playground.js`, `chuspanumeric.umd.js` y `comparacion.js` cargaron correctamente.
- No se detectaron errores JavaScript rojos en la consola.
- Se observaron dos advertencias de rendimiento `[Violation] 'message' handler took ...`; no impidieron el funcionamiento.
- Bisección convergió en 14 iteraciones con resultado `1.52142333984375`.
- Eliminación Gaussiana obtuvo `[2, 3, -1]`.
- Las expresiones y matrices inválidas generaron errores visibles.

**Microsoft Edge**

- Los recursos necesarios cargaron correctamente.
- Los estados HTTP 200 y 304 fueron considerados respuestas válidas.
- La consola se encontró limpia, sin errores rojos.
- Bisección convergió en 14 iteraciones con resultado `1.52142333984375`.
- Eliminación Gaussiana obtuvo `[2, 3, -1]`.
- Las expresiones y matrices inválidas generaron errores visibles.

### 4.2 Accesibilidad básica

En ambos navegadores se comprobó que:

- La tecla `Tab` permite cambiar el foco entre elementos interactivos.
- El foco tiene un resaltado visual distinguible.

Se verificó en el código fuente que la etiqueta «Método» utiliza `for="method-select"` y que el control correspondiente utiliza `id="method-select"`. En ambos navegadores se comprobó la navegación mediante la tecla Tab y la visibilidad del indicador de foco. El caso se considera aprobado.

## 5. Evidencias

Las capturas se encuentran organizadas en:

- `tests/manuales/evidencias/checklist-playground-navegadores/chrome/`
- `tests/manuales/evidencias/checklist-playground-navegadores/edge/`

Se dispone de 14 archivos por navegador, 28 evidencias en total. El caso NUM-CHK-WEB-03 contiene dos capturas por navegador: Network y Console.

## 6. Incidencias y observaciones

- No se confirmó ningún fallo funcional que requiera abrir un issue de tipo bug.
- Se observaron advertencias de rendimiento en Chrome, sin errores JavaScript asociados.
- NUM-CHK-WEB-13 fue aprobado en ambos navegadores mediante la inspección de la asociación HTML y las comprobaciones de navegación por teclado y foco visible.

## 7. Resultado general

Se completaron las pruebas funcionales y de presentación NUM-CHK-WEB-01 a NUM-CHK-WEB-12 en Google Chrome y Microsoft Edge.

NUM-CHK-WEB-13 fue aprobado en Chrome y Edge. Se verificó la asociación HTML de la etiqueta «Método», la navegación por teclado y la visibilidad del foco.

La ejecución documenta los resultados obtenidos en ambos navegadores y conserva las evidencias correspondientes.
