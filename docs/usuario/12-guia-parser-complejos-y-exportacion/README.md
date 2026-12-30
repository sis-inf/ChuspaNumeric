# Capítulo 12 — Guía de parser de expresiones, utilidades y exportación

## 1. Propósito y qué aprenderás en este capítulo

Este capítulo te enseña a escribir funciones matemáticas como texto (por ejemplo `sin(x) + x^2 - 1`), a operar con números complejos, a calcular estadística descriptiva, a redondear y dar formato a tus resultados, y a exportar una tabla de resultados a **CSV**, **JSON** y **Markdown** para tus informes de laboratorio.

Al terminar sabrás:

- Escribir funciones como texto y usarlas en el comando `chuspanumeric`.
- Sumar, restar, multiplicar y dividir números complejos, y calcular su módulo y su conjugado.
- Calcular media, mediana, varianza y desviación estándar de un conjunto de datos.
- Redondear, truncar y comparar números con tolerancia.
- Exportar la tabla de iteraciones de un método a CSV, JSON y Markdown.
- Reconocer los errores más comunes y corregirlos.

**Requisitos previos**

- Tener una copia del repositorio de ChuspaNumeric y Node.js instalado.
- Ejecutar todos los comandos desde la carpeta raíz del proyecto (donde está la carpeta `src`).
- Saber crear y ejecutar un archivo con extensión `.mjs` mediante `node nombre-del-archivo.mjs`.

## 2. Explicación detallada paso a paso

### 2.1 Cómo se usan las herramientas de este capítulo

El comando de terminal `chuspanumeric` solo ofrece los métodos `biseccion` y `newtonRaphson`, y en ellos las fórmulas se escriben como texto con `--f` y `--df`. Las demás herramientas (complejos, estadística, redondeo, unidades, tablas y exportación) se usan desde código JavaScript: escribes un archivo `.mjs`, importas las funciones y lo ejecutas con `node`.

| Herramienta | Funciones | Se importa desde |
|---|---|---|
| Expresiones como texto | `parsearExpresion` | `./src/utils/parser_expresiones.js` |
| Números complejos | `sumaComplejos`, `restaComplejos`, `productoComplejos`, `divisionComplejos`, `moduloComplejo`, `conjugadoComplejo`, `argumentoComplejo` | `./src/utils/numeros_complejos.js` |
| Estadística | `media`, `mediana`, `moda`, `varianza`, `desviacionEstandar`, `rangoIntercuartilico` | `./src/utils/estadistica.js` |
| Redondeo | `redondearDecimales`, `truncarDecimales`, `cifrasSignificativas`, `esIgualConTolerancia` | `./src/utils/redondeo.js` |
| Unidades | `convertirLongitud`, `convertirTemperatura`, `convertirPresion`, `convertirEnergia`, `unidadesDisponibles` | `./src/utils/unidades.js` |
| Tablas en texto | `formatearTablaIteraciones` | `./src/utils/tabla_resultado.js` |
| Exportación | `exportarCSV`, `exportarCSVArchivo`, `exportarJSON`, `exportarJSONArchivo`, `exportarMarkdown` | `./src/io/exportar_csv.js`, `./src/io/exportar_json.js`, `./src/io/exportar_markdown.js` |

### 2.2 Escribir funciones como texto

La función debe usar **`x`** como única variable. Se admiten:

- Operaciones y potencias: `+`, `-`, `*`, `/`, `x^2` (también `x**2`).
- Trigonométricas: `sin(x)`, `cos(x)`, `tan(x)`, y sus inversas `asin(x)`, `acos(x)`, `atan(x)`.
- Exponencial y logaritmos: `exp(x)`, `log(x)`, `log10(x)`.
- Raíz y valor absoluto: `sqrt(x)`, `abs(x)`.
- Constantes: `pi` y `e`.

**En la terminal**, escribe la fórmula entre comillas:

```bash
node src/cli/trazo-cli.js biseccion --f "x^2-4" --a 0 --b 3 --tol 0.0001
```

**En código**, `parsearExpresion` convierte el texto en una función que recibe `x` y devuelve un número:

```js
import { parsearExpresion } from './src/utils/parser_expresiones.js';

const f = parsearExpresion('sin(x) + x^2 - 1');
console.log(f(0)); // -1
```

### 2.3 Números complejos

