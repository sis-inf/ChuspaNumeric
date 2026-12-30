# Informe de ejecución: pruebas manuales de ecuaciones no lineales

- **Issue:** #2058
- **Plan ejecutado:** `tests/casos/funcionales/manual-no-lineales.md`
- **Ejecutor:** @Shadogshow
- **Fecha:** 2026-12-11
- **Sistema operativo:** Linux Mint 22.3 (Linux 7.0.0-44-generic, x86_64)
- **Node:** v22.24.0
- **npm:** 10.9.9
- **Navegador:** Mozilla Firefox 162.0 (modo headless, ventana de 1280 × 900)
- **Commit SHA probado:** 443825b4bcddd5be10de3754f06626656d6d86b6
- **Interfaces utilizadas:** API de JavaScript, CLI (`src/cli/trazo-cli.js`), Playground (`playground/index.html`) y comparador de métodos (panel "Comparación lado a lado" del Playground)

## Resultados

| ID        | Resultado real                                                                                                                                                                                         | Estado (Pasa/Falla/Bloqueado) | Evidencia                                                    | Bug (#) |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------- | ------------------------------------------------------------ | ------- |
| NUM-NL-01 | API, CLI y Playground: `resultado: 1.999999761581421`, `convergio: true`, 22 iteraciones. Error absoluto `2.38e-7`, residuo `9.54e-7`                                                                  | Pasa                          | `tests/manuales/evidencias/manual-no-lineales/NUM-NL-01.txt` | -       |
| NUM-NL-02 | API: `ErrorParametros: ... f(a) · f(b) >= 0 ...`. CLI: el mismo mensaje con código de salida 1. Playground: rechaza la entrada y muestra la traza de `ErrorParametros` sin mensaje (ver observaciones) | Pasa                          | `tests/manuales/evidencias/manual-no-lineales/NUM-NL-02.txt` | -       |
| NUM-NL-03 | API y CLI: `resultado: 1.5`, `convergio: false`, 1 iteración. Playground con "Máx. iteraciones" = 1: `resultado: 1.4142141342163086`, `convergio: true`, 20 iteraciones                                | Falla                         | `tests/manuales/evidencias/manual-no-lineales/NUM-NL-03.txt` | #2077   |
| NUM-NL-04 | API: `resultado: 1.4142134998513232`, `convergio: true`, 9 iteraciones. Error absoluto `6.25e-8`, residuo `1.77e-7`. Comparador: `1.4142135`, 9 iteraciones, convergió "Sí"                            | Pasa                          | `tests/manuales/evidencias/manual-no-lineales/NUM-NL-04.txt` | -       |
| NUM-NL-05 | `ErrorConvergencia: ... se alcanzó el máximo de iteraciones (1) sin lograr la convergencia.`                                                                                                           | Pasa                          | `tests/manuales/evidencias/manual-no-lineales/NUM-NL-05.txt` | -       |
| NUM-NL-06 | API, CLI y Playground: `resultado: 1.4142135623730951`, `convergio: true`, 5 iteraciones. Error absoluto `0`, residuo `4.44e-16`                                                                       | Pasa                          | `tests/manuales/evidencias/manual-no-lineales/NUM-NL-06.txt` | -       |
| NUM-NL-07 | API: `ErrorDominio: ... la derivada es cero en x = 0.` CLI: el mismo mensaje con código de salida 1. Playground: traza de `ErrorParametros` sin mensaje                                                | Falla                         | `tests/manuales/evidencias/manual-no-lineales/NUM-NL-07.txt` | #2078   |
| NUM-NL-08 | `ErrorParametros: ChuspaNumeric: 'tolerancia' debe ser un número finito mayor a cero. Se recibió: 0.`                                                                                                  | Pasa                          | `tests/manuales/evidencias/manual-no-lineales/NUM-NL-08.txt` | -       |
| NUM-NL-09 | API y Playground: `resultado: 1.4142135623730954`, `convergio: true`, 6 iteraciones. Error absoluto `2.22e-16`, residuo `8.88e-16`. Comparador: `1.414213562`, 6 iteraciones, convergió "Sí"           | Pasa                          | `tests/manuales/evidencias/manual-no-lineales/NUM-NL-09.txt` | -       |
| NUM-NL-10 | API: `ErrorDominio: ChuspaNumeric.secante: división por cero en la iteración 1.` Playground: traza de `ErrorParametros` sin mensaje                                                                    | Falla                         | `tests/manuales/evidencias/manual-no-lineales/NUM-NL-10.txt` | #2078   |
| NUM-NL-11 | `resultado: 0.7390848229131413`, `convergio: true`, 34 iteraciones. Error absoluto `3.10e-7`, residuo de cos(x) - x `5.19e-7`                                                                          | Pasa                          | `tests/manuales/evidencias/manual-no-lineales/NUM-NL-11.txt` | -       |
| NUM-NL-12 | `ErrorConvergencia: Se alcanzó el máximo de iteraciones (5) sin lograr la convergencia.`                                                                                                               | Pasa                          | `tests/manuales/evidencias/manual-no-lineales/NUM-NL-12.txt` | -       |
| NUM-NL-13 | `resultado: 1.4142135623730951`, `convergio: true`, 2 iteraciones. Error absoluto `0`, residuo `4.44e-16`                                                                                              | Pasa                          | `tests/manuales/evidencias/manual-no-lineales/NUM-NL-13.txt` | -       |
| NUM-NL-14 | `ErrorDominio: ChuspaNumeric.muller: La parábola tiene discriminante negativo en la iteración 1.`                                                                                                      | Pasa                          | `tests/manuales/evidencias/manual-no-lineales/NUM-NL-14.txt` | -       |
| NUM-NL-15 | `resultado: 1.414213562373095`, `convergio: true`, 3 iteraciones. Error absoluto `2.22e-16`, residuo `4.44e-16`                                                                                        | Pasa                          | `tests/manuales/evidencias/manual-no-lineales/NUM-NL-15.txt` | -       |
| NUM-NL-16 | `ErrorDominio: ChuspaNumeric.halley: el denominador de la actualización es cero en x = 0.`                                                                                                             | Pasa                          | `tests/manuales/evidencias/manual-no-lineales/NUM-NL-16.txt` | -       |
| NUM-NL-17 | `resultado: [-1,0,1]`, `convergio: true`, `mensaje: "Se encontraron 3 raíz(es) en el intervalo [-2, 2]."`, sin duplicados                                                                              | Pasa                          | `tests/manuales/evidencias/manual-no-lineales/NUM-NL-17.txt` | -       |
| NUM-NL-18 | `ErrorParametros: ChuspaNumeric.buscarTodasLasRaices: 'paso' debe ser un número finito mayor a cero. Se recibió: 0 (number).`                                                                          | Pasa                          | `tests/manuales/evidencias/manual-no-lineales/NUM-NL-18.txt` | -       |

## Resumen

- Casos ejecutados: 18 de 18 (NUM-NL-01 a NUM-NL-18).
- Pasan: 15. Fallan: 3 (NUM-NL-03, NUM-NL-07 y NUM-NL-10). Bloqueados: 0.
- Los 18 casos pasan mediante la API, y los 5 casos de la CLI (01, 02, 03, 06 y 07) también pasan. Los 3 fallos aparecen solo en el Playground.
- Bugs abiertos: #2077 (Playground ignora "Máx. iteraciones") y #2078 (Playground muestra el error del intento alternativo y, en Firefox, solo la traza).
- Precondiciones: `npm install` sin errores, `npm run build` generó `dist/chuspanumeric.umd.js` y `node src/cli/trazo-cli.js --help` muestra la ayuda. Al abrir el Playground aparece "Bundle UMD cargado correctamente desde ../dist/chuspanumeric.umd.js." y se carga el panel de comparación.
- Cada evidencia `.txt` contiene los comandos ejecutados seguidos de su salida real y, cuando aplica, los campos usados en el Playground o el comparador y el texto que mostraron. Las capturas `.png` tienen el mismo identificador de caso.
- El error absoluto y el residuo se calcularon respecto a 2, √2 (`Math.SQRT2`) o 0.7390851332151607, según el caso. En todos los casos válidos son menores o iguales a `1e-5`.
- Los valores de `tiempo_ms` cambian en cada ejecución.

## Observaciones

- **NUM-NL-03 en el Playground:** el campo "Máx. iteraciones" se ignora. Con valor 1, la bisección hace 20 iteraciones y devuelve `convergio: true`. El formulario envía `maxIteraciones`, pero la firma de la librería espera `maxIter`, así que se usa el valor por defecto (100). El comparador sí respeta su campo "Máx. iteraciones".
- **NUM-NL-07 y NUM-NL-10 en el Playground:** la API lanza `ErrorDominio`, pero el Playground muestra `ErrorParametros`. `callWithFallbacks` captura el error del primer intento (objeto de opciones) y prueba la firma posicional, que falla con otro error (`'f' debe ser una función` en Newton-Raphson y `se esperaba un objeto de opciones` en Secante). Al final se muestra ese segundo error y se pierde el original.
- **Mensajes de error en Firefox:** el panel "Resultado" muestra `error.stack`, que en Firefox no incluye el nombre ni el mensaje del error, solo la traza. En NUM-NL-02 el tipo de error coincide con el esperado (`ErrorParametros`) y la entrada se rechaza, pero el motivo no se ve. Por eso el caso se marca como Pasa, con esta observación.
- **NUM-NL-04:** la descripción del caso indica f(x) = x² - 4 en [1, 4], pero los datos de entrada concretos usan `x * x - 2` en [1, 2] y el resultado esperado es 1.414213562. Se ejecutaron los datos de entrada concretos.
- **NUM-NL-03 en el Playground:** el plan limita este caso a las interfaces que permiten configurar `maxIter`. Se incluyó el Playground porque su formulario muestra el campo "Máx. iteraciones".
- **Comparador:** necesita dos métodos distintos. NUM-NL-04 se comparó contra Bisección y NUM-NL-09 contra Falsa posición, con f(x) = x^2-2, a / x0 = 1, b / x1 = 2, tolerancia 0.000001 y máximo de 100 iteraciones.
- Falsa posición, punto fijo, Müller, Halley y búsqueda de raíces no tienen CLI ni Playground, según la tabla de interfaces del plan. Se ejecutaron solo mediante la API.
