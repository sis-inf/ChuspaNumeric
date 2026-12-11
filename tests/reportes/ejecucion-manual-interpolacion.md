# Informe de ejecución: pruebas manuales de interpolación y splines

- **Issue:** #2043
- **Plan ejecutado:** `tests/casos/funcionales/manual-interpolacion.md`
- **Ejecutor:** Ramírez David Moisés (@dr442918-sys)
- **Fecha:** 2026-12-11
- **Sistema operativo:** Windows 10 (MINGW64_NT-10.0-17763, Git Bash, x86_64)
- **Node:** v26.13.1
- **npm:** 11.20.0
- **Commit SHA probado:** 34533694353633425c2a35f80612501bc8565279

## Resultados

| ID | Resultado real | Estado (Pasa/Falla/Bloqueado) | Evidencia | Bug (#) |
|----|----------------|-------------------------------|-----------|---------|
| NUM-ITP-01 | `2` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-01.txt` | - |
| NUM-ITP-02 | `4` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-02.txt` | - |
| NUM-ITP-03 | `10` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-03.txt` | - |
| NUM-ITP-04 | `ErrorParametros: x0 y x1 no pueden ser iguales` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-04.txt` | - |
| NUM-ITP-05 | `1` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-05.txt` | - |
| NUM-ITP-06 | `2.25` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-06.txt` | - |
| NUM-ITP-07 | `9` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-07.txt` | - |
| NUM-ITP-08 | `ErrorParametros: ChuspaNumeric.lagrange: puntos[1] y puntos[2] tienen el mismo valor de xi (1).` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-08.txt` | - |
| NUM-ITP-09 | `ErrorParametros: ChuspaNumeric.lagrange: 'puntos' debe ser un array con al menos dos pares [xi, yi].` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-09.txt` | - |
| NUM-ITP-10 | `1` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-10.txt` | - |
| NUM-ITP-11 | `15.625000000000002` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-11.txt` | - |
| NUM-ITP-12 | `ErrorParametros: ChuspaNumeric.lagrangeBaricentrica: 'valores' debe ser un array de la misma longitud que 'nodos' (esperado: arreglo de longitud 3, recibido: arreglo (longitud 2)).` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-12.txt` | - |
| NUM-ITP-13 | `1` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-13.txt` | - |
| NUM-ITP-14 | `15.625` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-14.txt` | - |
| NUM-ITP-15 | `{"resultado":9,"warnings":["x=3 está fuera del rango de los nodos [0, 2]: se extrapola con el polinomio interpolante y el resultado puede ser poco fiable."]}` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-15.txt` | - |
| NUM-ITP-16 | `ErrorParametros: ChuspaNumeric.newtonDD: existen dos o más puntos con el mismo valor de x. Los x deben ser únicos.` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-16.txt` | - |
| NUM-ITP-17 | `11` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-17.txt` | - |
| NUM-ITP-18 | `ErrorParametros: El array de coeficientes no puede estar vacío` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-18.txt` | - |
| NUM-ITP-19 | `1` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-19.txt` | - |
| NUM-ITP-20 | `2.3125` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-20.txt` | - |
| NUM-ITP-21 | `ErrorParametros: El valor x (3) a evaluar está fuera del rango de los puntos [0, 2].` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-21.txt` | - |
| NUM-ITP-22 | `ErrorParametros: El parámetro 'puntos' debe ser un array con al menos tres pares [xi, yi].` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-22.txt` | - |
| NUM-ITP-23 | `1` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-23.txt` | - |
| NUM-ITP-24 | `16.45` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-24.txt` | - |
| NUM-ITP-25 | `{"resultado":46,"warnings":["x=4 está fuera del rango de los nodos [0, 3]: se extrapola con el polinomio del tramo más cercano y el resultado puede ser poco fiable."]}` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-25.txt` | - |
| NUM-ITP-26 | `ErrorParametros: ChuspaNumeric.splineCubicoNatural: 'xs' y 'ys' deben tener la misma longitud. Se recibió: xs=3, ys=2.` | Pasa | `tests/manuales/evidencias/manual-interpolacion/NUM-ITP-26.txt` | - |

## Resumen

- Casos ejecutados: 26 de 26 (NUM-ITP-01 a NUM-ITP-26).
- Pasan: 26. Fallan: 0. Bloqueados: 0.
- Bugs abiertos: ninguno.
- Los casos NUM-ITP-20 y NUM-ITP-24 devuelven 2.3125 y 16.45 (el spline natural no reproduce el polinomio exacto), tal como indica el plan; no se registran como falla.
- Playground y CLI quedan fuera del alcance, según el plan.
