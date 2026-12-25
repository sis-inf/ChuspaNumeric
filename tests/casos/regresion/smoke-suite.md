# Suite manual de smoke test: Playground y CLI



## 1. Objetivo y alcance



Definir una suite de pruebas manuales de humo (\*smoke tests\*) para verificar que las funcionalidades principales de ChuspaNumeric se encuentren operativas después de instalar dependencias y generar la compilación del proyecto.



La suite cubre:



\- Instalación de dependencias mediante `npm install`.

\- Compilación del proyecto mediante `npm run build`.

\- Generación de los artefactos CJS, ESM y UMD en `dist/`.

\- Ejecución de los métodos Bisección y Newton-Raphson desde la CLI.

\- Validación de parámetros incompletos y métodos no soportados en la CLI.

\- Carga del bundle UMD y funcionamiento del Playground.

\- Ejecución de Bisección y Eliminación Gaussiana en el Playground.

\- Validación de matrices y vectores con dimensiones incorrectas.

\- Comparación de métodos numéricos desde el Playground.



No se pretende realizar pruebas exhaustivas de precisión numérica, rendimiento, compatibilidad con todos los navegadores ni cobertura completa de las funciones matemáticas de la biblioteca.



La CLI no ofrece el método de Eliminación Gaussiana; por ello, su ejecución se verifica en el Playground y su ausencia se contempla como un caso negativo de la CLI.



## 2. Entorno y precondiciones



\- Sistema operativo con Node.js 18 o superior.

\- Repositorio clonado y ubicado en la rama que contiene la suite.

\- Dependencias instaladas desde la raíz del proyecto mediante `npm install`.

\- Compilación ejecutada mediante `npm run build`.

\- CLI ejecutable mediante `node src/cli/trazo-cli.js`.

\- Navegador moderno compatible con JavaScript.

\- Servidor local para abrir `playground/index.html`.

\- Bundle UMD generado y disponible en `dist/chuspanumeric.umd.js`.



Para levantar un servidor local desde la raíz del proyecto se puede utilizar:



```bash

python -m http.server 8000

```



Después, abrir:



```text

http://localhost:8000/playground/index.html

```



## 3. Casos de prueba



### NUM-SMK-01 — Instalación de dependencias



\- \*\*Tipo:\*\* Válido.

\- \*\*Escenario:\*\* Instalar las dependencias del proyecto.

\- \*\*Datos:\*\* Comando `npm install`.

\- \*\*Pasos:\*\*

&#x20; 1. Abrir una terminal en la raíz del repositorio.

&#x20; 2. Ejecutar `npm install`.

&#x20; 3. Esperar a que finalice el proceso.

\- \*\*Resultado esperado:\*\* La instalación termina correctamente y las dependencias necesarias quedan disponibles, sin errores que impidan continuar.



### NUM-SMK-02 — Compilación del proyecto



\- \*\*Tipo:\*\* Válido.

\- \*\*Escenario:\*\* Generar los paquetes de distribución.

\- \*\*Datos:\*\* Comando `npm run build`.

\- \*\*Pasos:\*\*

&#x20; 1. Abrir una terminal en la raíz del repositorio.

&#x20; 2. Ejecutar `npm run build`.

&#x20; 3. Revisar el resultado de la terminal.

\- \*\*Resultado esperado:\*\* El proceso de compilación finaliza correctamente y genera los paquetes de distribución.



### NUM-SMK-03 — Verificación de artefactos de distribución



\- \*\*Tipo:\*\* Válido.

\- \*\*Escenario:\*\* Comprobar la generación de los archivos de salida.

\- \*\*Datos:\*\* Directorio `dist/`.

\- \*\*Pasos:\*\*

&#x20; 1. Ejecutar la compilación del proyecto.

&#x20; 2. Abrir el directorio `dist/`.

&#x20; 3. Verificar los archivos generados.

\- \*\*Resultado esperado:\*\* Se encuentran los siguientes archivos:

&#x20; - `chuspanumeric.cjs`

&#x20; - `chuspanumeric.esm.js`

&#x20; - `chuspanumeric.umd.js`



### NUM-SMK-04 — Ejecución de Bisección desde la CLI



\- \*\*Tipo:\*\* Válido.

\- \*\*Escenario:\*\* Calcular una raíz mediante el método de Bisección.

\- \*\*Datos:\*\*

&#x20; - Función: `x^2-4`

&#x20; - Extremo inferior: `0`

&#x20; - Extremo superior: `3`

&#x20; - Tolerancia: `0.0001`

\- \*\*Pasos:\*\*

