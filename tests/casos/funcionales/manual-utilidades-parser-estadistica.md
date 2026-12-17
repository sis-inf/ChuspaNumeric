# Plan de pruebas manuales: utilidades, parser de expresiones y estadística

- **Issue:** #1863 (sis-inf/ChuspaNumeric)
- **Base:** upstream/dev (9e473be)
- **Entorno:** Node v26.14.0, `npm.cmd install` ejecutado, `dist/` no existe (se prueba desde las fuentes)
- **Alcance:** parser de expresiones, estadística, error relativo, complejos, redondeo, unidades, PRNG y CLI.
- **Nota:** los resultados esperados son los valores reales observados al ejecutar cada utilidad.

## 1. Parser de expresiones y CLI

| ID | Utilidad | Entrada | Resultado esperado | Tipo |
|----|----------|---------|--------------------|------|
| NUM-UTL-01 | parsearExpresion | `sin(x) + 2*x^2`, x=0 | 0 | Positivo |
| NUM-UTL-02 | parsearExpresion | `sin(x) + 2*x^2`, x=1 | 2.8414709848078967 | Positivo |
| NUM-UTL-03 | parsearExpresion | `sin(x) + 2*x^2`, x=2 | 8.909297426825681 | Positivo |
| NUM-UTL-04 | parsearExpresion | `sin(x + 2*x^2` (paréntesis sin cerrar) | Error: `parsearExpresion: expresión inválida "sin(x + 2*x^2". Parenthesis ) expected (char 14)` | Negativo |
| NUM-UTL-05 | parsearExpresion | `''` (vacía) | Error: `parsearExpresion: la expresión no puede estar vacía.` | Negativo |
| NUM-UTL-06 | parsearExpresion | `1/x`, x=0 | Aviso `...no numérico en x=0` y resultado `Infinity` | Límite |
| NUM-UTL-07 | CLI biseccion | `node src\cli\trazo-cli.js biseccion --f "x^2-4" --a 0 --b 3 --tol 0.0001` | Exit code 0. JSON con `resultado` 1.999969482421875, `convergio` true, `mensaje` "Convergió en 15 iteraciones.", 15 iteraciones (última con error 0.000091552734375) y `meta.parametros` {a:0, b:3, tolerancia:0.0001, maxIter:100, timeoutMs:null}. `meta.tiempo_ms` varía en cada ejecución. | Positivo |
| NUM-UTL-08 | CLI biseccion | `node src\cli\trazo-cli.js biseccion --f "sin(x + 2*x^2" --a 0 --b 3` | Exit code 1. Mensaje: `Error: Expresión matemática inválida en --f.` Sin JSON de resultado. | Negativo |

Observación: la CLI solo ejecuta `biseccion` y `newtonRaphson`.

## 2. Estadística y error relativo

| ID | Utilidad | Entrada | Resultado esperado | Tipo |
|----|----------|---------|--------------------|------|
| NUM-UTL-09 | media | `[1,2,3,4,5]` | 3 | Positivo |
| NUM-UTL-10 | varianza | `[1,2,3,4,5]` | 2.5 muestral (2 poblacional) | Positivo |
| NUM-UTL-11 | desviación estándar | `[1,2,3,4,5]` | 1.5811388300841898 muestral (1.4142135623730951 poblacional) | Positivo |
| NUM-UTL-12 | media | `[]` | Error: `El array de datos no puede estar vacío` | Negativo |
| NUM-UTL-13 | varianza | `[5]` | Error: `Se necesitan al menos 2 datos para calcular la varianza muestral.` | Negativo |
| NUM-UTL-14 | correlación | n/a | La función no existe en el módulo (hallazgo) | Hallazgo |
| NUM-UTL-15 | errorRelativo / porcentual | `(10, 8)` | 0.2 y 20 % | Positivo |
| NUM-UTL-16 | errorRelativo | `(0, 1)` | Error: `El valor verdadero no puede ser 0 para calcular error relativo` | Negativo |
| NUM-UTL-17 | errorRelativo | `(Infinity, 1)` | `NaN` sin lanzar error (hallazgo: debería validarse) | Hallazgo |

