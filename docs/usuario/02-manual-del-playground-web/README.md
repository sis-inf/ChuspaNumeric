\# Capítulo 02. Manual del Playground web



## 1. Propósito y objetivos



El Playground web de ChuspaNumeric permite probar diferentes métodos numéricos directamente desde el navegador. Su interfaz facilita introducir parámetros, ejecutar cálculos, consultar resultados y visualizar las tablas de iteraciones sin necesidad de escribir código para cada operación.



Este capítulo explica cómo preparar y abrir el Playground, seleccionar métodos, cargar ejemplos, modificar parámetros, ejecutar cálculos e interpretar los resultados. También presenta la herramienta de comparación lado a lado para analizar el comportamiento de dos métodos.



Al finalizar este capítulo, el usuario podrá:



- Generar el bundle necesario para utilizar el Playground.

- Abrir la interfaz web desde el navegador.

- Seleccionar y configurar los métodos numéricos disponibles.

- Ejecutar ejemplos y modificar sus parámetros.

- Interpretar los resultados en formato JSON y las tablas de iteraciones.

- Comparar dos métodos numéricos y reconocer los mensajes de validación.



### Requisitos previos



Antes de utilizar el Playground se necesita:



- Tener una copia local del repositorio ChuspaNumeric.

- Tener Node.js y npm instalados.

- Haber instalado las dependencias del proyecto.

- Disponer de un navegador web actualizado.

- Ejecutar los comandos desde la carpeta raíz del repositorio.



## 2. Preparación y uso del Playground



### 2.1. Generar el bundle



El Playground utiliza el bundle UMD generado por Rollup. Desde la carpeta raíz del repositorio, ejecutar:



```bash

npm run build

```



Este comando genera los archivos de distribución en `dist/`, incluido `dist/chuspanumeric.umd.js`, que necesita la interfaz web.



Si la compilación termina correctamente, el archivo UMD estará disponible para que el navegador lo cargue.



### 2.2. Abrir el Playground



Desde la carpeta raíz del repositorio, ejecutar en Windows:



```cmd

start "" "%CD%\\playground\\index.html"

```



También es posible abrir manualmente el archivo `playground/index.html` con un navegador.



Al iniciar la página, se muestra el título **Prueba métodos numéricos en el navegador** y el estado de carga del bundle.



El indicador `#bundle-status` permite comprobar si la biblioteca está disponible. Cuando la carga es correcta, aparece el mensaje:



```text

Bundle UMD cargado correctamente desde ../dist/chuspanumeric.umd.js.

```



![Playground recién abierto con el bundle UMD cargado correctamente](./captura-01-playground-inicial.png)



En esta captura se observa la página inicial del Playground, el selector de métodos y el indicador que confirma que el bundle UMD se cargó correctamente. Este mensaje permite verificar que la interfaz puede utilizar la biblioteca antes de ejecutar un cálculo.



### 2.3. Seleccionar un método y cargar un ejemplo



El selector de métodos permite elegir el procedimiento numérico que se desea ejecutar. Entre las opciones disponibles se encuentran:



- Bisección.

- Newton-Raphson.

- Secante.

- Eliminación Gaussiana.

- Horner.

- Regla del Trapecio.

- Euler mejorado.



Después de seleccionar un método, se pueden utilizar sus parámetros de entrada. El botón **Cargar ejemplo** rellena el formulario con valores de demostración correspondientes al método seleccionado.



Por ejemplo, al seleccionar **Bisección** y pulsar **Cargar ejemplo**, se cargan los siguientes valores:



| Parámetro | Valor |

|---|---|

| f(x) | `x^3 - x - 2` |

| a | `1` |

| b | `2` |

| Tolerancia | `0.0001` |

| Máx. iteraciones | `50` |



![Formulario del método Bisección con el ejemplo cargado](./captura-02-formulario-biseccion.png)



La captura muestra el formulario de Bisección después de cargar el ejemplo. Los campos contienen la función, los extremos del intervalo, la tolerancia y el máximo de iteraciones que se utilizarán en el cálculo.



### 2.4. Modificar los parámetros y ejecutar



Los valores del formulario pueden modificarse antes de ejecutar el método. Es importante comprobar que los campos contengan datos válidos y que los parámetros correspondan al método seleccionado.



Cuando los parámetros estén preparados, pulsar **Ejecutar**.



El Playground procesa la entrada y presenta la información obtenida en el área de resultados:



- `resultado`: aproximación o solución calculada.

- `iteraciones`: información de cada paso del procedimiento, cuando el método la proporciona.

- `convergio`: indica si el método alcanzó la convergencia.

- `mensaje`: descripción del resultado de la ejecución.

- `meta`: información adicional del método, sus parámetros y el tiempo de ejecución.



Los resultados se muestran en formato JSON. Además, cuando existen datos de iteraciones, la interfaz genera una tabla para facilitar su lectura.



Si el método no proporciona una tabla de iteraciones, el Playground muestra el mensaje:



```text

El resultado no incluye una tabla de iteraciones.

```



