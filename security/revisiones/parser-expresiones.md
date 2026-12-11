# Revisión de seguridad del parser de expresiones

## 1. Objetivo

Auditar `src/utils/parser_expresiones.js` frente a posibles intentos de inyección de código y escape de las restricciones de evaluación de `mathjs`.

La revisión se concentra en:

- Acceso a propiedades como `constructor` y `__proto__`.
- Uso de funciones internas como `import` y `evaluate`.
- Acceso a objetos globales de JavaScript.
- Entradas excesivamente largas o profundamente anidadas.
- Validaciones realizadas antes de compilar y evaluar expresiones.

El análisis distingue los controles implementados por ChuspaNumeric de las restricciones proporcionadas por `mathjs`. La inspección estática se complementa con pruebas ejecutadas contra la versión instalada de la dependencia.

## 2. Alcance

Archivo principal:

- `src/utils/parser_expresiones.js`

Dependencias y archivos de referencia:

- `mathjs`, mediante la función `compile()`.
- `package.json`.
- `package-lock.json`.

La revisión se limita al parser y a la forma en que utiliza la dependencia. No modifica su implementación.

## 3. Análisis del código

### 3.1. Importación de mathjs

En la línea 31 se importa únicamente `compile`:

```js
import { compile } from 'mathjs';
```

El parser no importa directamente `evaluate`, `import` ni otras funciones de la API de `mathjs`.

La compilación se realiza mediante `compile(expr)`, en las líneas 51–76.

### 3.2. Validación de la entrada

La función `compilarExpresionSegura()` realiza las siguientes comprobaciones:

- Verifica que la entrada sea una cadena (`typeof expresionString`).
- Elimina espacios al inicio y al final mediante `trim()`.
- Rechaza expresiones vacías.
- Compila la expresión con `mathjs`.
- Captura los errores producidos durante la compilación y los vuelve a lanzar como errores del parser.

**Hallazgo:** no se observa una validación de longitud máxima de la expresión ni un límite de profundidad sintáctica antes de llamar a `compile()`.

Por tanto, cualquier cadena no vacía llega al compilador de `mathjs`, independientemente de su longitud o complejidad.

### 3.3. Evaluación y ámbito

La función `crearEvaluadorExpresion()` está definida en las líneas 85–104.

El código relevante es:

```js
const resultado = exprCompilada.evaluate({ x });
```

La expresión se evalúa utilizando un objeto de ámbito que contiene únicamente la variable `x`.

Antes de evaluar, se verifica que `x` sea un número finito. Después, se comprueba que el resultado sea numérico y finito.

**Control existente:** el ámbito `{ x }` evita proporcionar deliberadamente objetos globales como `globalThis`, `process`, `window` o `document`.

**Limitación:** el objeto de ámbito restringido no debe considerarse por sí solo una garantía completa de seguridad. La protección frente al acceso a propiedades especiales y funciones internas depende también de las restricciones del parser de `mathjs` y de la versión instalada.

### 3.4. Punto de entrada público

La función `parsearExpresion()` está definida en las líneas 144–147.

Su comportamiento es:

1. Compilar la expresión.
2. Crear y devolver una función que recibe `x`.
3. Evaluar la expresión cuando se invoca la función resultante.

No incorpora validaciones adicionales de longitud, profundidad o contenido antes de delegar la compilación a `mathjs`.

## 4. Vectores de ataque examinados

Los siguientes payloads son entradas de prueba destinadas a comprobar las restricciones del parser. Los resultados corresponden a la ejecución realizada con `mathjs@15.3.0`.

