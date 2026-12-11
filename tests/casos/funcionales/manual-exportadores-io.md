# Pruebas manuales — exportadores CSV, JSON y Markdown

Planificación de pruebas manuales para los módulos que formatean iteraciones y resultados de ChuspaNumeric
para reportes. Basada en el comportamiento de `dev` de `src/io/exportar_csv.js`, `src/io/exportar_json.js`,
`src/io/exportar_markdown.js` y `src/utils/tabla_resultado.js`.

## Objetivo y alcance

**Cubre:**

- `exportarCSV(tabla, opciones)` y `exportarCSVArchivo(tabla, ruta, opciones)` de `src/io/exportar_csv.js`:
  cabecera tomada de las claves de la primera fila, opciones `separador` (`,`), `encabezado` (`true`) y
  `precision` (`6`), celdas vacías para `null`/`undefined` y escape con comillas dobles.
- `exportarJSON(resultado, metadatos)` y `exportarJSONArchivo(resultado, metadatos, ruta)` de
  `src/io/exportar_json.js`: campos `timestamp`, `metodo`, `parametros`, `resultado` e `iteraciones`.
- `exportarMarkdown(resultado, opciones)` de `src/io/exportar_markdown.js`: reporte con título, información
  general, parámetros, resultado, mensaje y tabla de iteraciones.
- `formatearTablaIteraciones(tabla, opciones)` de `src/utils/tabla_resultado.js`: tabla de texto alineada con
  `anchoColumna` (`12`), `precision` (`6`) y `cabecera` (`true`).
- Exportación de un resultado con iteraciones, tabla sin iteraciones (método directo), valores `null`/`NaN`,
  precisión decimal y validación de cabeceras y separadores.

**Queda fuera de esta suite:**

- La CLI `node src/cli/trazo-cli.js`: en `dev` no tiene ninguna opción de exportación (solo `--help` y
  `--grafico`); se usa únicamente como comprobación del entorno.
- El playground `playground/index.html`: carga `../dist/chuspanumeric.umd.js` pero no llama a los exportadores.
- Solo `exportarMarkdown` se reexporta desde `src/index.js`; `exportarCSV`, `exportarJSON` y
  `formatearTablaIteraciones` se importan directamente desde su archivo en `src/`.
- Rendimiento con tablas grandes, compatibilidad con Deno y codificaciones distintas de UTF-8.

## Entorno y precondiciones

- Node.js 18 o superior (`node -v`).
- `npm install` ejecutado en la raíz del repositorio, sobre la rama `dev` actualizada; anotar el commit probado
  con `git rev-parse --short HEAD`.
- CLI disponible: `node src/cli/trazo-cli.js --help` muestra la ayuda sin errores.
- Navegador moderno para `playground/index.html`. Verificar el estado del bundle UMD: `dist/` no está en el
  repositorio, así que `ls dist/chuspanumeric.umd.js` falla hasta ejecutar `npm run build`, que lo genera.
- Todos los comandos se ejecutan desde la raíz del repositorio con
  `node --input-type=module -e '<código>'`. El código usa comillas dobles de JavaScript dentro de comillas
  simples de la shell, para copiarlo tal cual en `bash`.
- Los casos que escriben archivos usan `/tmp/num-io.csv` y `/tmp/num-io.json`; borrarlos antes de empezar
  con `rm -f /tmp/num-io.csv /tmp/num-io.json`.

## Casos de prueba

### NUM-IO-01

- **Tipo:** Válido
- **Escenario:** exportar a CSV una tabla con iteraciones, con las opciones por defecto.
- **Datos de entrada concretos:** `[{ iteracion: 1, x: 1.5, error: 0.5 }, { iteracion: 2, x: 2.25, error: 0.333333333 }]`
- **Pasos de ejecución:**
  1. Ejecutar:
     `node --input-type=module -e 'import { exportarCSV } from "./src/io/exportar_csv.js"; console.log(JSON.stringify(exportarCSV([{ iteracion: 1, x: 1.5, error: 0.5 }, { iteracion: 2, x: 2.25, error: 0.333333333 }])));'`
  2. Comparar la salida con el resultado esperado.
- **Resultado esperado verificable:** la salida es exactamente
  `"iteracion,x,error\n1,1.5,0.5\n2,2.25,0.333333"` (cabecera con las claves de la primera fila, filas
  separadas por `\n`, sin salto de línea final y `0.333333333` redondeado a 6 decimales).

### NUM-IO-02

- **Tipo:** Válido
- **Escenario:** exportar a JSON un resultado con metadatos e iteraciones.
- **Datos de entrada concretos:** resultado `2`; metadatos
  `{ metodo: "biseccion", parametros: { a: 0, b: 3 }, iteraciones: [{ n: 1, c: 1.5 }, { n: 2, c: 2.25 }] }`