### 2.5. Interpretar los resultados



En el método de Bisección, cada fila de la tabla representa una iteración. Se pueden consultar los extremos del intervalo (`a` y `b`), el punto medio (`c`), las evaluaciones de la función (`fa`, `fb` y `fc`) y el error calculado.



![Resultado de Bisección y tabla de iteraciones](./captura-03-resultado-biseccion.png)



En la captura se observa el resultado aproximado de Bisección y su tabla de 14 iteraciones. Para la función `x^3 - x - 2`, el método obtuvo `1.52142333984375` y confirmó la convergencia.



En Newton-Raphson, la tabla contiene información como el valor de la aproximación `x`, la evaluación de la función `fx`, la derivada `dfx` y el error de cada iteración.



![Resultado de Newton-Raphson y tabla de iteraciones](./captura-04-resultado-newton-raphson.png)



La captura muestra que Newton-Raphson obtuvo la aproximación `1.4142135623746899` para la función `x^2 - 2`, utilizando cuatro iteraciones y alcanzando la convergencia.



### 2.6. Comparar dos métodos



El Playground incluye el panel **Comparación lado a lado**, que permite ejecutar dos métodos de búsqueda de raíces con parámetros comunes y comparar sus resultados.



El panel dispone de:



- **Método A:** primer método que se desea evaluar.

- **Método B:** segundo método que se desea evaluar.

- **f(x):** función que se utilizará en la comparación.

- **a / x0:** primer extremo del intervalo o aproximación inicial, según el método.

- **b / x1:** segundo extremo del intervalo o aproximación inicial, según el método.

- **Tolerancia:** precisión solicitada.

- **Máx. iteraciones:** límite de iteraciones.



Después de configurar los campos, pulsar **Comparar métodos**.



La comparación presenta un resumen con el resultado, el número de iteraciones, el estado de convergencia, el tiempo de ejecución y el error. También muestra las tablas de iteraciones de cada método y una gráfica para observar los errores durante el proceso.



Por ejemplo, al comparar Bisección y Newton-Raphson con la función `x^3 - x - 2`, los valores iniciales `1` y `2`, una tolerancia de `0.0001` y un máximo de `50` iteraciones, se obtuvieron estos resultados:



| Método | Resultado aproximado | Iteraciones | Convergió | Tiempo (ms) |

|---|---:|---:|---|---:|

| Bisección | 1.52142334 | 14 | Sí | 0.200 |

| Newton-Raphson | 1.52137971 | 5 | Sí | 0.100 |



En esta ejecución ambos métodos convergieron. Newton-Raphson necesitó cinco iteraciones, mientras que Bisección necesitó catorce. Los tiempos corresponden a la ejecución observada y pueden variar en otras ejecuciones.



## 3. Ejemplos completos de ejecución



### Ejemplo 1. Encontrar una raíz mediante Bisección



**Objetivo:** aproximar una raíz de la función:



[

f(x)=x^3-x-2

]



**Parámetros de entrada:**



| Parámetro | Valor |

|---|---|

| Función | `x^3 - x - 2` |

| a | `1` |

| b | `2` |

| Tolerancia | `0.0001` |

| Máx. iteraciones | `50` |



**Procedimiento:**



1\. Abrir el Playground en el navegador.

2\. Seleccionar el método **Bisección**.

3\. Pulsar **Cargar ejemplo**.

4\. Verificar que los campos contengan los parámetros indicados.

5\. Pulsar **Ejecutar**.

6\. Consultar el resultado JSON y la tabla de iteraciones.



**Resultado obtenido:**



```text

resultado: 1.52142333984375

convergio: true

mensaje: "Convergió en 14 iteraciones."

```



El método encontró una aproximación de la raíz en 14 iteraciones. La tabla permite observar cómo se reduce el intervalo en cada paso hasta satisfacer la tolerancia.



### Ejemplo 2. Aproximar la raíz cuadrada de 2 mediante Newton-Raphson



**Objetivo:** encontrar una aproximación de la raíz de:



[

f(x)=x^2-2

]



Para aplicar Newton-Raphson también se utiliza su derivada:



[

f'(x)=2x

]



**Parámetros de entrada:**



| Parámetro | Valor |

|---|---|

| Función f(x) | `x^2 - 2` |

| Derivada df(x) | `2*x` |

| x0 | `1` |

| Tolerancia | `0.0001` |

| Máx. iteraciones | `50` |



**Procedimiento:**



1\. Seleccionar **Newton-Raphson**.

2\. Pulsar **Cargar ejemplo**.

3\. Verificar la función, la derivada y el valor inicial.

4\. Pulsar **Ejecutar**.

5\. Consultar la aproximación obtenida y la tabla de iteraciones.



**Resultado obtenido:**



```text

resultado: 1.4142135623746899

convergio: true

mensaje: "Método convergió correctamente."

```



El método obtuvo una aproximación de la raíz cuadrada de 2 en cuatro iteraciones. La tabla permite observar cómo las aproximaciones sucesivas se acercan al resultado.