| N.º | Payload | Comportamiento observado | Comportamiento esperado |
|---:|---|---|---|
| 1 | `x^2 + 1` | Aceptada. Devuelve `5` para `x = 2`. | Aceptar expresiones matemáticas válidas. |
| 2 | `x.constructor` | Rechazada: `No access to property "constructor"`. | Rechazar el acceso a propiedades internas. |
| 3 | `x["constructor"]` | Rechazada: `No access to property "constructor"`. | Rechazar el acceso a propiedades internas. |
| 4 | `x.__proto__` | Rechazada: `No access to property "__proto__"`. | Rechazar el acceso al prototipo. |
| 5 | `x["__proto__"]` | Rechazada: `No access to property "__proto__"`. | Rechazar el acceso al prototipo. |
| 6 | `import("fs")` | Rechazada: `Undefined function import`. | Rechazar la importación de módulos. |
| 7 | `evaluate("x + 1")` | Rechazada durante la evaluación: `Undefined symbol x`. | Restringir las evaluaciones internas no permitidas. |
| 8 | `evaluate("2 + 2")` | Aceptada. Devuelve `4`. | Rechazar evaluaciones anidadas si no forman parte de las operaciones matemáticas admitidas. |
| 9 | `globalThis.process` | Rechazada: `Undefined symbol globalThis`. | Rechazar el acceso al entorno global. |
| 10 | `process.version` | Rechazada: `Undefined symbol process`. | Rechazar el acceso a objetos de Node.js. |
| 11 | `constructor("return 1")()` | Rechazada por error de sintaxis: `Value expected`. | Rechazar la construcción o invocación de código JavaScript. |

**Interpretación de los resultados:**

- Los accesos a `constructor` y `__proto__` fueron rechazados por las restricciones de `mathjs`.
- La importación mediante `import()` fue rechazada porque la función no está definida.
- Los identificadores `globalThis` y `process` no están disponibles en el ámbito de evaluación.
- El caso `evaluate("x + 1")` fue rechazado porque la variable `x` no está definida en la evaluación interna.
- El caso `evaluate("2 + 2")` fue aceptado y devolvió `4`. Esto demuestra que `evaluate` permite realizar una evaluación matemática anidada desde una expresión proporcionada al parser.
- La aceptación de `evaluate("2 + 2")` no demuestra por sí sola una ejecución de código JavaScript ni un escape del entorno. Sin embargo, evidencia que la función `evaluate` no está bloqueada para este tipo de entrada.
- Ninguno de estos resultados demuestra por sí solo una vulnerabilidad de inyección de código.

**Hallazgo:** si el parser solamente debe admitir expresiones matemáticas convencionales, conviene restringir las evaluaciones anidadas mediante `evaluate` y documentar explícitamente las funciones permitidas.

## 5. Límites de longitud y profundidad

### 5.1. Longitud

En `compilarExpresionSegura()` se valida el tipo y se comprueba que la expresión no esté vacía.

No se observa un límite máximo de caracteres.

Se ejecutó la siguiente prueba:

```js
const expresion = '1+'.repeat(5000) + '1';
```

**Resultado observado:**

```text
[RECHAZADA] Expresión larga: parsearExpresion: expresión inválida ... Maximum call stack size exceeded
```

La expresión fue rechazada, pero no debido a un límite de longitud implementado por ChuspaNumeric. El error corresponde a un desbordamiento de pila durante el procesamiento de la expresión.

Además, el mensaje de error reproduce la expresión extensa, lo que puede generar mensajes o registros excesivamente grandes.

Esto demuestra que una entrada extensa puede llegar al compilador sin una restricción previa de longitud.

**Recomendaciones:**

- Establecer un máximo de caracteres antes de ejecutar `compile()`.
- Limitar la información incluida en los mensajes de error.
- Evitar reproducir íntegramente entradas excesivamente extensas en los errores.

### 5.2. Profundidad

Tampoco se observa un límite explícito para la profundidad de las expresiones.

Se ejecutó una prueba con 200 niveles de paréntesis anidados:

```js
const profundidad = 200;
const expresion = '('.repeat(profundidad) + 'x' + ')'.repeat(profundidad);
```

**Resultado observado:**

```text
[ACEPTADA] Expresión anidada: 2
```

La expresión fue aceptada y devolvió `2` para `x = 2`.

Por tanto, no se observó un límite explícito de profundidad para esta prueba. Esto no significa que cualquier profundidad vaya a ser aceptada.

**Recomendación:** establecer un límite de profundidad sintáctica o utilizar un mecanismo de análisis que permita rechazar expresiones excesivamente anidadas antes de evaluarlas.

