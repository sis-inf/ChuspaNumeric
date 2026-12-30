# Informe de ejecución: pruebas manuales de exportadores CSV, JSON y Markdown

- **Issue:** #2060
- **Plan ejecutado:** `tests/casos/funcionales/manual-exportadores-io.md`
- **Ejecutor:** @Shadogshow
- **Fecha:** 2026-12-11
- **Sistema operativo:** Linux Mint 22.3 (Linux 7.0.0-44-generic, x86_64)
- **Node:** v22.24.0
- **npm:** 10.9.9
- **Commit SHA probado:** 443825b4bcddd5be10de3754f06626656d6d86b6

## Resultados

| ID        | Resultado real                                                                                                                                                                                    | Estado (Pasa/Falla/Bloqueado) | Evidencia                                                        | Bug (#) |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | ---------------------------------------------------------------- | ------- |
| NUM-IO-01 | `"iteracion,x,error\n1,1.5,0.5\n2,2.25,0.333333"`                                                                                                                                                 | Pasa                          | `tests/manuales/evidencias/manual-exportadores-io/NUM-IO-01.txt` | -       |
| NUM-IO-02 | `timestamp,metodo,parametros,resultado,iteraciones` / `biseccion {"a":0,"b":3} 2 2` / `true`                                                                                                      | Pasa                          | `tests/manuales/evidencias/manual-exportadores-io/NUM-IO-02.txt` | -       |
| NUM-IO-03 | `# Reporte — biseccion` / `true` / `true` / `true`                                                                                                                                                | Pasa                          | `tests/manuales/evidencias/manual-exportadores-io/NUM-IO-03.txt` | -       |
| NUM-IO-04 | Paso 1: reporte con `\| **Iteraciones realizadas** \| 0 \|`, `- x[0] = 1.0000000000`, `- x[1] = 2.0000000000`, `> Solución directa` y `_No hay iteraciones registradas._`. Paso 2: `""` / `[]`    | Pasa                          | `tests/manuales/evidencias/manual-exportadores-io/NUM-IO-04.txt` | -       |
| NUM-IO-05 | `"x,y,z\n,,NaN"`                                                                                                                                                                                  | Pasa                          | `tests/manuales/evidencias/manual-exportadores-io/NUM-IO-05.txt` | -       |
| NUM-IO-06 | Paso 1: `true` / `true`. Paso 2: `{"timestamp":"…","metodo":null,"parametros":{},"resultado":null,"iteraciones":null}`                                                                            | Pasa                          | `tests/manuales/evidencias/manual-exportadores-io/NUM-IO-06.txt` | -       |
| NUM-IO-07 | `"x,y,z\n3.14,2.5,1"` / `"x,y,z\n3.141593,2.5,1"`                                                                                                                                                 | Pasa                          | `tests/manuales/evidencias/manual-exportadores-io/NUM-IO-07.txt` | -       |
| NUM-IO-08 | Paso 1: `true` / `true`. Paso 2: `"n        x       \n    1.00     1.50"`                                                                                                                         | Pasa                          | `tests/manuales/evidencias/manual-exportadores-io/NUM-IO-08.txt` | -       |
| NUM-IO-09 | `nombre;nota;cita` / `"a;b";x,y;"dijo ""hola"""` / `---` / `a;b,"x,y","dijo ""hola"""`                                                                                                            | Pasa                          | `tests/manuales/evidencias/manual-exportadores-io/NUM-IO-09.txt` | -       |
| NUM-IO-10 | `# Reporte — método` / `true true true` / `# Mi reporte`                                                                                                                                          | Pasa                          | `tests/manuales/evidencias/manual-exportadores-io/NUM-IO-10.txt` | -       |
| NUM-IO-11 | Paso 1 sin salida. Paso 2: `x;y` / `1;2`. Paso 3: JSON con sangría de 2 espacios y `timestamp`, `"metodo": "biseccion"`, `"parametros": {}`, `"resultado": 2`, `"iteraciones": null` en ese orden | Pasa                          | `tests/manuales/evidencias/manual-exportadores-io/NUM-IO-11.txt` | -       |
| NUM-IO-12 | `La ruta del archivo CSV debe ser una cadena no vacía` / `La ruta del archivo JSON debe ser una cadena no vacía`                                                                                  | Pasa                          | `tests/manuales/evidencias/manual-exportadores-io/NUM-IO-12.txt` | -       |
| NUM-IO-13 | `exportarMarkdown: resultado debe ser un objeto válido de ChuspaNumeric.` / `"" ""`                                                                                                               | Pasa                          | `tests/manuales/evidencias/manual-exportadores-io/NUM-IO-13.txt` | -       |

## Resumen

- Casos ejecutados: 13 de 13 (NUM-IO-01 a NUM-IO-13).
- Pasan: 13. Fallan: 0. Bloqueados: 0.
- Bugs abiertos: ninguno.
- Precondiciones: `npm install` sin errores y `node src/cli/trazo-cli.js --help` muestra la ayuda. Antes de empezar se borraron `/tmp/num-io.csv` y `/tmp/num-io.json`.
- Cada evidencia contiene los comandos ejecutados, copiados del plan, seguidos de su salida real.
- Los valores de `timestamp` cambian en cada ejecución; en NUM-IO-02 se comprueba que sea una fecha ISO 8601 válida.
- Playground y CLI quedan fuera del alcance, según el plan.
