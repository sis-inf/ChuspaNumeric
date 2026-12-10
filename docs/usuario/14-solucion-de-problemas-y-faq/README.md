# 14. Solución de problemas y preguntas frecuentes

## Propósito

Este capítulo reúne los problemas más habituales al usar ChuspaNumeric y explica cómo reconocerlos y resolverlos. Cada caso sigue el mismo orden: qué ves (síntoma), por qué ocurre (causa) y qué hacer (solución).

### Qué aprenderás

- A distinguir un método que **no converge** de un método que **lanza un error**.
- A corregir los errores más comunes de bisección, Newton-Raphson y eliminación gaussiana.
- A reconocer un sistema de ecuaciones mal condicionado.
- A importar la biblioteca correctamente y a identificar sus errores.
- A comprobar que el Playground cargó la biblioteca.

### Requisitos

- Node.js instalado. Los ejemplos de este capítulo se comprobaron con Node.js v24.22.1.
- ChuspaNumeric instalado en tu proyecto, o el repositorio descargado con las dependencias instaladas (`npm ci`) y la biblioteca generada (`npm run build`).
- Para la sección del Playground, un navegador web.

## Explicación paso a paso

### 1. El método no converge

**Síntoma.** El método termina sin mostrar ningún error, pero el resultado tiene `convergio: false` y un mensaje como «Se alcanzó el máximo de 5 iteraciones sin converger.».

**Causa.** Los métodos iterativos se detienen al alcanzar el número máximo de iteraciones (`maxIter`), aunque todavía no hayan llegado a la tolerancia pedida. En ese caso **no se lanza un error**: el método devuelve la última aproximación, que puede no ser suficientemente precisa.

**Solución.**

1. Revisa siempre `convergio` antes de usar `resultado`.
2. Si es `false`, aumenta `maxIter` o usa una tolerancia menos exigente.
3. Si aun así no converge, revisa que el intervalo o el valor inicial sean adecuados para el problema.

Si no indicas estos valores, la bisección usa `tolerancia: 1e-6` y `maxIter: 100`.

En la siguiente captura se ejecuta la bisección de f(x) = x² − 4 en el intervalo [0, 3] con tolerancia 1e-4 y solo 5 iteraciones como máximo:

![Terminal con la bisección de x² − 4 en [0, 3] limitada a 5 iteraciones: resultado 1.96875, convergio false y el mensaje de que se alcanzó el máximo de 5 iteraciones sin converger](./captura-01-biseccion-no-converge.png)

En la captura se ve el código ejecutado (con `maxIter: 5`) y su salida. El resultado `1.96875` se acerca a la raíz real (2), pero `convergio` es `false`: 5 iteraciones no bastan para alcanzar la tolerancia 1e-4. El mensaje lo indica de forma explícita.

Con el mismo problema y suficientes iteraciones, el método sí converge. Esta captura muestra el Playground con f(x) = x^2 - 4, a = 0, b = 3 y tolerancia 0,0001:

![Playground con el resultado de la bisección de x^2 - 4 en [0, 3]: convergio true, mensaje «Convergió en 15 iteraciones.» y la tabla de iteraciones con 15 filas](./captura-02-biseccion-corregida.png)

En la parte superior se ve `"convergio": true` y el mensaje «Convergió en 15 iteraciones.». Debajo, la tabla de iteraciones muestra cómo el intervalo [a, b] se reduce en cada paso, hasta que en la fila 15 el punto medio `c` vale 1.999969482421875.

### 2. El intervalo no tiene cambio de signo

**Síntoma.** La bisección lanza un error `ErrorParametros` con un mensaje como este:

```
ChuspaNumeric.biseccion: f(a) · f(b) >= 0. f(0) = 1, f(3) = 10. El intervalo [a, b] debe contener un cambio de signo.
```

**Causa.** La bisección necesita que f(a) y f(b) tengan signos opuestos; así se asegura de que hay una raíz entre a y b. En el ejemplo, f(x) = x² + 1 es positiva en 0 y en 3 (de hecho, no tiene raíces reales).

**Solución.**

1. Evalúa f en los extremos del intervalo antes de llamar al método.
2. Elige a y b de modo que un valor sea negativo y el otro positivo.
3. Si la función no cambia de signo en ningún intervalo, puede que no tenga raíces reales.

### 3. La derivada es cero (Newton-Raphson)

**Síntoma.** Newton-Raphson lanza un error `ErrorDominio`:

```
ChuspaNumeric.newtonRaphson: la derivada es cero en x = 0.
```