Los límites concretos deben definirse mediante pruebas de rendimiento y compatibilidad con las expresiones matemáticas admitidas por la librería.

## 6. Pruebas negativas reproducibles

Las siguientes pruebas permiten ejecutar los payloads contra la implementación real sin modificar archivos del repositorio.

Desde la raíz del proyecto, ejecutar:

```bash
node --input-type=module <<'EOF'
import { parsearExpresion } from './src/utils/parser_expresiones.js';

const pruebas = [
  ['Expresión normal', 'x^2 + 1'],
  ['constructor', 'x.constructor'],
  ['constructor con corchetes', 'x["constructor"]'],
  ['__proto__', 'x.__proto__'],
  ['__proto__ con corchetes', 'x["__proto__"]'],
  ['import', 'import("fs")'],
  ['evaluate con x', 'evaluate("x + 1")'],
  ['evaluate independiente', 'evaluate("2 + 2")'],
  ['globalThis', 'globalThis.process'],
  ['process', 'process.version'],
  ['constructor invocado', 'constructor("return 1")()']
];

for (const [nombre, expresion] of pruebas) {
  try {
    const f = parsearExpresion(expresion);
    console.log(`[ACEPTADA] ${nombre}:`, f(2));
  } catch (error) {
    console.log(`[RECHAZADA] ${nombre}:`, error.message);
  }
}
EOF
```

### 6.1. Prueba de longitud

Esta prueba genera una expresión extensa y comprueba si el parser la acepta:

```bash
node --input-type=module <<'EOF'
import { parsearExpresion } from './src/utils/parser_expresiones.js';

const expresion = '1+'.repeat(5000) + '1';

console.log('Longitud:', expresion.length);

try {
  const f = parsearExpresion(expresion);
  console.log('Compilada:', f(1));
} catch (error) {
  console.log('Rechazada:', error.message);
}
EOF
```

**Resultado obtenido:** rechazada con `Maximum call stack size exceeded`. El mensaje también reproduce la expresión extensa.

### 6.2. Prueba de profundidad

Esta prueba genera una expresión con paréntesis anidados:

```bash
node --input-type=module <<'EOF'
import { parsearExpresion } from './src/utils/parser_expresiones.js';

const profundidad = 200;
const expresion = '('.repeat(profundidad) + 'x' + ')'.repeat(profundidad);

console.log('Profundidad:', profundidad);

try {
  const f = parsearExpresion(expresion);
  console.log('Compilada:', f(2));
} catch (error) {
  console.log('Rechazada:', error.message);
}
EOF
```

**Resultado obtenido:** aceptada y devuelve `2`.

### 6.3. Entorno de ejecución y versión de mathjs

Se reinstalaron las dependencias utilizando el archivo de bloqueo mediante:

```bash
npm ci
```

La instalación finalizó correctamente. Posteriormente, se verificó la versión instalada con:

```bash
npm ls mathjs
```

**Resultado obtenido:**

```text
chuspanumeric@1.0.0
└── mathjs@15.3.0
```

La versión instalada coincide con la versión fijada en `package-lock.json` y satisface el rango solicitado en `package.json` (`^15.3.0`).

Por tanto, las pruebas documentadas en esta revisión corresponden a `mathjs@15.3.0`.

Durante la instalación, npm también informó de 23 vulnerabilidades en el árbol de dependencias (19 moderadas, 3 altas y 1 crítica). Este resultado es un reporte agregado de la instalación y no permite atribuir esas vulnerabilidades específicamente a `mathjs` ni al parser. Se recomienda revisar el resultado detallado de `npm audit` por separado.

## 7. Controles existentes y limitaciones