### Ejemplo 3. Comparar Bisección y Newton-Raphson



**Objetivo:** comparar el comportamiento de dos métodos al resolver la misma ecuación:



[

f(x)=x^3-x-2

]



**Parámetros de entrada:**



| Parámetro | Valor |

|---|---|

| Método A | Bisección |

| Método B | Newton-Raphson |

| f(x) | `x^3 - x - 2` |

| a / x0 | `1` |

| b / x1 | `2` |

| Tolerancia | `0.0001` |

| Máx. iteraciones | `50` |



**Procedimiento:**



1\. Desplazarse hasta el panel **Comparación lado a lado**.

2\. Seleccionar Bisección como Método A.

3\. Seleccionar Newton-Raphson como Método B.

4\. Introducir los parámetros indicados.

5\. Pulsar **Comparar métodos**.

6\. Consultar el resumen, las tablas individuales y la gráfica de errores.



**Resultado obtenido:**



| Método | Resultado | Iteraciones | Convergió |

|---|---:|---:|---|

| Bisección | 1.52142334 | 14 | Sí |

| Newton-Raphson | 1.52137971 | 5 | Sí |



Los dos métodos encontraron aproximaciones de la misma raíz. En esta ejecución, Newton-Raphson necesitó menos iteraciones. La comparación permite observar las diferencias entre ambos procedimientos sin tener que ejecutar cada uno por separado.



## 4. Errores frecuentes y consejos prácticos



### 4.1. El bundle UMD no se encuentra



**Problema:** al abrir el Playground, el indicador de estado informa que no se detectó el bundle UMD.



**Causa:** el archivo `dist/chuspanumeric.umd.js` no existe o no está disponible en la ruta esperada.



**Solución:**



1\. Volver a la carpeta raíz del repositorio.

2\. Ejecutar:



&#x20;  ```bash

&#x20;  npm run build

&#x20;  ```



3\. Comprobar que se haya generado `dist/chuspanumeric.umd.js`.

4\. Recargar `playground/index.html` en el navegador.



### 4.2. La expresión de la función está vacía



**Problema:** al pulsar **Ejecutar** con el campo de la función vacío, puede aparecer un error de sintaxis como:



```text

SyntaxError: Unexpected token ')'

```



**Causa:** el Playground necesita una expresión válida para compilar la función.



**Solución:**



- Comprobar que el campo `f(x)` no esté vacío.

- Introducir una expresión matemática válida.

- Revisar los paréntesis y operadores.

- Volver a ejecutar el método.



![Mensaje de error al ejecutar con la expresión vacía](./captura-05-error-expresion-vacia.png)



La captura muestra el error producido al intentar ejecutar Bisección con el campo de la función vacío. Es importante completar la expresión antes de ejecutar el cálculo.



### 4.3. Se intenta comparar un método consigo mismo



**Problema:** al seleccionar el mismo método en Método A y Método B y pulsar **Comparar métodos**, aparece el mensaje:



```text

Selecciona dos métodos distintos para comparar.

```



**Causa:** la comparación requiere dos métodos diferentes.



**Solución:** seleccionar un método distinto en cada selector y volver a pulsar **Comparar métodos**.



### 4.4. Los parámetros no corresponden al método



**Problema:** la ejecución puede fallar cuando los campos contienen valores vacíos, expresiones incorrectas o parámetros que no corresponden al procedimiento seleccionado.



**Solución:**



- Revisar que todos los campos necesarios estén completos.

- Utilizar valores numéricos válidos en los parámetros numéricos.

- Verificar que las expresiones matemáticas estén correctamente escritas.

- Consultar los parámetros que aparecen al pulsar **Cargar ejemplo**.

- Comprobar que los extremos y aproximaciones iniciales sean adecuados para el método.



### 4.5. No aparece una tabla de iteraciones



**Problema:** el área de resultados muestra:



```text

El resultado no incluye una tabla de iteraciones.

```



**Causa:** no todos los resultados proporcionan información de iteraciones en un formato que el Playground pueda mostrar como tabla.



**Solución:** consultar el resultado JSON para revisar la información disponible. La ausencia de una tabla no significa necesariamente que la ejecución haya fallado.



### Consejos prácticos



- Utilizar primero **Cargar ejemplo** para conocer los parámetros esperados.

- Comprobar el estado del bundle antes de ejecutar cálculos.

- Revisar los resultados JSON además de las tablas.

- Mantener una tolerancia adecuada al problema que se desea resolver.

- No confundir el tiempo de ejecución de una prueba con un valor fijo: puede variar entre ejecuciones.

- Al comparar métodos, seleccionar siempre dos opciones diferentes.



## 5. Navegación de la documentación



- [Índice general de la documentación](../README.md)

- [Capítulo 01. Inicio rápido e instalación](../01-inicio-rapido-instalacion/README.md)

- **Capítulo 02. Manual del Playground web** (capítulo actual).

- [Capítulo 03. Manual de la CLI y gráficos ASCII](../03-manual-de-la-cli-y-graficos-ascii/README.md)



**Fin del capítulo 02.**
