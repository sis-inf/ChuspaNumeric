# Manual de la CLI y gráficos ASCII



## 1. Propósito y objetivos



La interfaz de línea de comandos (CLI) de ChuspaNumeric permite ejecutar métodos numéricos desde una terminal, proporcionando sus parámetros mediante opciones. También permite consultar la ayuda y visualizar gráficamente la evolución del error de las iteraciones.



Esta guía explica cómo preparar el entorno, ejecutar los métodos disponibles, interpretar sus resultados y reconocer los errores más frecuentes.



### Objetivos



- Conocer los requisitos para utilizar la CLI.

- Ejecutar los métodos de Bisección y Newton-Raphson.

- Comprender los parámetros de entrada y la estructura de los resultados.

- Generar gráficos ASCII de convergencia.

- Identificar y solucionar errores habituales.



### Requisitos previos



- Node.js 16 o superior.

- npm, incluido con Node.js.

- El repositorio de ChuspaNumeric clonado localmente.

- Una terminal compatible con la ejecución de comandos de Node.js.



Para comprobar la versión de Node.js:



```bash

node --version

```



La CLI verifica que la versión principal de Node.js sea al menos 16. También consulta el registro de npm para comprobar si existe una versión más reciente del paquete. Esta consulta tiene un tiempo límite de dos segundos y, si falla, no impide continuar con la ejecución.



## 2. Preparación y uso de la CLI



### 2.1. Preparar el proyecto



Clona el repositorio e instala sus dependencias:



```bash

git clone https://github.com/sis-inf/ChuspaNumeric.git

cd ChuspaNumeric

npm install

```



Desde el repositorio, la CLI puede ejecutarse directamente con Node.js:



```bash

node src/cli/trazo-cli.js --help

```



El paquete también declara el comando `chuspanumeric` como ejecutable en su configuración `bin`. Cuando el paquete está instalado y el ejecutable está disponible en el entorno, puede utilizarse ese comando directamente.



### 2.2. Consultar la ayuda



Para mostrar los métodos disponibles y sus opciones:



```bash

node src/cli/trazo-cli.js --help

```



También se admite `-h`.



![Ayuda de la CLI de ChuspaNumeric](./captura-01-ayuda-cli.png)



### 2.3. Métodos disponibles



La CLI implementa los siguientes métodos:



| Método | Descripción |

|---|---|

| `biseccion` | Aproxima una raíz de una función dentro de un intervalo. |

| `newtonRaphson` | Aproxima una raíz utilizando la función, su derivada y un valor inicial. |



Para Newton-Raphson también se acepta el alias `newton-raphson`.



### 2.4. Opciones de Bisección



La estructura general es:



```bash

node src/cli/trazo-cli.js biseccion --f "funcion" --a valor --b valor [opciones]

```



| Opción | Descripción |

|---|---|

| `--f` | Expresión matemática de la función. |

| `--a` | Extremo izquierdo del intervalo. |

| `--b` | Extremo derecho del intervalo. |

| `--tol` | Tolerancia opcional. |

| `--tolerancia` | Alias de `--tol`. |

| `--maxIter` | Número máximo de iteraciones opcional. |

| `--grafico` | Muestra el gráfico ASCII del error por iteración. |



### 2.5. Opciones de Newton-Raphson



La estructura general es:



```bash

node src/cli/trazo-cli.js newtonRaphson --f "funcion" --df "derivada" --x0 valor [opciones]

```



| Opción | Descripción |

|---|---|

| `--f` | Expresión matemática de la función. |

| `--df` | Expresión matemática de la derivada. |

| `--x0` | Valor inicial de la aproximación. |

| `--tol` | Tolerancia opcional. |

| `--tolerancia` | Alias de `--tol`. |

| `--maxIter` | Número máximo de iteraciones opcional. |



### 2.6. Interpretar los resultados



Los métodos muestran un objeto JSON con información sobre la ejecución. Entre sus propiedades principales se encuentran:



- `resultado`: aproximación numérica obtenida.

- `iteraciones`: datos registrados durante el proceso.

- `convergio`: indica si el método alcanzó la convergencia.

- `mensaje`: descripción del resultado de la ejecución.