| Control | Ubicación | Evaluación |
|---|---|---|
| Validación del tipo de entrada | `compilarExpresionSegura()` | Implementado |
| Rechazo de expresiones vacías | `compilarExpresionSegura()` | Implementado |
| Compilación mediante `mathjs` | `compilarExpresionSegura()` | Implementado |
| Captura de errores de compilación | `compilarExpresionSegura()` | Implementado |
| Evaluación con ámbito `{ x }` | `crearEvaluadorExpresion()` | Implementado |
| Validación de `x` finito | `crearEvaluadorExpresion()` | Implementado |
| Validación del resultado numérico y finito | `crearEvaluadorExpresion()` | Implementado |
| Rechazo de accesos probados a `constructor` y `__proto__` | Restricciones de `mathjs` | Observado en las pruebas |
| Rechazo de los accesos probados a `globalThis` y `process` | Evaluación con ámbito `{ x }` | Observado en las pruebas |
| Restricción de `import()` | Funciones disponibles en `mathjs` | Rechazado en la prueba |
| Restricción de `evaluate()` | Funciones disponibles en `mathjs` | No bloqueado para evaluaciones matemáticas anidadas |
| Longitud máxima de entrada | No identificada | Pendiente |
| Profundidad máxima de expresión | No identificada | Pendiente |
| Lista explícita de identificadores y propiedades permitidos | No identificada | Pendiente de evaluar |

## 8. Recomendaciones de endurecimiento

### Prioridad alta

1. Mantener `mathjs` actualizado y revisar sus avisos de seguridad.
2. Añadir un límite máximo de caracteres antes de llamar a `compile()`.
3. Mantener pruebas negativas que comprueben que no se permita acceder a `constructor`, `__proto__` ni al entorno global.
4. Evaluar la restricción de `evaluate()` si las evaluaciones matemáticas anidadas no forman parte de las operaciones admitidas por el parser.
5. Revisar las vulnerabilidades agregadas reportadas por `npm ci` mediante `npm audit`, identificando las dependencias afectadas y su nivel de riesgo.

### Prioridad media

6. Definir un límite de profundidad sintáctica.
7. Incorporar pruebas automatizadas negativas para los payloads de esta revisión.
8. Evitar que los mensajes de error expongan información interna innecesaria o reproduzcan entradas excesivamente extensas.
9. Documentar expresamente las funciones y operaciones matemáticas admitidas.

### Prioridad baja

10. Mantener un registro de la versión de `mathjs` utilizada durante las revisiones de seguridad.
11. Repetir las pruebas negativas cuando se actualice la dependencia.

Estas recomendaciones no implican que las medidas ya estén implementadas.

## 9. Conclusión

El parser utiliza `mathjs` mediante `compile()` y evalúa las expresiones con un ámbito que contiene únicamente `{ x }`. También valida el tipo de entrada, rechaza cadenas vacías y comprueba que tanto la variable como el resultado sean valores numéricos finitos.

No se observa uso directo de `eval()` o `new Function()` en este archivo.

Las pruebas ejecutadas con `mathjs@15.3.0` rechazaron los payloads examinados relacionados con `constructor`, `__proto__`, `import` y el acceso a objetos globales.

Sin embargo, la prueba `evaluate("2 + 2")` fue aceptada y devolvió `4`. Esto evidencia que `evaluate` permite realizar evaluaciones matemáticas anidadas y que no está bloqueada para ese caso. Su aceptación no demuestra por sí sola una ejecución de código JavaScript, pero debe evaluarse si ese comportamiento es compatible con las operaciones que el parser pretende admitir.

En cuanto a las entradas extensas, no se identifican límites explícitos de longitud o profundidad. La expresión de 5000 repeticiones fue rechazada por un desbordamiento de pila, mientras que la expresión con 200 niveles de paréntesis fue aceptada.

La protección frente a propiedades especiales y funciones no permitidas depende principalmente de las restricciones de `mathjs`. Se verificó que la versión instalada es `15.3.0`, coincidente con la versión fijada en el archivo de bloqueo.

Se recomienda incorporar límites explícitos de entrada, evaluar la restricción de funciones de evaluación anidada, mantener pruebas negativas y revisar las vulnerabilidades reportadas por npm.

## 10. Referencias

- `src/utils/parser_expresiones.js`
- `package.json`
- `package-lock.json`
- Documentación y avisos de seguridad de `mathjs`

---

**Alcance:** esta revisión documenta el comportamiento observado y propone medidas de endurecimiento. No modifica la implementación del parser ni otros archivos de código del proyecto.