Un número complejo se escribe como un objeto con su parte real y su parte imaginaria: `{ re: 3, im: 4 }` representa 3 + 4i. Cada operación devuelve otro objeto `{ re, im }`, salvo `moduloComplejo` (y `argumentoComplejo`), que devuelven un número.

```js
const z1 = { re: 3, im: 4 };
const z2 = { re: 1, im: -2 };
sumaComplejos(z1, z2);      // { re: 4, im: 2 }
productoComplejos(z1, z2);  // { re: 11, im: -2 }
moduloComplejo(z1);         // 5
conjugadoComplejo(z1);      // { re: 3, im: -4 }
```

### 2.4 Estadística descriptiva

Todas las funciones reciben un arreglo de números finitos, que no puede estar vacío:

- `media(datos)`: promedio.
- `mediana(datos)`: valor central.
- `varianza(datos)` y `desviacionEstandar(datos)`: por defecto son **muestrales** (dividen entre n − 1). Si necesitas la versión poblacional, agrega `true` como segundo argumento: `desviacionEstandar(datos, true)`.
- `moda(datos)` y `rangoIntercuartilico(datos)`.

### 2.5 Redondeo y comparación

```js
redondearDecimales(3.14159, 3);   // 3.142
truncarDecimales(3.14159, 3);     // 3.141 (corta sin redondear)
cifrasSignificativas(0.001234, 3); // 0.00123
esIgualConTolerancia(1.0001, 1, 0.001); // true
```

`redondearDecimales` y `truncarDecimales` exigen que el número de decimales sea un entero mayor o igual a 0.

### 2.6 Unidades

`convertirLongitud`, `convertirTemperatura`, `convertirPresion` y `convertirEnergia` reciben el valor, la unidad de origen y la unidad de destino: `convertirLongitud(valor, desde, hasta)`. Para ver qué unidades acepta cada una, ejecuta `unidadesDisponibles()` y usa los nombres exactos que muestra.

### 2.7 Formato de tablas

`formatearTablaIteraciones(tabla, opciones)` convierte un arreglo de filas (objetos con las mismas claves) en una tabla de texto alineada. Opciones:

- `anchoColumna`: ancho mínimo de cada columna (12 por defecto).
- `precision`: decimales de los números (6 por defecto).
- `cabecera`: `true` para incluir los nombres de columna (por defecto), `false` para omitirlos.

### 2.8 Exportar resultados

Las tres funciones devuelven **texto** (o un objeto en el caso de JSON), que puedes mostrar con `console.log`. Las versiones `exportarCSVArchivo` y `exportarJSONArchivo` además lo guardan en el archivo cuya ruta indiques.

- **CSV:** `exportarCSV(tabla, { separador, encabezado, precision })`. Recibe un arreglo de filas, por ejemplo `resultado.iteraciones`. Por defecto usa coma, incluye encabezado y 6 decimales.
- **JSON:** `exportarJSON(resultado, { metodo, parametros, iteraciones })` devuelve un objeto con la fecha y hora (`timestamp`), el método, los parámetros, el resultado y las iteraciones (`null` si no las indicas). Para verlo como texto, usa `JSON.stringify(objeto, null, 2)`.
- **Markdown:** `exportarMarkdown(resultado, { titulo })` recibe el resultado completo del método y genera un informe con información general, parámetros, resultado, mensaje y tabla de iteraciones.

## 3. Ejemplos completos de principio a fin

### Ejemplo 1: escribir funciones como texto y resolver una ecuación

**Objetivo:** evaluar funciones escritas como texto y encontrar la raíz positiva de x² − 4.

1. Crea el archivo `ejemplo-1.mjs` en la carpeta raíz del proyecto con este contenido:

   ```js
   import { parsearExpresion } from './src/utils/parser_expresiones.js';

   const f = parsearExpresion('sin(x) + x^2 - 1');
   console.log('f(0) =', f(0));
   console.log('f(1) =', f(1));

   const g = parsearExpresion('exp(x) - 3*x');
   console.log('g(0) =', g(0));

   try {
     parsearExpresion('x^^2');
   } catch (e) {
     console.log('Error:', e.message);
   }
   ```

2. Ejecútalo:

   ```bash
   node ejemplo-1.mjs
   ```

3. Ejecuta la bisección escribiendo la fórmula entre comillas. El filtro final muestra solo las tres líneas principales:

   ```bash
   node src/cli/trazo-cli.js biseccion --f "x^2-4" --a 0 --b 3 --tol 0.0001 | grep -E '"resultado"|"convergio"|"mensaje"'
   ```

