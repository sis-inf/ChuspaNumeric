# Capítulo 04 — Entendiendo el resultado y los errores

## 1. Propósito y qué aprenderás en este capítulo

Todos los métodos numéricos iterativos de **ChuspaNumeric** (`trazo`) devuelven una estructura de respuesta estándar y utilizan clases de error tipadas cuando los datos de entrada o el dominio matemático impiden calcular una solución válida.

Al finalizar este capítulo sabrás:
* Interpretar cada campo del objeto de resultado (`resultado`, `iteraciones`, `convergio`, `mensaje` y `meta`).
* Distinguir entre una ejecución exitosa (`convergio: true`), una ejecución que agotó sus iteraciones sin alcanzar la precisión deseada (`convergio: false`) y una excepción por parámetros inválidos.
* Configurar correctamente los parámetros `tolerancia` y `maxIter` en métodos como `biseccion`.
* Identificar y resolver las excepciones tipadas (`ErrorParametros`, `ErrorDominio`, `ErrorNoConverge`, `ErrorDivisionPorCero`, `ErrorSingularidad`, `ErrorDimensiones`).

### Requisitos previos
* Tener **Node.js 16 o superior** instalado y el repositorio de **ChuspaNumeric** disponible en local.
* Haber revisado los conceptos básicos de ejecución de métodos desde la biblioteca o la CLI.

---

## 2. Explicación detallada paso a paso

### 2.1. Anatomía del objeto de resultado estándar

Cuando invocas un método iterativo como `biseccion`, la función devuelve un objeto con cinco propiedades principales:

1. **`resultado`:** Valor numérico final alcanzado en la última iteración (o `NaN` si no pudo evaluarse).
2. **`convergio`:** Valor booleano (`true` o `false`) que indica si se cumplió el criterio de parada dentro del límite de iteraciones permitido (`maxIter`).
3. **`iteraciones`:** Arreglo con el historial detallado paso a paso (número de iteración, aproximación, evaluación de la función y error estimado).
4. **`mensaje`:** Descripción legible en español del motivo por el cual finalizó el algoritmo (convergencia alcanzada o límite de iteraciones).
5. **`meta`:** Metadatos de auditoría de la ejecución, incluyendo el nombre del método, los parámetros efectivos utilizados (`meta.parametros.tolerancia`, `meta.parametros.maxIter`, etc.) y el tiempo de ejecución.

### 2.2. Parámetros reales de control (`tolerancia` y `maxIter`)

* **`tolerancia`:** Umbral positivo que define el error máximo permitido para considerar que el método ha convergido (por defecto `1e-6`). **Nota:** el nombre exacto del parámetro es `tolerancia` (si se escribe `tol`, el método lo ignora y aplica el valor por defecto `1e-6`).
* **`maxIter`:** Número entero positivo máximo de iteraciones antes de detener la búsqueda (por defecto `100`).

### 2.3. Diferencia entre `convergio: false` y una excepción lanzada

* **No convergencia (`convergio: false`):** Los parámetros de entrada son válidos, el algoritmo ejecuta todas las iteraciones permitidas (`maxIter`), pero el error sigue siendo mayor que `tolerancia`. No lanza excepción; retorna el objeto de resultado con `convergio: false` y el mejor valor aproximado alcanzado.
* **Excepción tipada (`throw new Error...`):** Ocurre antes o durante el cálculo cuando se viola una precondición matemática o de tipos (por ejemplo `tolerancia <= 0`, intervalo sin cambio de signo o división por cero). En ese caso el método interrumpe la ejecución y lanza una instancia de `ErrorTrazo`.

### 2.4. Jerarquía de errores tipados en ChuspaNumeric

| Clase de error | Cuándo se lanza |
| :--- | :--- |
| **`ErrorParametros`** | Parámetros fuera de rango o tipo inválido (por ejemplo `tolerancia <= 0`, `maxIter <= 0` o `a >= b`). |
| **`ErrorDominio`** | La función no está definida o devuelve `NaN` / `Infinity` en el punto evaluado (o no hay cambio de signo en el intervalo). |
| **`ErrorNoConverge`** | Métodos que exigen convergencia obligatoria agotan `maxIter` sin estabilizarse. |
| **`ErrorDivisionPorCero`** | Aparece un divisor nulo o menor que el épsilon de máquina durante el cálculo (por ejemplo derivada nula en Newton-Raphson). |
| **`ErrorSingularidad`** | Matriz singular o determinante nulo en sistemas lineales (`LU`, `Gauss`, inversa). |
| **`ErrorDimensiones`** | Matrices o vectores con dimensiones incompatibles para la operación solicitada. |

---

## 3. Ejemplos completos de principio a fin

### Ejemplo 1: Ejecución convergente con `tolerancia` y `maxIter` (`convergio: true`)

**Objetivo:** Encontrar la raíz de $f(x) = x^3 - x - 2$ en el intervalo $[1, 2]$ con `tolerancia: 1e-6` y `maxIter: 100` inspeccionando todos los campos del resultado.

