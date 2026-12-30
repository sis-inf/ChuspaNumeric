# Informe de ejecución manual: contrato uniforme y errores

## 1. Información general

- Proyecto: ChuspaNumeric
- Protocolo: `tests/casos/funcionales/manual-contrato-y-errores.md`
- Commit evaluado: `d42636300d4a68d23f5966497861d52ac1b70e26`
- Sistema operativo: Microsoft Windows 11 Pro (10.0.26200, Build 26200)
- Node.js: v24.15.0
- npm: 11.12.1
- Navegador: Google Chrome 159.0.8154.113 (32 bits)
- Fecha de ejecución: 25/12/2026

## 2. Resultados generales

| Estado | Cantidad |
|---|---:|
| Aprobados | 19 |
| Fallidos | 1 |
| Total ejecutado | 20 |

## 3. Resultados por caso

| Caso | Descripción | Resultado |
|---|---|---|
| NUM-CTR-01 | Gauss válido | Aprobado |
| NUM-CTR-02 | Jacobi válido | Aprobado |
| NUM-CTR-03 | Trapecio válido | Aprobado |
| NUM-CTR-04 | Descenso de gradiente | Aprobado |
| NUM-CTR-05 | Trapecio con límites iguales | Aprobado |
| NUM-CTR-06 | Trapecio con límites invertidos | Aprobado |
| NUM-CTR-07 | Jacobi sin convergencia | Aprobado |
| NUM-CTR-08 | Jacobi con matriz no cuadrada | Aprobado |
| NUM-CTR-09 | Jacobi con diagonal nula | Aprobado |
| NUM-CTR-10 | Gauss con pivote nulo | Aprobado |
| NUM-CTR-11 | Gradiente con dimensiones incompatibles | Aprobado |
| NUM-CTR-12 | CLI: bisección | Aprobado |
| NUM-CTR-13 | Playground: carga y ejecución de bisección | Aprobado |
| NUM-CTR-14 | API: bisección | Aprobado |
| NUM-CTR-15 | Interpolación de Lagrange | Aprobado |
| NUM-CTR-16 | Método de Euler | Aprobado |
| NUM-CTR-17 | Diferencia centrada | Aprobado |
| NUM-CTR-18 | Cálculo del rango | Aprobado |
| NUM-CTR-19 | Evaluación de Horner | Fallido |
| NUM-CTR-20 | Regresión polinomial | Aprobado |

## 4. Detalle de la desviación

### NUM-CTR-19: Evaluación de Horner

El método `evaluarHorner([1,-3,2], 2)` devuelve el valor escalar `0`, en lugar de un objeto con la estructura uniforme del contrato.

La desviación está documentada en el protocolo de pruebas. Se registra como fallida porque no cumple la estructura uniforme esperada. No se modificó la implementación durante esta ejecución.

## 5. Evidencias

Las evidencias se encuentran en:

`tests/manuales/evidencias/manual-contrato-y-errores/`

Archivos registrados:

- `inspeccion-inicial.txt`
- `NUM-CTR-01-gauss-valido.txt`
- `NUM-CTR-02-jacobi-valido.txt`
- `NUM-CTR-03-trapecio-valido.txt`
- `NUM-CTR-04-descenso-gradiente.txt`
- `NUM-CTR-05-trapecio-limites-iguales.txt`
- `ejecucion-lote-api.txt`
- `NUM-CTR-12-cli-biseccion.txt`
- `NUM-CTR-13-playground-biseccion.png`

Los casos restantes se encuentran documentados en el registro de ejecución por lote.

## 6. Resultado de la ejecución

Se ejecutaron los veinte casos del protocolo. Diecinueve cumplieron los resultados esperados y uno presentó una desviación documentada: la salida escalar del método de Horner.

Las pruebas no requirieron modificaciones en la implementación del proyecto.