**Resultado exacto obtenido:**

```text
f(0) = -1
f(1) = 0.8414709848078965
g(0) = 1
Error: parsearExpresion: expresión inválida "x^^2". Value expected (char 3)
  "resultado": 1.999969482421875,
  "convergio": true,
  "mensaje": "Convergió en 15 iteraciones.",
```

![Terminal mostrando la evaluación de expresiones como texto y el resultado del método de bisección](./captura-01-parser-expresiones.png)

**Qué ves en la captura:** primero los valores de `f(0) = -1`, `f(1) = 0.8414709848078965` y `g(0) = 1`, calculados a partir de texto. Después, el mensaje de error que aparece cuando la expresión está mal escrita (`x^^2`). Por último, las tres líneas del resultado de la bisección: la raíz aproximada `1.999969482421875` (la raíz exacta es 2), `"convergio": true` y el mensaje que indica que se necesitaron 15 iteraciones.

**Variante con Newton-Raphson:** el mismo texto de la fórmula sirve para `newtonRaphson`, que además necesita la derivada y un valor inicial:

```bash
node src/cli/trazo-cli.js newtonRaphson --f "sin(x)+x^2-1" --df "cos(x)+2*x" --x0 1 --tol 0.0001
```

Con estos datos, el resultado es `0.6367326508052825`, con `"convergio": true`, en 4 iteraciones y con el mensaje `Método convergió correctamente.`

### Ejemplo 2: estadística y números complejos

**Objetivo:** analizar las notas `4, 8, 15, 16, 23, 42` y operar con los complejos 3 + 4i y 1 − 2i.

1. Crea el archivo `ejemplo-2.mjs` en la carpeta raíz del proyecto:

   ```js
   import { media, mediana, varianza, desviacionEstandar } from './src/utils/estadistica.js';
   import { sumaComplejos, productoComplejos, moduloComplejo, conjugadoComplejo } from './src/utils/numeros_complejos.js';

   const d = [4, 8, 15, 16, 23, 42];
   console.log('media', media(d));
   console.log('mediana', mediana(d));
   console.log('varianza', varianza(d));
   console.log('desviación', desviacionEstandar(d));

   const z1 = { re: 3, im: 4 };
   const z2 = { re: 1, im: -2 };
   console.log('suma', sumaComplejos(z1, z2));
   console.log('producto', productoComplejos(z1, z2));
   console.log('módulo de z1', moduloComplejo(z1));
   console.log('conjugado de z1', conjugadoComplejo(z1));
   ```

2. Ejecútalo con `node ejemplo-2.mjs`.

**Resultado exacto obtenido:**

```text
media 18
mediana 15.5
varianza 182
desviación 13.490737563232042
suma { re: 4, im: 2 }
producto { re: 11, im: -2 }
módulo de z1 5
conjugado de z1 { re: 3, im: -4 }
```

![Terminal mostrando media, mediana, varianza y desviación estándar, y las operaciones con números complejos](./captura-02-estadistica-complejos.png)

**Qué ves en la captura:** en las primeras cuatro líneas, la media (18), la mediana (15.5, el promedio de 15 y 16 porque hay una cantidad par de datos), la varianza (182) y la desviación estándar (13.490737563232042). En las cuatro últimas, la suma (4 + 2i), el producto (11 − 2i), el módulo de 3 + 4i (que vale 5) y su conjugado (3 − 4i).

**Cómo comprobarlo a mano:** el producto es (3·1 − 4·(−2)) + (3·(−2) + 4·1)i = 11 − 2i, y el módulo es √(3² + 4²) = 5.

### Ejemplo 3: exportar una tabla a CSV, JSON y Markdown

**Objetivo:** tomar el resultado de la bisección de x² − 4 y exportarlo para un informe.

1. Crea el archivo `ejemplo-3.mjs` en la carpeta raíz del proyecto:

   ```js
   import { biseccion } from './src/index.js';
   import { parsearExpresion } from './src/utils/parser_expresiones.js';
   import { exportarCSV } from './src/io/exportar_csv.js';
   import { exportarJSON } from './src/io/exportar_json.js';
   import { exportarMarkdown } from './src/io/exportar_markdown.js';

   const res = biseccion({ f: parsearExpresion('x^2 - 4'), a: 0, b: 3, tolerancia: 0.0001 });

   console.log(exportarCSV(res.iteraciones.slice(0, 4), { precision: 4 }));
   console.log(JSON.stringify(exportarJSON(res.resultado, { metodo: 'biseccion', parametros: { a: 0, b: 3 } }), null, 2));
   console.log(exportarMarkdown(res, { titulo: 'Reporte bisección x^2-4' }));
   ```

