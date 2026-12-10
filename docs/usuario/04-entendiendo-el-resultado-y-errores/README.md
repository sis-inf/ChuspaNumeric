# Capítulo 04 — Cómo leer resultados, tolerancias y errores

## 1. Propósito y qué aprenderás en este capítulo

En **ChuspaNumeric** (`trazo`), todos los métodos numéricos devuelven una estructura de respuesta uniforme y lanzan errores tipados cuando detectan entradas inválidas o condiciones matemáticas imposibles. Aprender a interpretar estas respuestas te permite verificar si un cálculo alcanzó la precisión deseada, auditar paso a paso su evolución y diagnosticar de inmediato cualquier problema en tus datos.

Al finalizar este capítulo sabrás:
* Leer e interpretar cada campo del objeto de resultado (`resultado`, `iteraciones`, `convergio`, `mensaje` y `meta`).
* Elegir valores adecuados para la **tolerancia** (`tol`) y el **límite máximo de iteraciones** (`maxIter`) según el problema.
* Identificar y resolver los errores tipados de ChuspaNumeric (`ErrorParametros`, `ErrorTamano` y `ErrorDominio`).

### Requisitos previos
* Tener **Node.js 16 o superior** instalado y el repositorio de **ChuspaNumeric** disponible en local.
* Haber completado los capítulos de instalación y uso básico de la CLI o biblioteca.

---

## 2. Explicación detallada paso a paso

### 2.1. Estructura del objeto de resultado uniforme
Cuando ejecutas cualquier algoritmo de ChuspaNumeric (por ejemplo `biseccion`, `newtonRaphson`, `gaussSeidel` o `lagrange`), obtienes un objeto estándar con cinco propiedades principales:

| Clave | Tipo | Significado para el usuario |
| :--- | :--- | :--- |
| **`resultado`** | `number` \| `Array` \| `Object` | El valor numérico final calculado (raíz aproximada, vector solución, integral o evaluación). |
| **`iteraciones`** | `Array<Object>` | Historial paso a paso del cálculo. Cada elemento contiene los valores intermedios de esa iteración (aproximación actual, error estimado, tramo o residual), útil para auditar cómo avanzó el método. |
| **`convergio`** | `boolean` | Indica si el algoritmo alcanzó el criterio de parada dentro del límite de iteraciones (`true`) o si se detuvo antes de lograr la precisión pedida (`false`). **Revísalo siempre antes de confiar en `resultado`.** |
| **`mensaje`** | `string` | Descripción legible en español del desenlace del cálculo (por ejemplo, confirmación de convergencia o aviso de máximo de iteraciones alcanzado). |
| **`meta`** | `Object` | Metadatos técnicos de trazabilidad con tres subclaves:<br>• **`meta.metodo`**: nombre del algoritmo ejecutado.<br>• **`meta.parametros`**: copia de los parámetros y tolerancias usados.<br>• **`meta.tiempo_ms`**: tiempo de ejecución medido en milisegundos. |

---

### 2.2. Cómo elegir `tol` (tolerancia) y `maxIter` (iteraciones máximas)
En los métodos iterativos (como `biseccion`, `newtonRaphson`, `secante` o `gaussSeidel`), el algoritmo repite el cálculo hasta que el error estimado cae por debajo de `tol` o se alcanza `maxIter`:

1. **Elección de la tolerancia (`tol`):**
   * Para estimaciones rápidas o gráficos: `tol: 1e-4` o `1e-6` (4 a 6 cifras decimales exactas).
   * Para cálculos científicos o de ingeniería estándar: `tol: 1e-8` o `1e-10`.
   * **Precaución:** No uses valores menores a `1e-15`, ya que alcanzan el límite de precisión de punto flotante IEEE 754 (64 bits) y el error de redondeo puede impedir que el algoritmo termine.
2. **Elección de `maxIter`:**
   * **Métodos de convergencia cuadrática (`newtonRaphson`, `halley`):** suelen converger en **5 a 15 iteraciones**; un `maxIter: 50` o `100` es más que suficiente.
   * **Métodos de convergencia lineal (`biseccion`, `puntoFijo`, `jacobi`, `gaussSeidel`):** requieren más pasos; usa `maxIter: 100` a `500` según lo estrecha que sea tu tolerancia.

---

### 2.3. Guía de tipos de error en ChuspaNumeric
Cuando los datos de entrada violan las reglas del algoritmo, ChuspaNumeric detiene la ejecución lanzando un error específico con mensaje descriptivo:

1. **`ErrorParametros`:**
   * **Cuándo ocurre:** Se pasa un argumento con tipo incorrecto, falta un parámetro obligatorio, `tol <= 0`, `maxIter < 1`, existen nodos $x$ duplicados en interpolación o los puntos no están ordenados cuando el método lo exige.
   * **Cómo actuar:** Revisa los nombres, tipos y rangos de los parámetros enviados al método.
2. **`ErrorTamano`:**
   * **Cuándo ocurre:** Las dimensiones de arreglos, vectores o matrices no coinciden (por ejemplo, una matriz $A$ de $3 \times 3$ con un vector $b$ de 2 elementos, o vectores `xs` e `ys` de distinta longitud).
   * **Cómo actuar:** Verifica que todas las filas de tus matrices tengan el mismo número de columnas y que los vectores asociados compartan longitud.
3. **`ErrorDominio`:**
   * **Cuándo ocurre:** Los valores son válidos en tipo y tamaño, pero incumplen una condición matemática del método (por ejemplo, intervalo sin cambio de signo $f(a) \cdot f(b) > 0$ en `biseccion`, división por cero en la derivada de `newtonRaphson` o matriz singular sin inversa).
   * **Cómo actuar:** Ajusta el intervalo inicial, cambia el punto de partida $x_0$ o verifica que el problema tenga solución única en ese dominio.

---

## 3. Ejemplos completos de principio a fin

### Ejemplo 1: Lectura de un resultado convergente (`convergio: true`) con `biseccion`

**Objetivo:** Encontrar la raíz de $f(x) = x^3 - x - 2$ en el intervalo $[1, 2]$ con una tolerancia de `1e-6` y analizar cada campo del objeto devuelto.

#### Pasos de ejecución
1. Abre una terminal en la raíz del repositorio **ChuspaNumeric**.
2. Ejecuta el siguiente comando con Node.js:
   ```bash
   node -e "import('./src/index.js').then(({ biseccion }) => {
     const res = biseccion({
       f: (x) => x ** 3 - x - 2,
       a: 1,
       b: 2,
       tol: 1e-6,
       maxIter: 100,
     });
     console.log({
       resultado: res.resultado,
       convergio: res.convergio,
       totalIteraciones: res.iteraciones.length,
       mensaje: res.mensaje,
       meta: res.meta,
     });
   });"