- `meta`: información del método, parámetros utilizados y tiempo de ejecución.



La información disponible dentro de `iteraciones` depende del método numérico ejecutado.



### 2.7. Generar gráficos ASCII



La opción `--grafico` permite representar la evolución del error de las iteraciones en la terminal.



Ejemplo:



```bash

node src/cli/trazo-cli.js biseccion --f "x^2-4" --a 0 --b 3 --tol 0.0001 --grafico

```



El gráfico presenta las columnas:



- \*\*Iteración:\*\* número de iteración.

- \*\*Error:\*\* error registrado durante esa iteración.

- \*\*Gráfico:\*\* barra proporcional al error respecto al mayor error registrado.



Las barras permiten observar visualmente cómo disminuye el error durante el proceso de convergencia.



![Gráfico ASCII de convergencia](./captura-03-grafico-ascii.png)



### 2.8. Autocompletado de comandos



El proyecto contiene archivos de autocompletado para Bash y Zsh:



- `src/cli/completion.bash`

- `src/cli/completion.zsh`



Sin embargo, sus sugerencias de comandos y opciones no coinciden con la CLI actual. Por ejemplo, incluyen comandos como `init` y `deploy`, que no aparecen entre los métodos disponibles.



Por esta razón, estos archivos no deben considerarse una referencia fiable para conocer los comandos admitidos. Se recomienda consultar `--help` para utilizar las opciones vigentes.



## 3. Ejemplos completos de ejecución



Los siguientes ejemplos se ejecutaron directamente desde el código fuente de ChuspaNumeric. Los resultados corresponden a las salidas obtenidas en la terminal.



### 3.1. Ejemplo 1: encontrar una raíz mediante Bisección



Se desea resolver:



\[

f(x)=x^2-4

\]



La raíz positiva esperada es \(x=2\). Para aproximarla se utiliza el intervalo \([0,3]\) y una tolerancia de `0.0001`.



**Comando:**



```bash

node src/cli/trazo-cli.js biseccion --f "x^2-4" --a 0 --b 3 --tol 0.0001

```



**Resultado obtenido:**



```json

{

&#x20; "resultado": 1.999969482421875,

&#x20; "convergio": true,

&#x20; "mensaje": "Convergió en 15 iteraciones.",

&#x20; "meta": {

&#x20;   "metodo": "biseccion",

&#x20;   "parametros": {

&#x20;     "a": 0,

&#x20;     "b": 3,

&#x20;     "tolerancia": 0.0001,

&#x20;     "maxIter": 100,

&#x20;     "timeoutMs": null

&#x20;   }

&#x20; }

}

```



El método convergió en 15 iteraciones y obtuvo una aproximación de `1.999969482421875`, cercana a la raíz exacta 2.



El último error registrado fue aproximadamente `0.000091552734375`, inferior a la tolerancia indicada.



![Ejecución del método de Bisección](./captura-02-resultado-biseccion.png)



### 3.2. Ejemplo 2: encontrar una raíz mediante Newton-Raphson



Se utiliza nuevamente la función:



\[

f(x)=x^2-4

\]



Su derivada es:



\[

f'(x)=2x

\]



Se establece como valor inicial \(x_0=3\) y una tolerancia de `0.0001`.



**Comando:**



```bash

node src/cli/trazo-cli.js newtonRaphson --f "x^2-4" --df "2*x" --x0 3 --tol 0.0001

```



**Resultado obtenido:**



```json

{

&#x20; "resultado": 2.000000000026214,

&#x20; "convergio": true,

&#x20; "mensaje": "Método convergió correctamente.",

&#x20; "meta": {

&#x20;   "metodo": "newton-raphson",

&#x20;   "parametros": {

&#x20;     "x0": 3,

&#x20;     "tolerancia": 0.0001,

&#x20;     "maxIter": 100,

&#x20;     "timeoutMs": null

&#x20;   }

&#x20; }

}

```



El método convergió en cuatro iteraciones. La evolución de las aproximaciones fue:



| Iteración | Aproximación | Error |

|---:|---:|---:|

| 1 | 3 | 0.8333333333 |