2. Ejecútalo con `node ejemplo-3.mjs`.

**Resultado obtenido (primeras líneas):**

```text
n,a,b,c,fa,fb,fc,error
1,0,3,1.5,-4,5,-1.75,1.5
2,1.5,3,2.25,-1.75,5,1.0625,0.75
3,1.5,2.25,1.875,-1.75,1.0625,-0.4844,0.375
4,1.875,2.25,2.0625,-0.4844,1.0625,0.2539,0.1875
{
  "timestamp": "2026-12-10T04:44:49.599Z",
  "metodo": "biseccion",
  "parametros": {
    "a": 0,
    "b": 3
  },
  "resultado": 1.999969482421875,
  "iteraciones": null
}
# Reporte bisección x^2-4
```

![Terminal mostrando una tabla exportada a CSV, un resultado en JSON y el inicio de un reporte en Markdown](./captura-03-exportacion-csv-markdown.png)

**Qué ves en la captura:** arriba, la tabla CSV con su encabezado (`n,a,b,c,fa,fb,fc,error`) y las cuatro primeras iteraciones con 4 decimales. En medio, el bloque JSON con el método, los parámetros, el resultado `1.999969482421875` e `"iteraciones": null` (porque no se pasaron las iteraciones). Abajo empieza el reporte Markdown: el título, la sección **Información general** (método `biseccion`, convergió con una marca de verificación, 15 iteraciones y el tiempo de ejecución) y el inicio de **Parámetros de entrada**.

**Importante:** el `timestamp` del JSON y el tiempo de ejecución del reporte cambian en cada ejecución, por lo que no tendrás exactamente los mismos valores. Todo lo demás coincide.

## 4. Errores frecuentes y consejos prácticos

| Problema | Por qué ocurre | Cómo resolverlo |
|---|---|---|
| Aparece `expresión inválida "x^^2"` u otro mensaje de expresión inválida | La fórmula tiene un error de escritura (operador repetido, paréntesis sin cerrar) | Revisa la fórmula. Se indica en qué carácter falla (`char 3`). Usa `^` una sola vez entre base y exponente |
| La fórmula no se evalúa o marca un símbolo desconocido | Se usó otra letra como variable | La única variable permitida es `x`. Escribe `t^2` como `x^2` |
| En la terminal, la fórmula se interpreta mal | Escribiste la fórmula sin comillas | Siempre escríbela entre comillas: `--f "2*x"` |
| Error `"z1" debe ser un objeto { re, im }` | Pasaste un número normal o un objeto sin `re` o `im` | Escribe los complejos como `{ re: 3, im: 4 }`. Un real puro es `{ re: 5, im: 0 }` |
| Error `El array de datos no puede estar vacío` | La lista de datos está vacía | Pasa al menos un valor. Todos deben ser números finitos |
| La desviación no coincide con tu calculadora | Las funciones usan la versión muestral por defecto | Si tu calculadora usa la poblacional, agrega `true`: `desviacionEstandar(datos, true)` |
| `exportarCSV` devuelve texto vacío | Pasaste el resultado completo en lugar de la lista de filas | Pasa `res.iteraciones` (un arreglo), no `res` |
| Errores de `import` o "Cannot find module" | Ejecutaste el archivo desde otra carpeta | Ve a la carpeta raíz del proyecto y ejecuta `node archivo.mjs` desde ahí |

**Consejos prácticos:**

- Para guardar los resultados en un archivo y no solo verlos en pantalla, usa `exportarCSVArchivo(tabla, './salida.csv')` o `exportarJSONArchivo(resultado, metadatos, './salida.json')`.
- Para un informe, `exportarMarkdown` genera un documento listo para pegar en una entrega o en un PR.
- Compara siempre tus resultados con un cálculo a mano en un caso sencillo antes de confiar en un método.

## 5. Navegación del manual

- Índice del manual: [../README.md](../README.md)
- Capítulo anterior: [11 — Guía de diferencias, regresión y polinomios](../11-guia-diferencias-regresion-y-polinomios/README.md)
- Capítulo siguiente: [13 — Ejemplos de clase y laboratorio](../13-ejemplos-de-clase-y-laboratorio/README.md)
