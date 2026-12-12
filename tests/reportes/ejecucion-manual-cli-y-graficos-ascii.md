# Informe de ejecución: pruebas manuales de la CLI y gráficos ASCII

- **Issue:** #2021
- **Plan ejecutado:** `tests/casos/funcionales/manual-cli-y-graficos-ascii.md`
- **Responsable de ejecución:** Cristhofer Dylan Flores Mamani (@CR-cry)
- **Fecha de ejecución:** 2026-12-11
- **Sistema operativo:** Windows 11 Pro 10.0.26300 (x64), Git Bash
- **Versión de Node.js:** v22.23.2
- **Versión de npm:** 10.9.8
- **Commit SHA probado:** `443825b4bcddd5be10de3754f06626656d6d86b6` (rama `dev`)

## Resultados

| ID         | Resultado real                                                                                                                                                  | Estado (Pasa/Falla/Bloqueado) | Evidencia                                                                           | Bug (#) |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | ----------------------------------------------------------------------------------- | ------- |
| NUM-CLI-01 | Muestra la ayuda con los métodos `biseccion` y `newtonRaphson`, las opciones y los ejemplos. Código de salida `0`.                                              | Pasa                          | [NUM-CLI-01.txt](../manuales/evidencias/manual-cli-y-graficos-ascii/NUM-CLI-01.txt) | -       |
| NUM-CLI-02 | Sin argumentos muestra la ayuda. Código de salida `0`.                                                                                                          | Pasa                          | [NUM-CLI-02.txt](../manuales/evidencias/manual-cli-y-graficos-ascii/NUM-CLI-02.txt) | -       |
| NUM-CLI-03 | `resultado: 1.999969482421875`, 15 iteraciones detalladas, `convergio: true`. Código de salida `0`.                                                             | Pasa                          | [NUM-CLI-03.txt](../manuales/evidencias/manual-cli-y-graficos-ascii/NUM-CLI-03.txt) | -       |
| NUM-CLI-04 | `Error: Debe proporcionar --f, --a y --b.` Código de salida `1`.                                                                                                | Pasa                          | [NUM-CLI-04.txt](../manuales/evidencias/manual-cli-y-graficos-ascii/NUM-CLI-04.txt) | -       |
| NUM-CLI-05 | `Error: El parámetro --a debe ser un número válido.` No se muestra ningún resultado numérico. Código de salida `1`.                                             | Pasa                          | [NUM-CLI-05.txt](../manuales/evidencias/manual-cli-y-graficos-ascii/NUM-CLI-05.txt) | -       |
| NUM-CLI-06 | `resultado: 2.000000000026214`, 4 iteraciones detalladas, `convergio: true`. Código de salida `0`.                                                              | Pasa                          | [NUM-CLI-06.txt](../manuales/evidencias/manual-cli-y-graficos-ascii/NUM-CLI-06.txt) | -       |
| NUM-CLI-07 | `Error: Debe proporcionar --f, --df y --x0.` Código de salida `1`.                                                                                              | Pasa                          | [NUM-CLI-07.txt](../manuales/evidencias/manual-cli-y-graficos-ascii/NUM-CLI-07.txt) | -       |
| NUM-CLI-08 | Muestra el resultado JSON, el título `Gráfico ASCII de convergencia` y una tabla de 15 iteraciones con su error y barras `█`. Código de salida `0`.             | Pasa                          | [NUM-CLI-08.txt](../manuales/evidencias/manual-cli-y-graficos-ascii/NUM-CLI-08.txt) | -       |
| NUM-CLI-09 | `Método "metodoInexistente" no soportado.` y a continuación la ayuda. Código de salida `1`.                                                                     | Pasa                          | [NUM-CLI-09.txt](../manuales/evidencias/manual-cli-y-graficos-ascii/NUM-CLI-09.txt) | -       |
| NUM-CLI-10 | Muestra la ayuda; `diff` no encuentra diferencias con `--help`. Código de salida `0`.                                                                           | Pasa                          | [NUM-CLI-10.txt](../manuales/evidencias/manual-cli-y-graficos-ascii/NUM-CLI-10.txt) | -       |
| NUM-CLI-11 | `bin.chuspanumeric` apunta a `./src/cli/trazo-cli.js` y el archivo existe (ver observación 1).                                                                  | Pasa                          | [NUM-CLI-11.txt](../manuales/evidencias/manual-cli-y-graficos-ascii/NUM-CLI-11.txt) | -       |
| NUM-CLI-12 | La CLI consulta el registro de npm al iniciar; con respuesta HTTP 404 y con error de red muestra la ayuda igualmente. Código de salida `0` (ver observación 2). | Pasa                          | [NUM-CLI-12.txt](../manuales/evidencias/manual-cli-y-graficos-ascii/NUM-CLI-12.txt) | -       |

## Resumen

| Casos | Pasan | Fallan | Bloqueados |
| ----- | ----- | ------ | ---------- |
| 12    | 12    | 0      | 0          |

No hubo fallos confirmados, por lo que no se abrieron issues de bug.

## Contenido de la evidencia

Cada archivo incluye la fecha, el sistema operativo, las versiones de Node.js y npm, el commit probado, el comando ejecutado, la salida real de la consola (salida estándar y de error) y el código de salida.

## Observaciones

1. **NUM-CLI-11:** el plan cita la ruta `./src/cli/chuspanumeric-cli.js`, que no existe. En el commit probado, `package.json` ya declara `./src/cli/trazo-cli.js` (corregido en #1870), que sí existe, por lo que no se registra un fallo de configuración. El plan conserva la ruta anterior.
2. **NUM-CLI-12:**
   - El paquete `chuspanumeric` no está publicado en npm y el registro responde HTTP 404. Al no haber una versión publicada, la CLI no muestra ningún mensaje de versión y continúa. Por eso no se pudieron observar los mensajes "está actualizado" ni "Hay una nueva versión".
   - La consulta al iniciar se confirmó con `NODE_DEBUG=fetch`.
   - La falta de conexión se simuló dirigiendo la salida HTTPS a un proxy local inexistente (`ECONNREFUSED`), sin desconectar el equipo ni modificar el código. El aviso `UNDICI-EHPA` de esa salida lo emite Node.js por la simulación, no la CLI.
3. Ningún caso del plan usa el playground ni el bundle `dist/chuspanumeric.umd.js`, por lo que no se ejecutaron.