- **Pasos de ejecución:**
  1. Ejecutar:
     `node --input-type=module -e 'import { exportarJSON } from "./src/io/exportar_json.js"; const j = exportarJSON(2, { metodo: "biseccion", parametros: { a: 0, b: 3 }, iteraciones: [{ n: 1, c: 1.5 }, { n: 2, c: 2.25 }] }); console.log(Object.keys(j).join(",")); console.log(j.metodo, JSON.stringify(j.parametros), j.resultado, j.iteraciones.length); console.log(!Number.isNaN(Date.parse(j.timestamp)));'`
  2. Revisar las tres líneas de salida.
- **Resultado esperado verificable:** línea 1: `timestamp,metodo,parametros,resultado,iteraciones`;
  línea 2: `biseccion {"a":0,"b":3} 2 2`; línea 3: `true` (el `timestamp` es una fecha ISO 8601 válida).

### NUM-IO-03

- **Tipo:** Válido
- **Escenario:** exportar a Markdown el resultado real de una bisección con iteraciones.
- **Datos de entrada concretos:** `biseccion({ f: (x) => x ** 2 - 4, a: 0, b: 3 })` importado desde `src/index.js`.
- **Pasos de ejecución:**
  1. Ejecutar:
     `node --input-type=module -e 'import { biseccion, exportarMarkdown } from "./src/index.js"; const r = biseccion({ f: (x) => x ** 2 - 4, a: 0, b: 3 }); const md = exportarMarkdown(r); const l = md.split("\n"); console.log(l[0]); console.log(l.includes("| n | a | b | c | fa | fb | fc | error |")); console.log(l.includes("| **Iteraciones realizadas** | " + r.iteraciones.length + " |")); console.log(l.includes("| **Convergió** | ✅ Sí |"));'`
  2. Revisar las cuatro líneas de salida.
- **Resultado esperado verificable:** línea 1: `# Reporte — biseccion`; las líneas 2, 3 y 4 son `true` (cabecera
  con las columnas de las iteraciones, número de iteraciones igual a `r.iteraciones.length` y convergencia
  marcada como `✅ Sí`).

### NUM-IO-04

- **Tipo:** Borde
- **Escenario:** tabla sin iteraciones (método directo) en los tres exportadores.
- **Datos de entrada concretos:** resultado
  `{ resultado: [1, 2], iteraciones: [], convergio: true, mensaje: "Solución directa", meta: { metodo: "gauss" } }`
- **Pasos de ejecución:**
  1. Ejecutar:
     `node --input-type=module -e 'import { exportarMarkdown } from "./src/io/exportar_markdown.js"; console.log(exportarMarkdown({ resultado: [1, 2], iteraciones: [], convergio: true, mensaje: "Solución directa", meta: { metodo: "gauss" } }));'`
  2. Ejecutar:
     `node --input-type=module -e 'import { exportarCSV } from "./src/io/exportar_csv.js"; import { exportarJSON } from "./src/io/exportar_json.js"; console.log(JSON.stringify(exportarCSV([]))); console.log(JSON.stringify(exportarJSON([1, 2], { metodo: "gauss", iteraciones: [] }).iteraciones));'`
- **Resultado esperado verificable:** paso 1: el reporte contiene `| **Iteraciones realizadas** | 0 |`, las
  líneas `- x[0] = 1.0000000000` y `- x[1] = 2.0000000000`, `> Solución directa` y, bajo
  `## Tabla de iteraciones`, el texto `_No hay iteraciones registradas._`. Paso 2: línea 1 `""` (CSV vacío
  para una tabla vacía) y línea 2 `[]` (un arreglo vacío se conserva y no se convierte en `null`).

### NUM-IO-05

- **Tipo:** Borde
- **Escenario:** valores `null`, `undefined` y `NaN` en CSV.
- **Datos de entrada concretos:** `[{ x: null, y: undefined, z: NaN }]`
- **Pasos de ejecución:**
  1. Ejecutar:
     `node --input-type=module -e 'import { exportarCSV } from "./src/io/exportar_csv.js"; console.log(JSON.stringify(exportarCSV([{ x: null, y: undefined, z: NaN }])));'`
- **Resultado esperado verificable:** la salida es exactamente `"x,y,z\n,,NaN"` (`null` y `undefined` quedan
  como celdas vacías y `NaN` se escribe como texto `NaN`).

### NUM-IO-06