**Causa.** Cada paso de Newton-Raphson divide entre la derivada. Si la derivada vale cero en el punto actual, el método no puede continuar. Con f(x) = x² − 4, la derivada es 2x, que vale cero en x0 = 0.

**Solución.** Elige otro valor inicial `x0` donde la derivada no sea cero, preferiblemente cerca de la raíz. Con `x0: 1`, el método converge a 2.

### 4. La matriz es singular o está mal condicionada

**Síntoma A: el sistema no se puede resolver.** La eliminación gaussiana lanza un error `ErrorDominio`:

```
ChuspaNumeric.gauss: pivote nulo en la columna 2. El sistema no puede resolverse con este método sin pivoteo.
```

**Causa.** En la matriz [[1, 2], [2, 4]], la segunda fila es el doble de la primera. La matriz es singular: el sistema no tiene una solución única.

**Solución.** Revisa los datos: suele tratarse de ecuaciones repetidas o proporcionales. Si el sistema está bien planteado, comprueba que ninguna ecuación sea combinación de las demás.

**Síntoma B: el sistema se resuelve, pero con una advertencia.** El resultado se obtiene, pero el mensaje dice «El sistema se resolvió con 1 advertencia(s) de inestabilidad numérica.» y la lista `warnings` contiene un texto como este:

```
Pivote pequeño detectado en columna 2 (|pivote|/||A||∞ = 5.00e-12). Posible inestabilidad numérica en el resultado.
```

**Causa.** La matriz está **mal condicionada**: es casi singular. En un sistema así, cambios muy pequeños en los datos pueden producir cambios grandes en la solución, así que el resultado puede no ser fiable.

**Solución.**

1. Revisa siempre la lista `warnings` cuando exista.
2. Para medir el problema, usa `calcularNumeroCondicion(A, inversaA)`, que recibe la matriz y su inversa. Cuanto mayor es el número, más sensible es el sistema. Por ejemplo, para A = [[1, 1], [1, 1.0001]] el número de condición es aproximadamente 40 002, un valor muy alto.
3. Si es posible, reformula el problema o revisa la precisión de los datos de entrada.

### 5. Importación: usa el paquete, no los archivos internos

**Síntoma.** Al importar un archivo interno de la biblioteca, Node.js muestra el error `ERR_PACKAGE_PATH_NOT_EXPORTED`. Por ejemplo:

```js
import("chuspanumeric/src/core/errores.js"); // falla con ERR_PACKAGE_PATH_NOT_EXPORTED
```

**Causa.** El paquete solo permite importar su punto de entrada principal, `"chuspanumeric"`. Los archivos de la carpeta `src` no son accesibles desde fuera del paquete.

**Solución.**

1. Importa siempre desde el paquete:

   ```js
   import { biseccion, newtonRaphson, gauss } from "chuspanumeric";
   ```

   Si tu proyecto usa CommonJS (`require`), el paquete también ofrece una entrada para ese formato.

2. Las clases de error (`ErrorParametros`, `ErrorDominio`, etc.) **no** se exportan desde el paquete, así que no puedes usar `instanceof`. Para saber qué error ocurrió, revisa `error.name` y `error.message`:

   ```js
   try {
     // ... llamada a un método
   } catch (error) {
     if (error.name === "ErrorParametros") {
       console.log("Revisa los datos de entrada:", error.message);
     } else {
       console.log(error.name, error.message);
     }
   }
   ```

### 6. El Playground no carga la biblioteca

**Síntoma.** Al abrir `playground/index.html`, el mensaje de estado no confirma la carga de la biblioteca y los métodos no responden.

**Causa.** El Playground usa la versión de la biblioteca preparada para el navegador, que se genera en la carpeta `dist`. Esa carpeta no viene incluida en el repositorio: hay que generarla.

**Solución.**

1. En la carpeta raíz del repositorio, instala las dependencias y genera la biblioteca:

   ```bash
   npm ci
   npm run build
   ```

2. Vuelve a abrir `playground/index.html` (o recarga la página con F5).
3. Comprueba que el mensaje de estado diga:

   ```
   Bundle UMD cargado correctamente desde ../dist/chuspanumeric.umd.js.
   ```

## Ejemplos completos

Los ejemplos se pueden guardar en un archivo `.mjs` y ejecutar con `node nombre-del-archivo.mjs`.

### Ejemplo 1: bisección, de la no convergencia a la convergencia