&#x20; 1. Abrir una terminal en la raíz del proyecto.

&#x20; 2. Ejecutar:



&#x20;    `node src/cli/trazo-cli.js biseccion --f "x^2-4" --a 0 --b 3 --tol 0.0001`



&#x20; 3. Revisar el resultado devuelto.

\- \*\*Resultado esperado:\*\* La CLI devuelve un resultado numérico cercano a `2`, información de iteraciones y estado de convergencia satisfactorio.



### NUM-SMK-05 — Ejecución de Newton-Raphson desde la CLI



\- \*\*Tipo:\*\* Válido.

\- \*\*Escenario:\*\* Calcular una raíz mediante Newton-Raphson.

\- \*\*Datos:\*\*

&#x20; - Función: `x^2-4`

&#x20; - Derivada: `2\*x`

&#x20; - Valor inicial: `3`

&#x20; - Tolerancia: `0.0001`

\- \*\*Pasos:\*\*

&#x20; 1. Abrir una terminal en la raíz del proyecto.

&#x20; 2. Ejecutar:



&#x20;    `node src/cli/trazo-cli.js newtonRaphson --f "x^2-4" --df "2\*x" --x0 3 --tol 0.0001`



&#x20; 3. Revisar el resultado devuelto.

\- \*\*Resultado esperado:\*\* La CLI devuelve un resultado cercano a `2`, información de iteraciones y estado de convergencia satisfactorio.



### NUM-SMK-06 — Parámetros incompletos en la CLI



\- \*\*Tipo:\*\* Inválido.

\- \*\*Escenario:\*\* Ejecutar Bisección sin proporcionar todos los parámetros obligatorios.

\- \*\*Datos:\*\*

&#x20; - Función: `x^2-4`

&#x20; - Se omiten los extremos `a` y `b`.

\- \*\*Pasos:\*\*

&#x20; 1. Abrir una terminal en la raíz del proyecto.

&#x20; 2. Ejecutar:



&#x20;    `node src/cli/trazo-cli.js biseccion --f "x^2-4"`



&#x20; 3. Revisar el mensaje y el código de salida.

\- \*\*Resultado esperado:\*\* La CLI informa que faltan parámetros obligatorios y termina con un código de salida distinto de cero.



### NUM-SMK-07 — Método no soportado en la CLI



\- \*\*Tipo:\*\* Inválido.

\- \*\*Escenario:\*\* Intentar ejecutar Eliminación Gaussiana desde la CLI.

\- \*\*Datos:\*\* Método `gauss`.

\- \*\*Pasos:\*\*

&#x20; 1. Abrir una terminal en la raíz del proyecto.

&#x20; 2. Ejecutar:



&#x20;    `node src/cli/trazo-cli.js gauss`



&#x20; 3. Revisar la respuesta.

\- \*\*Resultado esperado:\*\* La CLI informa que el método no está soportado, muestra la ayuda disponible y termina con un código de salida distinto de cero.



### NUM-SMK-08 — Carga del Playground



\- \*\*Tipo:\*\* Válido.

\- \*\*Escenario:\*\* Verificar que el Playground carga correctamente y reconoce el bundle UMD.

\- \*\*Datos:\*\* `playground/index.html` y `dist/chuspanumeric.umd.js`.

\- \*\*Pasos:\*\*

&#x20; 1. Levantar un servidor local desde la raíz del proyecto.

&#x20; 2. Abrir `http://localhost:8000/playground/index.html`.

&#x20; 3. Revisar el estado de carga del bundle.

&#x20; 4. Abrir el selector de métodos.

\- \*\*Resultado esperado:\*\* La interfaz carga sin errores que impidan su uso, reconoce el bundle UMD y muestra los métodos disponibles.



### NUM-SMK-09 — Ejecución de Bisección en el Playground



\- \*\*Tipo:\*\* Válido.

\- \*\*Escenario:\*\* Resolver una ecuación desde la interfaz del Playground.

\- \*\*Datos:\*\*

&#x20; - Función: `x^3-x-2`

&#x20; - Intervalo: `\[1, 2]`

&#x20; - Tolerancia: `0.0001`

&#x20; - Máximo de iteraciones: `50`

\- \*\*Pasos:\*\*

&#x20; 1. Abrir el Playground.

&#x20; 2. Seleccionar Bisección.

&#x20; 3. Introducir los datos indicados.

&#x20; 4. Ejecutar el cálculo.

&#x20; 5. Revisar el resultado y la tabla de iteraciones.

