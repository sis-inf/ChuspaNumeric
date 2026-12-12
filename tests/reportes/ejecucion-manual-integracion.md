# Informe de ejecución: pruebas manuales de integración numérica

- **Issue:** #2067
- **Plan ejecutado:** `tests/casos/funcionales/manual-integracion.md`
- **Ejecutor:** Ramírez David Moisés (@dr442918-sys)
- **Fecha:** 2026-12-11
- **Sistema operativo:** Windows 10.0.26200 (x64)
- **Node:** v24.22.1
- **npm:** 11.19.1
- **Navegador (Playground):** Chromium 158.0.8127.107 (Linux, entorno en la nube de Claude)
- **Commit SHA probado:** 443825b4bcddd5be10de3754f06626656d6d86b6

## Resultados

| ID | Resultado real | Estado (Pasa/Falla/Bloqueado) | Evidencia | Bug (#) |
|----|----------------|-------------------------------|-----------|---------|
| NUM-INT-01 | `{"resultado":0.33335,"convergio":true} ; Playground: 0.33335` | Pasa | `tests/manuales/evidencias/manual-integracion/NUM-INT-01.txt` | - |
| NUM-INT-02 | `{"resultado":0.3350000000000001,"convergio":true} ; {"resultado":0.33335,"convergio":true} ; {"resultado":0.33333349999999984,"convergio":true}` | Pasa | `tests/manuales/evidencias/manual-integracion/NUM-INT-02.txt` | - |
| NUM-INT-03 | `{"resultado":0.3333333333333333,"convergio":true} ; {"resultado":0.3333333333333333,"convergio":true} ; {"resultado":0.33333333333333337,"convergio":true}` | Pasa | `tests/manuales/evidencias/manual-integracion/NUM-INT-03.txt` | - |
| NUM-INT-04 | `{"resultado":2.0001095173150043,"convergio":true} ; {"resultado":2.0000000108245044,"convergio":true}` | Pasa | `tests/manuales/evidencias/manual-integracion/NUM-INT-04.txt` | - |
| NUM-INT-05 | `{"resultado":1.999999999997953,"convergio":true} ; {"resultado":2.000000000001321,"convergio":true} ; {"resultado":2.000000110284472,"convergio":true}` | Pasa | `tests/manuales/evidencias/manual-integracion/NUM-INT-05.txt` | - |
| NUM-INT-06 | `{"resultado":1.7182850925292625,"convergio":true} ; {"resultado":1.7182827819248234,"convergio":true} ; {"resultado":1.7182818284590784,"convergio":true}` | Pasa | `tests/manuales/evidencias/manual-integracion/NUM-INT-06.txt` | - |
| NUM-INT-07 | `{"resultado":10.335425560099937,"convergio":true} ; {"resultado":22.14069263277927,"convergio":true} ; {"resultado":0.4596976941318508,"convergio":true}` | Pasa | `tests/manuales/evidencias/manual-integracion/NUM-INT-07.txt` | - |
| NUM-INT-08 | `{"resultado":0.3325,"convergio":true} ; {"resultado":0.33332500000000004,"convergio":true}` | Pasa | `tests/manuales/evidencias/manual-integracion/NUM-INT-08.txt` | - |
| NUM-INT-09 | `{"resultado":0.33262260110903674,"convergio":true} ; {"resultado":0.3342667009922373,"convergio":true} ; {"resultado":0.33438354384303004,"convergio":true}` | Pasa | `tests/manuales/evidencias/manual-integracion/NUM-INT-09.txt` | - |
| NUM-INT-10 | `{"resultado":-0.3350000000000001,"convergio":true} ; {"resultado":-0.33249999999999985,"convergio":true} ; {"resultado":-0.33333333333333337,"convergio":true}` | Pasa | `tests/manuales/evidencias/manual-integracion/NUM-INT-10.txt` | - |
| NUM-INT-11 | `ErrorParametros \| Intervalo inválido. ChuspaNumeric: el límite inferior 'a' (1) debe ser estrictamente menor que 'b' (0). ; ErrorParametros \| ChuspaNumeric: el límite inferior 'a' (1) debe ser estrictamente menor que 'b' (0). ; ErrorParametros \| ChuspaNumeric.romberg: el intervalo es inválido, se requiere a < b (se recibió a = 1, b = 0). ; ErrorParametros \| ChuspaNumeric.integracionMonteCarlo: El límite inferior debe ser menor que el superior. Se recibió: a=1, b=0.` | Pasa | `tests/manuales/evidencias/manual-integracion/NUM-INT-11.txt` | - |
| NUM-INT-12 | `{"resultado":0,"convergio":true} ; ErrorParametros \| Intervalo inválido. ChuspaNumeric: el límite inferior 'a' (1) debe ser estrictamente menor que 'b' (1). ; ErrorParametros \| ChuspaNumeric.romberg: el intervalo es inválido, se requiere a < b (se recibió a = 1, b = 1). ; ErrorParametros \| ChuspaNumeric.simpsonAdaptativo: el límite inferior 'a' debe ser estrictamente menor que 'b' (recibido: a=1, b=1).` | Pasa | `tests/manuales/evidencias/manual-integracion/NUM-INT-12.txt` | - |
| NUM-INT-13 | `ErrorParametros \| ChuspaNumeric: n debe ser un entero positivo y par. Se recibió: 5. ; ErrorParametros \| ChuspaNumeric.simpsonCompuesto: 'n' debe ser un entero seguro, par y mayor o igual a 2. Se recibió: 5.` | Pasa | `tests/manuales/evidencias/manual-integracion/NUM-INT-13.txt` | - |
| NUM-INT-14 | `ErrorParametros \| ChuspaNumeric: 'n' debe ser múltiplo de 3. Se recibió: 10.` | Pasa | `tests/manuales/evidencias/manual-integracion/NUM-INT-14.txt` | - |
| NUM-INT-15 | `ErrorParametros \| ChuspaNumeric.trapecio: n debe ser un entero mayor o igual a 1. ; ErrorParametros \| ChuspaNumeric.trapecio: n debe ser un entero mayor o igual a 1. ; ErrorParametros \| ChuspaNumeric.trapecio: n debe ser un entero mayor o igual a 1. ; ErrorParametros \| ChuspaNumeric: n debe ser un entero positivo y par. Se recibió: 0. ; ErrorParametros \| ChuspaNumeric: 'n' debe ser un entero positivo seguro. Se recibió: 0. ; ErrorParametros \| ChuspaNumeric.puntoMedio: 'n' debe ser un entero positivo. Se recibió: 0. ; ErrorParametros \| ChuspaNumeric.integracionMonteCarlo: El número de muestras debe ser un entero mayor o igual a 2. Se recibió: 0. ; ErrorParametros \| ChuspaNumeric.romberg: 'nMax' debe ser un entero mayor o igual a 1, se recibió 0. ; Playground: ErrorParametros: ChuspaNumeric.trapecio: se requiere un objeto de parámetros.` | Pasa | `tests/manuales/evidencias/manual-integracion/NUM-INT-15.txt` | - |
| NUM-INT-16 | `ErrorParametros \| ChuspaNumeric: 'f' debe ser una función. Se recibió: string. ; ErrorNumerico \| ChuspaNumeric.trapecio: f(0) debe ser un número finito. ; ErrorParametros \| ChuspaNumeric.gaussLegendre: 'puntos' debe ser 2, 3, 4 o 5, se recibió 6` | Pasa | `tests/manuales/evidencias/manual-integracion/NUM-INT-16.txt` | - |

## Resumen

- Casos ejecutados: 16 (NUM-INT-01 a NUM-INT-16).
- Pasan: 16. Fallan: 0. Pendientes: 0. Bloqueados: 0.
- Bugs abiertos: ninguno.