- **Tipo:** Borde
- **Escenario:** valores `null` y `NaN` en Markdown y en JSON serializado.
- **Datos de entrada concretos:** iteraciones `[{ n: 1, x: null, error: NaN }]`; resultado JSON `NaN`.
- **Pasos de ejecución:**
  1. Ejecutar:
     `node --input-type=module -e 'import { exportarMarkdown } from "./src/io/exportar_markdown.js"; const l = exportarMarkdown({ resultado: null, iteraciones: [{ n: 1, x: null, error: NaN }] }).split("\n"); console.log(l.includes("| 1.000000 | — | NaN |")); console.log(l.includes("—"));'`
  2. Ejecutar:
     `node --input-type=module -e 'import { exportarJSON } from "./src/io/exportar_json.js"; console.log(JSON.stringify(exportarJSON(NaN)));'`
- **Resultado esperado verificable:** paso 1: dos líneas `true` (en la tabla `null` se muestra como `—` y `NaN`
  como `NaN`; el resultado `null` se muestra como `—`). Paso 2: la salida contiene `"resultado":null`,
  `"metodo":null`, `"parametros":{}` e `"iteraciones":null` (`JSON.stringify` convierte `NaN` en `null`).

### NUM-IO-07

- **Tipo:** Válido
- **Escenario:** precisión decimal en CSV con la opción `precision`.
- **Datos de entrada concretos:** `[{ x: 3.14159265, y: 2.5, z: 1.0000001 }]` con `precision` `2` y con el valor
  por defecto (`6`).
- **Pasos de ejecución:**
  1. Ejecutar:
     `node --input-type=module -e 'import { exportarCSV } from "./src/io/exportar_csv.js"; const t = [{ x: 3.14159265, y: 2.5, z: 1.0000001 }]; console.log(JSON.stringify(exportarCSV(t, { precision: 2 }))); console.log(JSON.stringify(exportarCSV(t)));'`
- **Resultado esperado verificable:** línea 1: `"x,y,z\n3.14,2.5,1"`; línea 2: `"x,y,z\n3.141593,2.5,1"`. El CSV
  redondea pero no completa con ceros (`2.5` no pasa a `2.50` y `1.0000001` queda en `1`).

### NUM-IO-08

- **Tipo:** Válido
- **Escenario:** precisión decimal fija en Markdown y en la tabla de texto.
- **Datos de entrada concretos:** iteraciones `[{ n: 1, x: 1.5 }]`; `formatearTablaIteraciones` con
  `{ anchoColumna: 8, precision: 2 }`.
- **Pasos de ejecución:**
  1. Ejecutar:
     `node --input-type=module -e 'import { exportarMarkdown } from "./src/io/exportar_markdown.js"; const l = exportarMarkdown({ resultado: 2, iteraciones: [{ n: 1, x: 1.5 }] }).split("\n"); console.log(l.includes("| 1.000000 | 1.500000 |")); console.log(l.includes("2.0000000000"));'`
  2. Ejecutar:
     `node --input-type=module -e 'import { formatearTablaIteraciones } from "./src/utils/tabla_resultado.js"; console.log(JSON.stringify(formatearTablaIteraciones([{ n: 1, x: 1.5 }], { anchoColumna: 8, precision: 2 })));'`
- **Resultado esperado verificable:** paso 1: dos líneas `true` (las celdas de la tabla siempre llevan 6
  decimales y el resultado numérico 10). Paso 2: la salida es exactamente `"n        x       \n    1.00     1.50"`
  (cabeceras alineadas a la izquierda con ancho 8, números alineados a la derecha con 2 decimales y columnas
  separadas por un espacio).

### NUM-IO-09

- **Tipo:** Válido
- **Escenario:** cabeceras y separadores de CSV: separador `;`, escape de comillas y CSV sin encabezado.
- **Datos de entrada concretos:** `[{ nombre: "a;b", nota: "x,y", cita: "dijo \"hola\"" }]` con
  `{ separador: ";" }` y con `{ encabezado: false }`.
- **Pasos de ejecución:**
  1. Ejecutar:
     `node --input-type=module -e 'import { exportarCSV } from "./src/io/exportar_csv.js"; const t = [{ nombre: "a;b", nota: "x,y", cita: "dijo \"hola\"" }]; console.log(exportarCSV(t, { separador: ";" })); console.log("---"); console.log(exportarCSV(t, { encabezado: false }));'`
- **Resultado esperado verificable:** la salida tiene exactamente estas cuatro líneas:
  `nombre;nota;cita`, `"a;b";x,y;"dijo ""hola"""`, `---` y `a;b,"x,y","dijo ""hola"""`. Solo se encierra entre
  comillas el texto que contiene el separador en uso o comillas, y las comillas internas se duplican; con
  `encabezado: false` no hay fila de cabecera.

### NUM-IO-10

- **Tipo:** Válido
- **Escenario:** cabecera y separador de la tabla Markdown y título por defecto.
- **Datos de entrada concretos:** `{ resultado: 2, iteraciones: [{ n: 1, x: 1.5 }] }` sin `meta` ni `opciones`, y
  luego con `{ titulo: "Mi reporte" }`.