| 2 | 2.1666666667 | 0.1602564103 |

| 3 | 2.0064102564 | 0.0064000164 |

| 4 | 2.0000102400 | 0.0000102400 |



El resultado final fue `2.000000000026214`, muy cercano a la raíz exacta.



### 3.3. Comparación de los ejemplos



| Característica | Bisección | Newton-Raphson |

|---|---:|---:|

| Función | \(x^2-4\) | \(x^2-4\) |

| Valor inicial | Intervalo \([0, 3]\) | \(x_0=3\) |

| Tolerancia | 0.0001 | 0.0001 |

| Iteraciones | 15 | 4 |

| Convergencia | Sí | Sí |



En estos ejemplos, Newton-Raphson necesitó menos iteraciones. Esto no significa que siempre sea más conveniente: cada método tiene condiciones de aplicación y comportamiento propios.



## 4. Errores frecuentes y recomendaciones



Los siguientes mensajes se comprobaron ejecutando comandos que provocan los errores correspondientes.



### 4.1. Faltan parámetros obligatorios



**Comando que provoca el error:**



```bash

node src/cli/trazo-cli.js biseccion

```



*\*Mensaje mostrado:\*\*



```text

Error: Debe proporcionar --f, --a y --b.

```



*\*Causa:\*\* no se proporcionaron la función ni los extremos del intervalo.



*\*Solución:\*\* incluir los tres parámetros obligatorios:



```bash

node src/cli/trazo-cli.js biseccion --f "x^2-4" --a 0 --b 3

```



### 4.2. Expresión matemática inválida



**Comando que provoca el error:**



```bash

node src/cli/trazo-cli.js biseccion --f "x^2-" --a 0 --b 3

```



*\*Mensaje mostrado:\*\*



```text

Error: Expresión matemática inválida en --f.

```



*\*Causa:\*\* la expresión proporcionada no tiene una sintaxis matemática válida.



*\*Solución:\*\* revisar los operadores, paréntesis y variables de la función. Por ejemplo:



```bash

--f "x^2-4"

```



### 4.3. Parámetro numérico inválido



**Comando que provoca el error:**



```bash

node src/cli/trazo-cli.js biseccion --f "x^2-4" --a abc --b 3

```



*\*Mensaje mostrado:\*\*



```text

Error: El parámetro --a debe ser un número válido.

```



*\*Causa:\*\* el valor proporcionado para `--a` no puede convertirse en un número finito.



*\*Solución:\*\* utilizar un valor numérico válido:



```bash

--a 0 --b 3

```



### 4.4. Recomendaciones generales



- Consultar la ayuda con `--help` antes de ejecutar un método.

- Comprobar que las expresiones matemáticas estén correctamente escritas.

- Verificar que los parámetros numéricos sean válidos.

- Elegir una tolerancia apropiada para el problema.

- Revisar `convergio` y `mensaje` antes de interpretar el resultado como una solución satisfactoria.

- En Newton-Raphson, proporcionar tanto la función como su derivada.

- Consultar los resultados de las iteraciones para comprender el comportamiento del método.



## 5. Navegación y documentación relacionada



Esta guía forma parte de la documentación de usuario de ChuspaNumeric.



- [README principal del proyecto](../../../README.md)

- [Guía de integración numérica](../07-guia-integracion-numerica/README.md)

- [Guía de ecuaciones diferenciales ordinarias](../08-guia-ecuaciones-diferenciales-edo/README.md)

- [Guía de álgebra matricial y vectores](../10-guia-algebra-matricial-y-vectores/README.md)



### Capítulos relacionados pendientes de integración



Los siguientes destinos forman parte de la navegación prevista de la documentación, pero no están presentes en la rama `dev` utilizada para elaborar esta guía:



- Capítulo 02: Manual del Playground web (`02-manual-del-playground-web/README.md`).

- Capítulo 04: pendiente de identificar e integrar su ruta definitiva.

- Índice general de documentación de usuario (`docs/usuario/README.md`).



Cuando esos documentos se integren en la rama correspondiente, podrán incorporarse sus enlaces relativos definitivos.



---



**Fin del manual de la CLI y gráficos ASCII de ChuspaNumeric.**
