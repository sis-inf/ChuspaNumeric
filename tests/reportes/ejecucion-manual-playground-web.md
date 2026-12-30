# Ejecución manual del Playground web

## Entorno

| Dato                | Valor                                                                                  |
| ------------------- | -------------------------------------------------------------------------------------- |
| Sistema operativo   | Microsoft Windows 11 Home (versión 10.0.26300)                                         |
| Node.js             | v26.13.1                                                                               |
| npm                 | 11.20.0                                                                                |
| Navegador y versión | Google Chrome 159.0.8154.112 (el User-Agent de `NUM-PLAY-14-a.png` muestra Chrome 158) |
| Commit SHA probado  | `61cb610dd20c2fb25d367b2436a8eb7c40ada597`                                             |
| Forma de apertura   | `playground/index.html` abierto como `file:///` tras `npm run build`                   |
| Ejecutante          | magalylucas-beep                                                                       |
| Fecha               | 2026-12-19                                                                             |
| Plan ejecutado      | `tests/casos/funcionales/manual-playground-web.md`                                     |

Carpeta de evidencias: `tests/manuales/evidencias/manual-playground-web/`

## Resultados

| ID          | Resultado real                                                                                                                                             | Estado | Evidencia                                                                                               | Bug (#) |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------- | ------- |
| NUM-PLAY-01 | Se muestra el encabezado, el selector de métodos, el formulario, los botones Ejecutar y Cargar ejemplo, la sección de resultados y el panel de comparación | Pasa   | `NUM-PLAY-01-a.png`, `NUM-PLAY-01-b.png`, `NUM-PLAY-01-c.png`                                           |         |
| NUM-PLAY-02 | Existe `dist/chuspanumeric.umd.js` y `#bundle-status` indica que el bundle UMD cargó correctamente                                                         | Pasa   | `NUM-PLAY-02.png`, `NUM-PLAY-02-ls.txt`, `NUM-PLAY-02-build.txt`                                        |         |
| NUM-PLAY-03 | El selector muestra los 7 métodos esperados                                                                                                                | Pasa   | `NUM-PLAY-03.png`                                                                                       |         |
| NUM-PLAY-04 | Newton-Raphson muestra su descripción y los campos `f(x)`, `f'(x)`, `x0`, tolerancia y máx. iteraciones                                                    | Pasa   | `NUM-PLAY-04.png`                                                                                       |         |
| NUM-PLAY-05 | Cargar ejemplo restaura `x^3 - x - 2`, 1, 2, 0,0001 y 50, muestra "Ejemplo cargado. Presiona Ejecutar." y deja la tabla limpia                             | Pasa   | `NUM-PLAY-05-a.png`, `NUM-PLAY-05-b.png`                                                                |         |
| NUM-PLAY-06 | Bisección devuelve 1.52142333984375 con JSON y tabla de iteraciones                                                                                        | Pasa   | `NUM-PLAY-06-a.png`, `NUM-PLAY-06-b.png`                                                                |         |
| NUM-PLAY-07 | Newton-Raphson devuelve 1.4142135623746899 con JSON y tabla. El campo Máx. iteraciones no se respeta: el JSON muestra `maxIter` 100                        | Pasa   | `NUM-PLAY-07-a.png`, `NUM-PLAY-07-b.png`, `NUM-PLAY-07-c.png`, `NUM-PLAY-07-d.png`, `NUM-PLAY-07-e.png` | #2104   |
| NUM-PLAY-08 | Eliminación Gaussiana procesa el JSON sin errores y devuelve [2, 3, -1]                                                                                    | Pasa   | `NUM-PLAY-08.png`                                                                                       |         |
| NUM-PLAY-09 | Se muestra `SyntaxError: Unexpected token '**'` y la tabla no conserva datos anteriores                                                                    | Pasa   | `NUM-PLAY-09.png`                                                                                       |         |
| NUM-PLAY-10 | Se muestra el error de análisis JSON y la tabla indica que no hay iteraciones                                                                              | Pasa   | `NUM-PLAY-10.png`                                                                                       |         |
| NUM-PLAY-11 | Con `a` vacío no hay error: el Playground usa `a = 0` y calcula la raíz                                                                                    | Pasa   | `NUM-PLAY-11-a.png`, `NUM-PLAY-11-b.png`                                                                |         |
| NUM-PLAY-12 | El resultado se muestra como JSON indentado y legible, sin `[object Object]`                                                                               | Pasa   | `NUM-PLAY-12-a.png`, `NUM-PLAY-12-b.png`, `NUM-PLAY-12-c.png`                                           |         |
| NUM-PLAY-13 | Horner devuelve 2 y la tabla muestra "El resultado no incluye una tabla de iteraciones."                                                                   | Pasa   | `NUM-PLAY-13.png`                                                                                       |         |
| NUM-PLAY-14 | `comparacion.js` carga con estado 200 OK, la consola no muestra errores y el panel de comparación se inicializa                                            | Pasa   | `NUM-PLAY-14-a.png`, `NUM-PLAY-14-b.png`                                                                |         |
| NUM-PLAY-15 | La comparación rechaza `alert(1)` con "Identificador no permitido: 'alert'." y no ejecuta código                                                           | Pasa   | `NUM-PLAY-15.png`                                                                                       |         |

## Resumen

- Pasan: 15
- Fallan: 0
- Bloqueados: 0

## Observaciones

- **NUM-PLAY-07:** el campo "Máx. iteraciones" se ignora. Con valor 2 en Bisección se hicieron 14 iteraciones y el JSON muestra `maxIter` 100. Con el valor por defecto 50 también aparece 100. Registrado como bug.
- **NUM-PLAY-05:** con Bisección, `a = 5` y `b = 2`, el error mostrado menciona "se esperaba un objeto de opciones" y no indica que el intervalo es inválido (`NUM-PLAY-05-a.png`).
- **NUM-PLAY-10:** el error se muestra como un stack trace con rutas locales.
- **NUM-PLAY-11:** el campo vacío se convierte en 0 sin aviso al usuario.

## Bugs abiertos

- #2104: el campo "Máx. iteraciones" se ignora y siempre se usa `maxIter` 100.