## 3. Números complejos y redondeo

| ID | Utilidad | Entrada | Resultado esperado | Tipo |
|----|----------|---------|--------------------|------|
| NUM-UTL-18 | suma | `(3+2i) + (1-5i)` | `{re:4, im:-3}` | Positivo |
| NUM-UTL-19 | producto | `(3+2i) * (1-i)` | `{re:5, im:-1}` | Positivo |
| NUM-UTL-20 | división | `(4+2i) / (3-i)` | `{re:1, im:1}` | Positivo |
| NUM-UTL-21 | módulo | `3+4i` | 5 | Positivo |
| NUM-UTL-22 | división | divisor `{re:0, im:0}` | ErrorParametros: `...el denominador es el complejo cero { re: 0, im: 0 }. La división por cero no está definida.` | Negativo |
| NUM-UTL-23 | redondearDecimales | `(3.14159, 3)` | 3.142 | Positivo |
| NUM-UTL-24 | redondearDecimales | `(1.005, 2)` | 1 (por representación binaria de 1.005) | Límite |
| NUM-UTL-25 | redondearDecimales | `(-2.5, 0)` | -2 | Límite |
| NUM-UTL-26 | cifrasSignificativas | `(0.001234, 3)` | 0.00123 | Positivo |
| NUM-UTL-27 | cifrasSignificativas | `(123456, 2)` | 120000 | Positivo |
| NUM-UTL-28 | cifrasSignificativas | `(0.001234, 0)` | `RangeError: toPrecision() argument must be between 1 and 100.` (sin validación propia) | Hallazgo |

## 4. Unidades y PRNG

| ID | Utilidad | Entrada | Resultado esperado | Tipo |
|----|----------|---------|--------------------|------|
| NUM-UTL-29 | convertirLongitud | `(1, 'ft', 'm')` | 0.3048 | Positivo |
| NUM-UTL-30 | convertirLongitud | `(1, 'm', 'ft')` | 3.280839895013123 | Positivo |
| NUM-UTL-31 | convertirTemperatura | `(300, 'K', 'C')` | 26.850000000000023 | Positivo |
| NUM-UTL-32 | convertirPresion | `(1, 'atm', 'psi')` | 14.69594877551422 | Positivo |
| NUM-UTL-33 | convertirTemperatura | `(-300, 'C', 'K')` | ErrorParametros: `...por debajo del cero absoluto (-273.15 °C).` | Negativo |
| NUM-UTL-34 | convertirLongitud | `(1, 'toString', 'm')` | `NaN` sin error (hallazgo: unidad inválida no se rechaza) | Hallazgo |
| NUM-UTL-35 | prng | semilla 42, 3 valores | 0.2523451747838408, 0.08812504541128874, 0.5772811982315034 | Positivo |
| NUM-UTL-36 | prng | semilla 99, 3 valores | 0.27443566313013434, 0.2582396597135812, 0.6056527215987444 | Positivo |
| NUM-UTL-37 | prng | semilla -1 | Equivale a 4294967295; primer valor 0.2356804204173386 | Límite |
| NUM-UTL-38 | prng | semilla 42.7 | Equivale a semilla 42 | Límite |

## Resumen de hallazgos

1. No existe función de correlación (NUM-UTL-14).
2. `errorRelativo(Infinity, 1)` devuelve `NaN` sin error (NUM-UTL-17).
3. `cifrasSignificativas(x, 0)` lanza un `RangeError` nativo en vez de `ErrorParametros` (NUM-UTL-28).
4. Una unidad inexistente como `'toString'` devuelve `NaN` sin error (NUM-UTL-34).
5. `dist/` no existe y la CLI solo cubre `biseccion` y `newtonRaphson`.