```js
import { biseccion } from "chuspanumeric";

const f = (x) => x * x - 4;

// Con solo 5 iteraciones no alcanza la tolerancia
const corto = biseccion({ f, a: 0, b: 3, tolerancia: 1e-4, maxIter: 5 });
console.log(corto.resultado); // 1.96875
console.log(corto.convergio); // false
console.log(corto.mensaje);   // Se alcanzó el máximo de 5 iteraciones sin converger.

// Con suficientes iteraciones, converge
const completo = biseccion({ f, a: 0, b: 3, tolerancia: 1e-4, maxIter: 50 });
console.log(completo.resultado); // 1.999969482421875
console.log(completo.convergio); // true
console.log(completo.mensaje);   // Convergió en 15 iteraciones.

// Intervalo sin cambio de signo: lanza un error
try {
  biseccion({ f: (x) => x * x + 1, a: 0, b: 3, tolerancia: 1e-4, maxIter: 50 });
} catch (error) {
  console.log(error.name);    // ErrorParametros
  console.log(error.message); // ChuspaNumeric.biseccion: f(a) · f(b) >= 0. ...
}
```

### Ejemplo 2: Newton-Raphson con derivada cero y su corrección

```js
import { newtonRaphson } from "chuspanumeric";

const f = (x) => x * x - 4;
const df = (x) => 2 * x;

try {
  newtonRaphson({ f, df, x0: 0 });
} catch (error) {
  console.log(error.name);    // ErrorDominio
  console.log(error.message); // ChuspaNumeric.newtonRaphson: la derivada es cero en x = 0.
}

const r = newtonRaphson({ f, df, x0: 1 });
console.log(r.resultado);          // 2.000000000000002
console.log(r.convergio);          // true
console.log(r.iteraciones.length); // 5
console.log(r.mensaje);            // Método convergió correctamente.
```

### Ejemplo 3: eliminación gaussiana, sistema normal, singular y mal condicionado

```js
import { gauss } from "chuspanumeric";

// Sistema normal
const normal = gauss({ A: [[2, 1], [1, 3]], b: [3, 5] });
console.log(normal.resultado); // [ 0.8, 1.4 ]
console.log(normal.mensaje);   // El sistema de ecuaciones se resolvió con éxito.

// Matriz singular: lanza un error
try {
  gauss({ A: [[1, 2], [2, 4]], b: [3, 6] });
} catch (error) {
  console.log(error.name);    // ErrorDominio
  console.log(error.message); // ChuspaNumeric.gauss: pivote nulo en la columna 2. ...
}

// Matriz mal condicionada: resuelve, pero avisa
const delicado = gauss({ A: [[1, 1], [1, 1.00000000001]], b: [2, 2.00000000001] });
console.log(delicado.resultado); // [ 1, 1 ]
console.log(delicado.mensaje);   // El sistema se resolvió con 1 advertencia(s) de inestabilidad numérica.
console.log(delicado.warnings);  // [ 'Pivote pequeño detectado en columna 2 ...' ]
```

## Errores frecuentes

| Error o síntoma | Causa probable | Qué hacer |
| --- | --- | --- |
| `convergio: false` y «Se alcanzó el máximo de N iteraciones sin converger.» | Pocas iteraciones para la tolerancia pedida. | Aumenta `maxIter` o relaja la tolerancia. Revisa siempre `convergio`. |
| `ErrorParametros`: «f(a) · f(b) >= 0 … debe contener un cambio de signo.» | f(a) y f(b) tienen el mismo signo. | Elige un intervalo donde f cambie de signo. |
| `ErrorDominio`: «la derivada es cero en x = …» | El valor inicial anula la derivada (Newton-Raphson). | Cambia `x0` por un valor cercano a la raíz con derivada distinta de cero. |
| `ErrorDominio`: «pivote nulo en la columna …» | La matriz es singular. | Revisa si hay ecuaciones repetidas o proporcionales. |
| Mensaje con «advertencia(s) de inestabilidad numérica» y lista `warnings` | La matriz está mal condicionada. | Desconfía del resultado; calcula el número de condición y revisa los datos. |
| `ERR_PACKAGE_PATH_NOT_EXPORTED` | Importaste un archivo interno del paquete. | Importa desde `"chuspanumeric"`. |
| `instanceof ErrorParametros` no funciona | Las clases de error no se exportan. | Compara `error.name` y lee `error.message`. |
| El Playground no confirma la carga de la biblioteca | No se generó la carpeta `dist`. | Ejecuta `npm ci` y `npm run build` y recarga la página. |

## Navegación

- [Índice del manual de usuario](../README.md)
- Anterior: [13. Ejemplos de clase y laboratorio](../13-ejemplos-de-clase-y-laboratorio/README.md)
- Siguiente: [Volver al índice del manual](../README.md)