- **Pasos de ejecución:**
  1. Ejecutar:
     `node --input-type=module -e 'import { exportarMarkdown } from "./src/io/exportar_markdown.js"; const r = { resultado: 2, iteraciones: [{ n: 1, x: 1.5 }] }; const l = exportarMarkdown(r).split("\n"); console.log(l[0]); console.log(l.includes("| n | x |"), l.includes("| --- | --- |"), l.includes("| **Tiempo de ejecución** | 0.000 ms |")); console.log(exportarMarkdown(r, { titulo: "Mi reporte" }).split("\n")[0]);'`
- **Resultado esperado verificable:** línea 1: `# Reporte — método`; línea 2: `true true true`; línea 3:
  `# Mi reporte`.

### NUM-IO-11

- **Tipo:** Válido
- **Escenario:** escritura de archivos CSV y JSON.
- **Datos de entrada concretos:** tabla `[{ x: 1, y: 2 }]` hacia `/tmp/num-io.csv` con `{ separador: ";" }`;
  resultado `2` con `{ metodo: "biseccion" }` hacia `/tmp/num-io.json`.
- **Pasos de ejecución:**
  1. Ejecutar:
     `node --input-type=module -e 'import { exportarCSVArchivo } from "./src/io/exportar_csv.js"; import { exportarJSONArchivo } from "./src/io/exportar_json.js"; exportarCSVArchivo([{ x: 1, y: 2 }], "/tmp/num-io.csv", { separador: ";" }); exportarJSONArchivo(2, { metodo: "biseccion" }, "/tmp/num-io.json");'`
  2. Ejecutar `cat /tmp/num-io.csv`.
  3. Ejecutar `cat /tmp/num-io.json`.
- **Resultado esperado verificable:** paso 1 sin salida ni error. Paso 2: `x;y` y `1;2`. Paso 3: JSON con
  sangría de 2 espacios y los campos `"timestamp"`, `"metodo": "biseccion"`, `"parametros": {}`,
  `"resultado": 2` e `"iteraciones": null`, en ese orden.

### NUM-IO-12

- **Tipo:** Inválido
- **Escenario:** ruta de archivo vacía en CSV y JSON.
- **Datos de entrada concretos:** ruta `""` en `exportarCSVArchivo` y en `exportarJSONArchivo`.
- **Pasos de ejecución:**
  1. Ejecutar:
     `node --input-type=module -e 'import { exportarCSVArchivo } from "./src/io/exportar_csv.js"; import { exportarJSONArchivo } from "./src/io/exportar_json.js"; try { exportarCSVArchivo([{ x: 1 }], ""); } catch (e) { console.log(e.message); } try { exportarJSONArchivo(2, {}, ""); } catch (e) { console.log(e.message); }'`
- **Resultado esperado verificable:** dos líneas: `La ruta del archivo CSV debe ser una cadena no vacía` y
  `La ruta del archivo JSON debe ser una cadena no vacía`. No se crea ningún archivo.

### NUM-IO-13

- **Tipo:** Inválido
- **Escenario:** entradas que no son tabla ni resultado válido.
- **Datos de entrada concretos:** `exportarMarkdown(null)`, `exportarCSV(null)` y `formatearTablaIteraciones("texto")`.
- **Pasos de ejecución:**
  1. Ejecutar:
     `node --input-type=module -e 'import { exportarMarkdown } from "./src/io/exportar_markdown.js"; import { exportarCSV } from "./src/io/exportar_csv.js"; import { formatearTablaIteraciones } from "./src/utils/tabla_resultado.js"; try { exportarMarkdown(null); } catch (e) { console.log(e.message); } console.log(JSON.stringify(exportarCSV(null)), JSON.stringify(formatearTablaIteraciones("texto")));'`
- **Resultado esperado verificable:** línea 1:
  `exportarMarkdown: resultado debe ser un objeto válido de ChuspaNumeric.`; línea 2: `"" ""` (CSV y tabla de
  texto devuelven cadena vacía en lugar de lanzar un error).

## Plantilla de registro de resultados

Copiar en el informe de ejecución y completar una fila por caso.

| ID | Resultado real | Estado (Pasa/Falla/Bloqueado) | Evidencia | Bug (#) |
|---|---|---|---|---|
| NUM-IO-01 | | | | |
| NUM-IO-02 | | | | |
| NUM-IO-03 | | | | |
| NUM-IO-04 | | | | |
| NUM-IO-05 | | | | |
| NUM-IO-06 | | | | |
| NUM-IO-07 | | | | |
| NUM-IO-08 | | | | |
| NUM-IO-09 | | | | |
| NUM-IO-10 | | | | |
| NUM-IO-11 | | | | |
| NUM-IO-12 | | | | |
| NUM-IO-13 | | | | |
