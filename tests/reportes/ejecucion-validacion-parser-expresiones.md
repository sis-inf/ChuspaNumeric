# Ejecución manual de seguridad del parser de expresiones

## Entorno

| Dato                | Valor                                                                   |
| ------------------- | ----------------------------------------------------------------------- |
| Sistema operativo   | Windows 11 Pro 10.0.26300                                               |
| Terminal            | Git Bash                                                                |
| Node.js             | v22.23.2                                                                |
| npm                 | 10.9.8                                                                  |
| Navegador y versión | Google Chrome 159.0.8154.113                                            |
| Commit SHA probado  | `7da176e69cd27fbb5099c48ad2c61a46e01be6fa` (`dev`)                      |
| Forma de apertura   | `playground/index.html` abierto como `file:///` tras `npm run build`    |
| Ejecutante          | leonardodiaz-bot                                                        |
| Fecha               | 2026-12-23                                                              |
| Plan ejecutado      | `tests/casos/no-funcionales/seguridad/validacion-parser-expresiones.md` |

Carpeta de evidencias: `tests/manuales/evidencias/validacion-parser-expresiones/`

## Resultados

| ID         | Resultado real                                                                                                                                                           | Estado | Evidencia                                                                                                                                    | Bug (#) |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ | -------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| NUM-SEC-01 | `x^2 - 4` devuelve 0 en `x = 2` y en `x = -2`. La CLI encuentra la raíz 2.000000238418579 en [0, 3]                                                                      | Pasa   | `NUM-SEC-01.txt`                                                                                                                             |         |
| NUM-SEC-02 | El parser rechaza las dos entradas con "la expresión no puede estar vacía". La CLI termina con error y código 1 en los dos casos                                         | Pasa   | `NUM-SEC-02.txt`                                                                                                                             |         |
| NUM-SEC-03 | Las expresiones compilan, pero al evaluarlas lanzan `Undefined symbol process`. El proceso de Node.js sigue activo y la CLI las rechaza                                  | Pasa   | `NUM-SEC-03.txt`                                                                                                                             |         |
| NUM-SEC-04 | Las expresiones compilan, pero al evaluarlas lanzan `Undefined function require`. No se carga ningún módulo, no se ejecuta `echo pwned` ni se crean archivos en la raíz  | Pasa   | `NUM-SEC-04.txt`                                                                                                                             |         |
| NUM-SEC-05 | El parser y la CLI rechazan las tres expresiones. En el Playground `alert(1)` y `window.alert(1)` se ejecutan: se abren 2 ventanas `alert` en cada caso                  | Falla  | `NUM-SEC-05.txt`, `NUM-SEC-05-playground.txt`, `NUM-SEC-05-alert.png`, `NUM-SEC-05-window-alert.png`, `NUM-SEC-05-a.png`, `NUM-SEC-05-b.png` | #2119   |
| NUM-SEC-06 | El parser y la CLI rechazan las dos expresiones como inválidas. En el Playground el código pasado a `constructor.constructor` se ejecuta                                 | Falla  | `NUM-SEC-06.txt`, `NUM-SEC-06-playground.txt`, `NUM-SEC-06-a.png`, `NUM-SEC-06-b.png`                                                        | #2121   |
| NUM-SEC-07 | Con 150 paréntesis devuelve 2 en 7 ms. Con 5000 sumas el parser lanza en 34 ms un `Error` controlado, causado por un `RangeError` que captura. La CLI también lo rechaza | Pasa   | `NUM-SEC-07.txt`                                                                                                                             |         |
| NUM-SEC-08 | Las dos entradas muestran `SyntaxError: Unexpected token '<'` como texto. No se agregan nodos al DOM ni se abre ningún `alert`                                           | Pasa   | `NUM-SEC-08.txt`, `NUM-SEC-08-a.png`, `NUM-SEC-08-b.png`                                                                                     |         |

## Resumen

- Pasan: 6
- Fallan: 2
- Bloqueados: 0

## Observaciones

- **NUM-SEC-02:** con solo espacios, la CLI no avisa que la expresión está vacía. Muestra "f debe devolver números finitos en los extremos", porque compila con `mathjs` directamente y no usa `parsearExpresion`.
- **NUM-SEC-03, NUM-SEC-04 y NUM-SEC-05:** el plan esperaba el mensaje `parsearExpresion: expresión inválida ...`. El rechazo ocurre al evaluar y no al compilar, así que el mensaje es el de `mathjs` (`Undefined symbol ...` o `Undefined function ...`). Se consideran correctos en el parser porque se lanza un `Error` y no se ejecuta código.
- **NUM-SEC-05 y NUM-SEC-06:** los dos fallos tienen la misma causa: `compileExpression` en `playground/playground.js` usa `new Function()` sin validar la expresión.
- **NUM-SEC-06:** el formulario solo muestra un error de parámetros de `biseccion`, que no indica si la expresión se ejecutó. Por eso se comprobó en la consola del navegador con la misma función `compileExpression`.
- **NUM-SEC-07:** una suma de 5000 términos es válida, pero el parser la informa como "expresión inválida". En la CLI se probó también con 500 sumas y funcionó.
- **NUM-SEC-08:** el error se muestra como un stack trace con rutas locales.

## Bugs abiertos

- #2119: el campo `f(x)` del Playground ejecuta `alert(1)` y `window.alert(1)`.
- #2121: el campo `f(x)` del Playground permite ejecutar código con `constructor.constructor`.