\- \*\*Resultado esperado:\*\* Se obtiene una raíz cercana a `1.52138`, junto con información estructurada del resultado y sus iteraciones.



### NUM-SMK-10 — Ejecución de Eliminación Gaussiana en el Playground



\- \*\*Tipo:\*\* Válido.

\- \*\*Escenario:\*\* Resolver un sistema de ecuaciones lineales mediante Eliminación Gaussiana.

\- \*\*Datos:\*\*

&#x20; - Matriz: `\[\[2,1,-1],\[-3,-1,2],\[-2,1,2]]`

&#x20; - Vector: `\[8,-11,-3]`

\- \*\*Pasos:\*\*

&#x20; 1. Abrir el Playground.

&#x20; 2. Seleccionar Eliminación Gaussiana.

&#x20; 3. Introducir la matriz y el vector.

&#x20; 4. Ejecutar el cálculo.

&#x20; 5. Revisar el resultado.

\- \*\*Resultado esperado:\*\* Se obtiene el vector solución `\[2,3,-1]` y se muestran los datos del procedimiento.



### NUM-SMK-11 — Matriz irregular en el Playground



\- \*\*Tipo:\*\* Inválido.

\- \*\*Escenario:\*\* Intentar resolver un sistema con una matriz que no es cuadrada.

\- \*\*Datos:\*\*

&#x20; - Matriz: `\[\[2,1],\[3]]`

&#x20; - Vector: `\[8,-11,-3]`

\- \*\*Pasos:\*\*

&#x20; 1. Abrir el Playground.

&#x20; 2. Seleccionar Eliminación Gaussiana.

&#x20; 3. Introducir la matriz y el vector indicados.

&#x20; 4. Ejecutar el cálculo.

\- \*\*Resultado esperado:\*\* El Playground rechaza los datos e informa que la matriz no cumple las dimensiones requeridas.



### NUM-SMK-12 — Vector con dimensión incompatible



\- \*\*Tipo:\*\* Inválido.

\- \*\*Escenario:\*\* Intentar resolver un sistema cuyo vector independiente no coincide con la dimensión de la matriz.

\- \*\*Datos:\*\*

&#x20; - Matriz: `\[\[2,1,-1],\[-3,-1,2],\[-2,1,2]]`

&#x20; - Vector: `\[8,-11]`

\- \*\*Pasos:\*\*

&#x20; 1. Abrir el Playground.

&#x20; 2. Seleccionar Eliminación Gaussiana.

&#x20; 3. Introducir la matriz y el vector indicados.

&#x20; 4. Ejecutar el cálculo.

\- \*\*Resultado esperado:\*\* El Playground rechaza la operación e informa que el vector debe tener la misma dimensión que la matriz.



### NUM-SMK-13 — Comparación de métodos numéricos



\- \*\*Tipo:\*\* Válido.

\- \*\*Escenario:\*\* Comparar los resultados de Bisección y Newton-Raphson desde el Playground.

\- \*\*Datos:\*\*

&#x20; - Función: `x^3-x-2`

&#x20; - Métodos: Bisección y Newton-Raphson.

&#x20; - Tolerancia: `0.0001`

&#x20; - Máximo de iteraciones: `50`.

\- \*\*Pasos:\*\*

&#x20; 1. Abrir el Playground.

&#x20; 2. Acceder a la sección de comparación.

&#x20; 3. Seleccionar Bisección y Newton-Raphson.

&#x20; 4. Introducir los parámetros de la función y ejecutar la comparación.

&#x20; 5. Revisar los resultados, iteraciones y tiempos mostrados.

\- \*\*Resultado esperado:\*\* Ambos métodos ejecutan correctamente y muestran sus resultados numéricos, información de iteraciones, estado de convergencia y tiempos de ejecución.



## 4. Registro de ejecución manual



El siguiente registro deberá completarse durante la ejecución formal de la suite, una vez que el documento haya sido incorporado a la rama `dev`.



| ID | Resultado real | Estado (Pasa/Falla/Bloqueado) | Evidencia | Bug (#) |

|---|---|---|---|---|

| NUM-SMK-01 | | | | |

| NUM-SMK-02 | | | | |

| NUM-SMK-03 | | | | |

| NUM-SMK-04 | | | | |

| NUM-SMK-05 | | | | |

| NUM-SMK-06 | | | | |

| NUM-SMK-07 | | | | |

| NUM-SMK-08 | | | | |

| NUM-SMK-09 | | | | |

| NUM-SMK-10 | | | | |

| NUM-SMK-11 | | | | |

| NUM-SMK-12 | | | | |

| NUM-SMK-13 | | | | |