#### Pasos de ejecución
1. Abre una terminal en la raíz del repositorio **ChuspaNumeric** e invoca `biseccion` pasando `tolerancia: 1e-6` y `maxIter: 100`.
2. Verifica que `convergio` sea `true` y revisa en `meta.parametros` que `tolerancia` registró `0.000001`.
3. Inspecciona `resultado` y el número total de pasos en `iteraciones.length`.

#### Resultado exacto obtenido
* **`resultado`:** `1.5213794708251953`
* **`convergio`:** `true`
* **`totalIteraciones`:** `20`
* **`meta.parametros.tolerancia`:** `0.000001`

![Resultado convergente de bisección mostrando convergio true y metadatos](./captura-01-resultado-convergente.png)

**¿Qué se observa en pantalla?**  
En la captura anterior se observa la ejecución de `biseccion` sobre $f(x) = x^3 - x - 2$ en $[1, 2]$ con `tolerancia: 1e-6`. La salida confirma `convergio: true` tras `20` iteraciones, muestra la raíz aproximada `1.5213794708251953` y refleja en `meta.parametros` el valor efectivo `tolerancia: 0.000001`.

---

### Ejemplo 2: Caso sin convergencia (`convergio: false`) y captura de `ErrorParametros`

**Objetivo:** Comprobar cómo responde `biseccion` cuando se limita `maxIter: 3` con `tolerancia: 1e-12` (no converge) y cómo lanza `ErrorParametros` cuando se pasa `tolerancia: -0.01`.

#### Pasos de ejecución
1. Ejecuta `biseccion` sobre $f(x) = x^3 - x - 2$ en $[1, 2]$ con `tolerancia: 1e-12` y `maxIter: 3` para forzar el agotamiento de iteraciones.
2. Verifica que el objeto retornado contenga `convergio: false` sin lanzar excepción.
3. En un bloque `try / catch`, invoca `biseccion` con `tolerancia: -0.01` y captura el error lanzado.

#### Resultado exacto obtenido
* **Caso `maxIter: 3`:** `convergio: false`, `resultado: 1.625`
* **Caso `tolerancia: -0.01`:** lanza `ErrorParametros: 'tolerancia' debe ser mayor a cero.`

![Salida de caso sin convergencia y excepción ErrorParametros con tolerancia negativa](./captura-02-no-converge-y-error.png)

**¿Qué se observa en pantalla?**  
La captura muestra ambos comportamientos diferenciados: en primer lugar, al restringir a `maxIter: 3` con `tolerancia: 1e-12`, el método devuelve `convergio: false` con la aproximación parcial `1.625`; en segundo lugar, al pasar `tolerancia: -0.01`, se captura la excepción tipada `ErrorParametros` con el mensaje `'tolerancia' debe ser mayor a cero.`.

---

## 4. Errores frecuentes y consejos prácticos

| Problema habitual | Causa | Cómo resolverlo |
| :--- | :--- | :--- |
| **El método siempre ejecuta 20 iteraciones e ignora la precisión configurada** | Se pasó `tol` en lugar de `tolerancia` en el objeto de opciones de `biseccion`, por lo que usa el valor por defecto `1e-6`. | Utiliza siempre el nombre de propiedad exacto **`tolerancia`** (por ejemplo `tolerancia: 1e-8`). |
| **`ErrorParametros: 'tolerancia' debe ser mayor a cero.`** | Se ingresó `tolerancia: 0`, un número negativo (`-0.01`) o un valor no numérico (`NaN`). | Asegúrate de pasar un número finito estrictamente positivo (`tolerancia > 0`). |
| **`ErrorParametros` o `ErrorDominio` por intervalo sin cambio de signo** | En `biseccion` o `reglaFalsa`, $f(a)$ y $f(b)$ tienen el mismo signo ($f(a) \cdot f(b) > 0$), por lo que no se garantiza una raíz en $[a, b]$. | Verifica previamente los signos en los extremos o grafica la función para elegir un intervalo $[a, b]$ donde $f(a)$ y $f(b)$ tengan signos opuestos. |
| **El método retorna `convergio: false` en funciones válidas** | `maxIter` es demasiado pequeño para la `tolerancia` exigida, o la función tiene pendiente muy plana cerca de la raíz. | Incrementa `maxIter` (por ejemplo de `100` a `500`) o ajusta `tolerancia` a una precisión acorde con el problema. |

---

## 5. Navegación del manual

* [Volver al índice general del manual de usuario](../README.md)
* [Capítulo anterior: Capítulo 03 — Manual de la CLI y gráficos ASCII](../03-manual-de-la-cli-y-graficos-ascii/README.md)
* [Capítulo siguiente: Capítulo 05 — Guía práctica de ecuaciones no lineales](../05-guia-ecuaciones-no-lineales/README.md)
