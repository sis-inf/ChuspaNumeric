# Informe de ejecución: pruebas manuales de álgebra matricial y vectorial

- **Issue:** #2040
- **Plan ejecutado:** `tests/casos/funcionales/manual-algebra-matricial.md`
- **Ejecutor:** Ramírez David Moisés (@dr442918-sys)
- **Fecha:** 2026-12-11
- **Sistema operativo:** Windows 10 (MINGW64_NT-10.0-17763, Git Bash, x86_64)
- **Node:** v26.13.1
- **npm:** 11.20.0
- **Commit SHA probado:** 34533694353633425c2a35f80612501bc8565279

## Resultados

| ID | Resultado real | Estado (Pasa/Falla/Bloqueado) | Evidencia | Bug (#) |
|----|----------------|-------------------------------|-----------|---------|
| NUM-MAT-01 | `[[6,8],[10,12]]` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-01.txt` | - |
| NUM-MAT-02 | `[[58,64],[139,154]]` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-02.txt` | - |
| NUM-MAT-03 | `[[1,4],[2,5],[3,6]]` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-03.txt` | - |
| NUM-MAT-04 | `[[5]]` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-04.txt` | - |
| NUM-MAT-05 | `ErrorParametros: ChuspaNumeric.sumaMatrices: dimensiones incompatibles para suma: A es 2x2, B es 2x3. Ambas deben ser del mismo tamaño.` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-05.txt` | - |
| NUM-MAT-06 | `ErrorParametros: ChuspaNumeric.multiplicarMatrices: dimensiones incompatibles para multiplicación: A es 2x2, B es 3x2. Las columnas de A (2) deben igualar las filas de B (3).` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-06.txt` | - |
| NUM-MAT-07 | `18` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-07.txt` | - |
| NUM-MAT-08 | `0` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-08.txt` | - |
| NUM-MAT-09 | `ErrorParametros: ChuspaNumeric.determinanteSarrus: la matriz debe ser 3x3. Se recibieron 2 filas.` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-09.txt` | - |
| NUM-MAT-10 | `18` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-10.txt` | - |
| NUM-MAT-11 | `24` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-11.txt` | - |
| NUM-MAT-12 | `16.881943016134134` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-12.txt` | - |
| NUM-MAT-13 | `ErrorParametros: ChuspaNumeric.normaFrobenius: todos los elementos de la matriz deben ser números finitos.` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-13.txt` | - |
| NUM-MAT-14 | `3` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-14.txt` | - |
| NUM-MAT-15 | `2` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-15.txt` | - |
| NUM-MAT-16 | `ErrorParametros: ChuspaNumeric: todas las filas de 'A' deben tener la misma longitud (2). La fila 1 no cumple.` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-16.txt` | - |
| NUM-MAT-17 | `526.1588210797192` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-17.txt` | - |
| NUM-MAT-18 | `ErrorParametros: ChuspaNumeric.calcularNumeroCondicion: A e inversaA deben tener las mismas dimensiones, se recibió 2x2 y 3x3` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-18.txt` | - |
| NUM-MAT-19 | `32` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-19.txt` | - |
| NUM-MAT-20 | `0` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-20.txt` | - |
| NUM-MAT-21 | `ErrorParametros: ChuspaNumeric.algebraVectores: los vectores deben tener la misma dimensión. Se recibió 3 y 2.` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-21.txt` | - |
| NUM-MAT-22 | `[-3,6,-3]` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-22.txt` | - |
| NUM-MAT-23 | `[0,0,0]` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-23.txt` | - |
| NUM-MAT-24 | `ErrorParametros: ChuspaNumeric.algebraVectores: productoCruz solo está definido para vectores de dimensión 3.` | Pasa | `tests/manuales/evidencias/manual-algebra-matricial/NUM-MAT-24.txt` | - |

## Resumen

- Casos ejecutados: 24 de 24 definidos en el plan (NUM-MAT-01 a NUM-MAT-24).
- Pasan: 24. Fallan: 0. Bloqueados: 0.
- Bugs abiertos: ninguno.
- Nota: el issue #2040 menciona NUM-MAT-01 a NUM-MAT-25, pero el plan fusionado en `dev` solo define 24 casos (01 a 24). No existe el caso NUM-MAT-25, por lo que no se ejecutó.
- CLI, playground y bundle UMD quedan fuera del alcance, según el plan.

## Contenido de la evidencia

Cada archivo `NUM-MAT-XX.txt` de `tests/manuales/evidencias/manual-algebra-matricial/` contiene:

- Fecha y hora de ejecución, sistema operativo, versiones de Node y npm, y commit SHA probado.
- El comando exacto ejecutado (`node --input-type=module -e "..."`) con sus datos de entrada.
- La salida real de consola.
- El código de salida del proceso.

La evidencia se regeneró tras la revisión del PR para incluir el comando y el contexto de cada ejecución.
