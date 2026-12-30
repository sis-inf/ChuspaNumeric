# Capítulo 11 — Guía práctica de diferencias finitas, regresión y polinomios

## 1. Propósito y qué aprenderás en este capítulo

Este capítulo te enseña a usar ChuspaNumeric para **derivar numéricamente** una función cuando solo puedes evaluarla (diferencias hacia adelante, hacia atrás y centradas, más la extrapolación de Richardson), para **ajustar curvas** a datos medidos (mínimos cuadrados lineal y polinomial, y regresión no lineal), para construir una **tabla de diferencias** y para **evaluar polinomios** de forma rápida con el esquema de Horner.

Al terminar sabrás:

- Calcular la primera y la segunda derivada de una función en un punto con diferencias finitas.
- Mejorar una derivada con la extrapolación de Richardson.
- Ajustar una recta o un polinomio a un conjunto de datos e interpretar el coeficiente de determinación `r2`.
- Ajustar un modelo no lineal, como `y = a·e^(b·x)`.
- Construir e interpretar una tabla de diferencias finitas.
- Evaluar un polinomio con Horner y evitar el error del orden de los coeficientes.
- Entender los mensajes de error más comunes y corregir los datos de entrada.

**Requisitos previos**

- Tener ChuspaNumeric disponible en tu equipo (consulta [Instalación](../../instalacion.md)).
- Tener Node.js instalado y saber ejecutar un archivo con el comando `node`.
- Conocer lo básico de derivadas (qué mide la pendiente de una función en un punto) y de una recta de ajuste a datos.

## 2. Explicación detallada paso a paso

### 2.1 Cómo se usan las funciones

Las operaciones de este capítulo se usan **desde código JavaScript**. No hay botones ni menús, y el comando `chuspanumeric` de la terminal solo ofrece `biseccion` y `newtonRaphson`, por lo que no incluye estas operaciones.

Cada ejemplo es un archivo con extensión `.mjs` que se ejecuta con `node nombre-del-archivo.mjs` desde la **carpeta raíz del proyecto** (la que contiene la carpeta `src`). Las primeras líneas del archivo importan las funciones desde `./src/index.js`:

| Tema | Funciones que se importan de `./src/index.js` |
|---|---|
| Derivadas | `diferenciasAdelanteGrado1`, `derivadaAdelanteOrden2`, `diferenciasAtrasGrado1`, `derivadaAtrasOrden2`, `diferenciaCentrada`, `diferenciaCentradaSegundaDerivada`, `derivadaRichardson` |
| Ajuste de curvas | `regresionLineal`, `regresionPolinomial`, `ajusteExponencial`, `ajustePotencial`, `regresionNoLineal` |
| Tabla de diferencias | `generarTablaDiferencias`, `formatearTabla` (también `construirTablaAdelante` y `construirTablaAtras`) |
| Polinomios | `evaluarHorner` |

### 2.2 Qué devuelve cada función

No todas devuelven lo mismo. Esta tabla evita confusiones:

| Función | Qué devuelve |
|---|---|
| `diferenciasAdelanteGrado1`, `derivadaAdelanteOrden2` | **Un número** directamente. |
| `diferenciasAtrasGrado1`, `derivadaAtrasOrden2`, `diferenciaCentrada`, `diferenciaCentradaSegundaDerivada` | Un **objeto**: el valor está en `.resultado`. |
| `derivadaRichardson` | Un objeto: `.resultado` (derivada), `.iteraciones` (cada refinamiento), `.convergio` y `.mensaje`. |
| `regresionLineal` | Un objeto: `.resultado` con `pendiente`, `intercepto` y `r2`. |
| `regresionPolinomial` | Un objeto: `.resultado` con `coeficientes` y `r2`. |
| `ajusteExponencial`, `ajustePotencial` | Un objeto: `.resultado` con `a` y `b`. |
| `regresionNoLineal` | Un objeto: `.resultado` es la lista de parámetros ajustados; también `.convergio` e `.iteraciones`. |
| `generarTablaDiferencias` | Un objeto: `.resultado` es la tabla (lista de filas). |
| `formatearTabla` | **Un texto** listo para imprimir. |
| `evaluarHorner` | **Un número** directamente. |

Un error muy común es olvidar `.resultado` y ver en pantalla todo el objeto. Los decimales se muestran con punto (por ejemplo `12.61`) porque Node.js usa esa notación.

### 2.3 Derivadas con diferencias finitas

Una diferencia finita aproxima la derivada usando valores de la función cerca del punto. Todas reciben la función `f`, el punto `x` y el tamaño del paso `h`; cuanto menor es `h`, mejor es la aproximación (hasta que los errores de redondeo empiezan a dominar).

| Método | Función | Fórmula | Error |
|---|---|---|---|
| Hacia adelante (orden 1) | `diferenciasAdelanteGrado1(f, x, h)` | (f(x+h) − f(x)) / h | proporcional a h |
| Hacia adelante (orden 2) | `derivadaAdelanteOrden2(f, x, h)` | (−3f(x) + 4f(x+h) − f(x+2h)) / 2h | proporcional a h² |
| Hacia atrás (orden 1) | `diferenciasAtrasGrado1(f, x, h)` | (f(x) − f(x−h)) / h | proporcional a h |
| Hacia atrás (orden 2) | `derivadaAtrasOrden2(f, x, h)` | fórmula de tres puntos hacia atrás | proporcional a h² |
| Centrada | `diferenciaCentrada(f, x, h)` | (f(x+h) − f(x−h)) / 2h | proporcional a h² |
| Segunda derivada centrada | `diferenciaCentradaSegundaDerivada(f, x, h)` | (f(x+h) − 2f(x) + f(x−h)) / h² | proporcional a h² |

Pasos para cualquiera de ellas:

1. Escribe la función como una función de JavaScript, por ejemplo `const f = (x) => x ** 3;`.
2. Elige el punto `x` y un paso `h` pequeño, distinto de cero (por ejemplo `0.1`).
3. Llama a la función y lee el valor (recuerda la tabla de la sección 2.2).

**Cuál elegir:** usa la centrada cuando puedas evaluar la función a ambos lados del punto; usa las de adelante o atrás en los extremos de un intervalo o cuando solo conoces valores hacia un lado.

### 2.4 Extrapolación de Richardson

`derivadaRichardson` repite la diferencia centrada con pasos cada vez más pequeños (`h`, `h/2`, `h/4`, …) y combina las estimaciones para cancelar el error principal. Se detiene cuando dos estimaciones consecutivas difieren menos que la tolerancia.

A diferencia de las demás, **recibe un solo objeto** con estos campos:

| Campo | Significado | Valor por omisión |
|---|---|---|
| `f` | Función a derivar | (obligatorio) |
| `x` | Punto donde se estima la derivada | (obligatorio) |
| `h` | Paso inicial | `0.1` |
| `tolerancia` | Diferencia máxima aceptada entre estimaciones | `1e-8` |
| `maxIter` | Máximo de refinamientos | `10` |

Ejemplo de llamada: `derivadaRichardson({ f, x: 2, h: 0.1 })`. En `.iteraciones` verás, por cada refinamiento, el paso usado (`h`), la estimación `centrada`, la `extrapolada` y el `error` estimado.

### 2.5 Ajuste por mínimos cuadrados (lineal y polinomial)

El ajuste por mínimos cuadrados busca la curva que minimiza la suma de los cuadrados de las distancias a los datos.

- **Recta:** `regresionLineal(xs, ys)` recibe dos listas de la misma longitud (al menos 2 puntos y no todos los `x` iguales). Devuelve en `.resultado` la `pendiente`, el `intercepto` y `r2`. El modelo es `y = intercepto + pendiente·x`.
- **Polinomio:** `regresionPolinomial(xs, ys, grado)` recibe además el grado (entero mayor o igual a 1) y necesita al menos `grado + 1` puntos. Devuelve en `.resultado.coeficientes` los coeficientes **ordenados de menor a mayor grado**: `[c0, c1, c2, …]` para `y = c0 + c1·x + c2·x² + …`.
- **`r2`** es el coeficiente de determinación: cuanto más cerca de 1, mejor se ajusta el modelo a los datos.

### 2.6 Regresión no lineal

Cuando el modelo no es una recta ni un polinomio, como `y = a·e^(b·x)`, hay dos caminos:

- **Ajustes rápidos:** `ajusteExponencial(xs, ys)` (modelo `y = a·e^(b·x)`) y `ajustePotencial(xs, ys)` (modelo `y = a·x^b`). Devuelven `a` y `b` en `.resultado`. Exigen `y > 0` (y `x > 0` en el potencial).
- **Cualquier modelo:** `regresionNoLineal({ puntos, modelo, jacobianoModelo, parametrosIniciales, tolerancia, maxIter })` usa el método iterativo de Gauss-Newton. Necesitas dar:
  1. `puntos`: lista de pares `[x, y]`.
  2. `modelo`: función `(x, parametros) => y`.
  3. `jacobianoModelo`: función `(x, parametros)` que devuelve la derivada del modelo respecto a cada parámetro.
  4. `parametrosIniciales`: una estimación de partida (por ejemplo `[1, 1]`).

  El resultado `.resultado` es la lista de parámetros ajustados; `.convergio` indica si el método terminó dentro de la tolerancia.

### 2.7 Tabla de diferencias

`generarTablaDiferencias(y, tipo)` recibe una serie de valores equiespaciados y un tipo, `'adelante'` (por omisión) o `'atras'`. En `.resultado` devuelve una tabla en la que la fila 0 es la serie original, la fila 1 son las diferencias de primer orden, la fila 2 las de segundo orden, y así hasta el último orden. `formatearTabla(tabla)` convierte esa tabla en texto, con tabuladores entre columnas.

Si las diferencias de cierto orden son constantes, los datos corresponden a un polinomio de ese grado. Por ejemplo, para los cuadrados `1, 4, 9, 16, 25` las diferencias de segundo orden son todas `2`.

### 2.8 Evaluación rápida de polinomios con Horner

`evaluarHorner(coeficientes, x)` evalúa un polinomio con pocas multiplicaciones y buena estabilidad numérica. **Los coeficientes se escriben de mayor a menor grado**: `[1, -3, 2]` representa x² − 3x + 2.

Atención: es el orden **contrario** al que devuelve `regresionPolinomial`. Para evaluar un ajuste con Horner debes invertir la lista con `[...coeficientes].reverse()`.

## 3. Ejemplos completos

En los tres ejemplos, ejecuta el archivo desde la carpeta raíz del proyecto (la que contiene `src`). Cada ejemplo muestra los datos, los pasos, el código completo y el resultado exacto obtenido al ejecutarlo.

### Ejemplo 1: derivadas y extrapolación de Richardson

**Datos de entrada:** la función `f(x) = x³`, el punto `x = 2` y el paso `h = 0.1`. La derivada exacta es `f'(2) = 3·2² = 12` y la segunda derivada exacta es `f''(2) = 6·2 = 12`.

**Pasos:**

1. En la carpeta raíz del proyecto, crea un archivo llamado `ejemplo-derivadas.mjs`.
2. Copia en él este código:

   ```js
   import { diferenciasAdelanteGrado1, derivadaAdelanteOrden2, diferenciasAtrasGrado1, derivadaAtrasOrden2, diferenciaCentrada, diferenciaCentradaSegundaDerivada, derivadaRichardson } from './src/index.js';

   const f = (x) => x ** 3;
   const x = 2;
   const h = 0.1;
   const exacta = 12; // f'(x) = 3x^2 = 12 en x = 2
   const linea = (titulo, valor) =>
     console.log(titulo.padEnd(34), valor.toFixed(6), ' error =', Math.abs(valor - exacta).toExponential(2));

   console.log('f(x) = x^3, x = 2, h = 0.1, derivada exacta = 12');
   console.log('== Primera derivada ==');
   linea('Hacia adelante (orden 1)', diferenciasAdelanteGrado1(f, x, h));
   linea('Hacia adelante (orden 2)', derivadaAdelanteOrden2(f, x, h));
   linea('Hacia atras (orden 1)', diferenciasAtrasGrado1(f, x, h).resultado);
   linea('Hacia atras (orden 2)', derivadaAtrasOrden2(f, x, h).resultado);
   linea('Centrada', diferenciaCentrada(f, x, h).resultado);
   console.log('== Segunda derivada (exacta = 12) ==');
   console.log('Centrada'.padEnd(34), diferenciaCentradaSegundaDerivada(f, x, h).resultado.toFixed(6));
   console.log('== Extrapolacion de Richardson ==');
   const r = derivadaRichardson({ f, x, h });
   r.iteraciones.forEach((it) =>
     console.log(`Refinamiento ${it.i}: h = ${it.h}, centrada = ${it.centrada.toFixed(6)}, extrapolada = ${it.extrapolada.toFixed(6)}`)
   );
   linea('Richardson (resultado final)', r.resultado);
   console.log('Convergio:', r.convergio);
   console.log('Mensaje:', r.mensaje);
   ```

3. Ejecuta en la terminal:

   ```bash
   node ejemplo-derivadas.mjs
   ```

**Resultado obtenido:**

```text
f(x) = x^3, x = 2, h = 0.1, derivada exacta = 12
== Primera derivada ==
Hacia adelante (orden 1)           12.610000  error = 6.10e-1
Hacia adelante (orden 2)           11.980000  error = 2.00e-2
Hacia atras (orden 1)              11.410000  error = 5.90e-1
Hacia atras (orden 2)              11.980000  error = 2.00e-2
Centrada                           12.010000  error = 1.00e-2
== Segunda derivada (exacta = 12) ==
Centrada                           12.000000
== Extrapolacion de Richardson ==
Refinamiento 1: h = 0.05, centrada = 12.002500, extrapolada = 12.000000
Refinamiento 2: h = 0.025, centrada = 12.000625, extrapolada = 12.000000
Richardson (resultado final)       12.000000  error = 4.44e-14
Convergio: true
Mensaje: Derivada por Richardson: convergió en 2 refinamientos (tolerancia 1e-8).
```

![Terminal con el resultado de ejecutar ejemplo-derivadas.mjs: derivadas hacia adelante, hacia atrás y centrada de x al cubo en x = 2, segunda derivada y extrapolación de Richardson](./captura-01-derivadas-richardson.png)

**Qué ves en la captura:** la terminal tras ejecutar `node ejemplo-derivadas.mjs`. Primero aparece una línea con los datos (`f(x) = x^3, x = 2, h = 0.1, derivada exacta = 12`) y luego tres bloques con encabezado entre signos `==`:

- **Primera derivada:** cinco líneas, una por método. A la izquierda está el nombre del método, en el centro la aproximación con seis decimales y a la derecha el error respecto del valor exacto 12. Las fórmulas de orden 1 se alejan más (`12.610000` y `11.410000`, errores cercanos a 0.6) que las de orden 2 y la centrada (`11.980000`, `11.980000` y `12.010000`, errores de 0.02 y 0.01).
- **Segunda derivada:** una línea con la derivada centrada, `12.000000`.
- **Extrapolación de Richardson:** dos líneas de refinamiento, con el paso `h` reducido a `0.05` y luego a `0.025`, la estimación centrada y la extrapolada; después el resultado final `12.000000` con un error de `4.44e-14`, la indicación `Convergio: true` y el mensaje de que convergió en 2 refinamientos.

**Cómo leer el resultado:** con el mismo `h = 0.1`, la centrada es unas 60 veces más exacta que la de adelante de orden 1; Richardson llega a una exactitud mucho mayor (error del orden de `1e-14`) sin reducir `h` a mano.

### Ejemplo 2: regresión, polinomio y Horner

**Datos de entrada:**

- Para la recta: `xs = [1, 2, 3, 4, 5]` y `ys = [2.2, 2.8, 3.6, 4.5, 5.1]`.
- Para el polinomio de grado 2: `xs = [0, 1, 2, 3, 4]` y `ys = [1, 2.9, 9.1, 18.8, 33]`.
- Para el modelo no lineal `y = a·e^(b·x)`: los puntos `[0, 2.1]`, `[1, 4.9]`, `[2, 10.8]`, `[3, 22.1]` y `[4, 47.3]`.

**Pasos:**

1. En la carpeta raíz del proyecto, crea un archivo llamado `ejemplo-regresion-horner.mjs`.
2. Copia en él este código:

   ```js
   import { regresionLineal, regresionPolinomial, ajusteExponencial, regresionNoLineal, evaluarHorner } from './src/index.js';

   const r6 = (v) => Number(v.toFixed(6));

   console.log('== 1. Regresion lineal ==');
   const xs1 = [1, 2, 3, 4, 5];
   const ys1 = [2.2, 2.8, 3.6, 4.5, 5.1];
   const lin = regresionLineal(xs1, ys1);
   console.log('pendiente  =', r6(lin.resultado.pendiente));
   console.log('intercepto =', r6(lin.resultado.intercepto));
   console.log('r2         =', r6(lin.resultado.r2));
   console.log('Prediccion en x = 6:', r6(lin.resultado.intercepto + lin.resultado.pendiente * 6));

   console.log('== 2. Regresion polinomial de grado 2 ==');
   const xs2 = [0, 1, 2, 3, 4];
   const ys2 = [1, 2.9, 9.1, 18.8, 33];
   const pol = regresionPolinomial(xs2, ys2, 2);
   const [c0, c1, c2] = pol.resultado.coeficientes;
   console.log('coeficientes (de menor a mayor grado):', pol.resultado.coeficientes.map(r6));
   console.log(`Modelo: y = ${r6(c0)} + (${r6(c1)})x + ${r6(c2)}x^2`);
   console.log('r2 =', r6(pol.resultado.r2));

   console.log('== 3. Evaluacion con Horner ==');
   const mayorAMenor = [...pol.resultado.coeficientes].reverse();
   console.log('coeficientes para Horner (de mayor a menor grado):', mayorAMenor.map(r6));
   console.log('P(5) con Horner =', r6(evaluarHorner(mayorAMenor, 5)));
   console.log('P(5) directo    =', r6(c0 + c1 * 5 + c2 * 25));

   console.log('== 4. Regresion no lineal y = a*e^(b*x) ==');
   const puntos = [[0, 2.1], [1, 4.9], [2, 10.8], [3, 22.1], [4, 47.3]];
   const exp = ajusteExponencial(puntos.map((p) => p[0]), puntos.map((p) => p[1]));
   console.log('Ajuste exponencial (logaritmico): a =', r6(exp.resultado.a), ' b =', r6(exp.resultado.b));
   const gn = regresionNoLineal({
     puntos,
     modelo: (x, [a, b]) => a * Math.exp(b * x),
     jacobianoModelo: (x, [a, b]) => [Math.exp(b * x), a * x * Math.exp(b * x)],
     parametrosIniciales: [1, 1],
     tolerancia: 1e-8,
   });
   console.log('Gauss-Newton:                      a =', r6(gn.resultado[0]), ' b =', r6(gn.resultado[1]));
   console.log('Convergio:', gn.convergio, '| iteraciones:', gn.iteraciones.length);
   ```

3. Ejecuta en la terminal:

   ```bash
   node ejemplo-regresion-horner.mjs
   ```

**Resultado obtenido:**

```text
== 1. Regresion lineal ==
pendiente  = 0.75
intercepto = 1.39
r2         = 0.995223
Prediccion en x = 6: 5.89
== 2. Regresion polinomial de grado 2 ==
coeficientes (de menor a mayor grado): [ 0.994286, -0.038571, 2.007143 ]
Modelo: y = 0.994286 + (-0.038571)x + 2.007143x^2
r2 = 0.999928
== 3. Evaluacion con Horner ==
coeficientes para Horner (de mayor a menor grado): [ 2.007143, -0.038571, 0.994286 ]
P(5) con Horner = 50.98
P(5) directo    = 50.98
== 4. Regresion no lineal y = a*e^(b*x) ==
Ajuste exponencial (logaritmico): a = 2.193424  b = 0.773549
Gauss-Newton:                      a = 2.327803  b = 0.752757
Convergio: true | iteraciones: 6
```

![Terminal con el resultado de ejecutar ejemplo-regresion-horner.mjs: recta de regresión, polinomio de grado 2 con sus coeficientes, evaluación con Horner y ajuste exponencial por dos métodos](./captura-02-regresion-horner.png)

**Qué ves en la captura:** la terminal tras ejecutar `node ejemplo-regresion-horner.mjs`, con cuatro bloques numerados:

- **1. Regresión lineal:** la pendiente `0.75`, el intercepto `1.39` y `r2 = 0.995223`, que indica un ajuste casi perfecto. La última línea usa la recta `y = 1.39 + 0.75x` para predecir el valor en `x = 6`: `5.89`.
- **2. Regresión polinomial de grado 2:** los tres coeficientes `[ 0.994286, -0.038571, 2.007143 ]`, en orden de menor a mayor grado, el modelo escrito como ecuación y `r2 = 0.999928`.
- **3. Evaluación con Horner:** los mismos coeficientes pero en orden inverso (de mayor a menor grado) y el valor del polinomio en `x = 5`, que es `50.98` tanto con Horner como con la evaluación directa, lo que confirma que el orden invertido es el correcto.
- **4. Regresión no lineal:** los parámetros `a` y `b` del modelo `y = a·e^(b·x)` obtenidos de dos formas, y la indicación `Convergio: true` con 6 iteraciones de Gauss-Newton.

**Cómo leer el resultado:** los dos métodos del bloque 4 dan valores parecidos pero no idénticos (`a ≈ 2.19` frente a `a ≈ 2.33`). El ajuste exponencial trabaja con los logaritmos de `y`, mientras que Gauss-Newton minimiza directamente el error en `y`, por lo que este último suele ser el más fiel cuando los datos tienen valores grandes.

### Ejemplo 3: tabla de diferencias

**Datos de entrada:** la serie `y = [1, 4, 9, 16, 25]` (los cuadrados de 1 a 5).

**Pasos:**

1. En la carpeta raíz del proyecto, crea un archivo llamado `ejemplo-tabla-diferencias.mjs`.
2. Copia en él este código:

   ```js
   import { generarTablaDiferencias, formatearTabla } from './src/index.js';

   const ys = [1, 4, 9, 16, 25];
   console.log('Serie y =', JSON.stringify(ys), '(cuadrados de 1 a 5)');
   const adelante = generarTablaDiferencias(ys, 'adelante');
   console.log('== Tabla hacia adelante ==');
   console.log(formatearTabla(adelante.resultado));
   console.log(adelante.mensaje);
   const atras = generarTablaDiferencias(ys, 'atras');
   console.log('== Tabla hacia atras ==');
   console.log(formatearTabla(atras.resultado));
   console.log(atras.mensaje);
   ```

3. Ejecuta en la terminal:

   ```bash
   node ejemplo-tabla-diferencias.mjs
   ```

**Resultado obtenido:**

```text
Serie y = [1,4,9,16,25] (cuadrados de 1 a 5)
== Tabla hacia adelante ==
1       4       9       16      25
3       5       7       9
2       2       2
0       0
0
Tabla de diferencias hacia adelante completada.
== Tabla hacia atras ==
1       4       9       16      25
3       5       7       9
2       2       2
0       0
0
Tabla de diferencias hacia atrás completada.
```

![Terminal con el resultado de ejecutar ejemplo-tabla-diferencias.mjs: tablas de diferencias hacia adelante y hacia atrás de los cuadrados de 1 a 5](./captura-03-tabla-diferencias.png)

**Qué ves en la captura:** la terminal tras ejecutar `node ejemplo-tabla-diferencias.mjs`. Aparece la serie original y dos bloques (hacia adelante y hacia atrás), cada uno con cinco filas de números separadas por tabuladores y el mensaje de que la tabla se completó. La primera fila es la serie `1 4 9 16 25`; la segunda tiene las diferencias de primer orden (`3 5 7 9`); la tercera, las de segundo orden (`2 2 2`); y las dos últimas son `0 0` y `0`.

**Cómo leer el resultado:** las diferencias de segundo orden son constantes (todas valen `2`) y las de tercer orden son cero. Eso indica que los datos siguen un polinomio de grado 2, que en este caso es `y = x²`. Los números de la tabla hacia adelante y hacia atrás son los mismos; lo que cambia es el punto de la serie al que se asocia cada diferencia al usarlas en fórmulas de interpolación.

## 4. Errores frecuentes y consejos prácticos

| Problema habitual | Mensaje que verás | Cómo resolverlo |
|---|---|---|
| Usar un paso `h` igual a 0 | `ChuspaNumeric.diferenciaCentrada: 'h' debe ser un número finito distinto de cero.` | Usa un paso pequeño pero distinto de cero, por ejemplo `0.1` o `0.001`. |
| Pasar la función como texto | `ChuspaNumeric.diferenciaCentrada: 'f' debe ser una función.` | Escribe `(x) => x ** 3`, no `'x^3'`. |
| Pasar el punto `x` como texto | `ChuspaNumeric.diferenciaCentrada: 'x' debe ser un número finito.` | Usa un número, `2`, no `'2'`. |
| Dar a `derivadaRichardson` los datos sueltos | `ChuspaNumeric.derivadaRichardson: los parámetros deben proporcionarse mediante un objeto.` | Escríbelos dentro de un objeto: `derivadaRichardson({ f, x: 2, h: 0.1 })`. |
| Ajustar una recta con un solo punto | `ChuspaNumeric.regresionLineal: se necesitan al menos 2 puntos. Se recibió: 1.` | Aporta al menos 2 puntos con valores de `x` distintos. |
| Listas de distinta longitud | `ChuspaNumeric.regresionLineal: xs e ys deben tener la misma longitud. xs.length=3, ys.length=2.` | Revisa que haya un `y` por cada `x`. |
| Todos los `x` iguales | `ChuspaNumeric.regresionLineal: xs debe tener al menos 2 valores distintos; con todos los xs iguales a 2 la recta no está definida.` | Una recta no se puede ajustar a una vertical: varía los valores de `x`. |
| Grado demasiado alto para los datos | `ChuspaNumeric.regresionPolinomial: se necesitan al menos 4 puntos para grado 3. Se recibió: 3.` | Usa al menos `grado + 1` puntos o baja el grado. |
| Ajuste exponencial con `y` negativo o cero | `El modelo requiere y > 0 y, para el ajuste potencial, x > 0.` | Usa `regresionNoLineal` con tu propio modelo o revisa los datos. |
| Lista de coeficientes vacía en Horner | `ChuspaNumeric.evaluarHorner: 'coeficientes' debe ser un array no vacío. Se recibió: [].` | Da al menos un coeficiente. |
| Tipo de tabla desconocido | `tipo debe ser 'adelante' o 'atras'. Se recibió: centrada.` | Usa `'adelante'` o `'atras'` (sin tilde). |
| Dar a `formatearTabla` el objeto completo | `tabla debe ser un arreglo no vacío de filas.` | Pásale `.resultado`: `formatearTabla(tabla.resultado)`. |

**Consejos prácticos**

- **Cuidado con el orden de los coeficientes.** `regresionPolinomial` los entrega de menor a mayor grado y `evaluarHorner` los pide de mayor a menor. Si no los inviertes, **no aparece ningún error** y el resultado es incorrecto: con los coeficientes del ejemplo 2 sin invertir se obtiene `26.671438` en lugar de `50.98`.
- Si ves un objeto largo en lugar de un número, agrega `.resultado` (las dos primeras funciones de la tabla 2.2 y `evaluarHorner` ya devuelven el número directamente).
- Compara la derivada numérica con un valor conocido de una función sencilla antes de usarla con datos reales, como en el ejemplo 1.
- No hagas `h` demasiado pequeño (por ejemplo `1e-12`): los errores de redondeo empeoran el resultado. Valores entre `0.1` y `1e-5` suelen ser razonables, y Richardson ayuda a no tener que elegirlo con tanto cuidado.
- Un `r2` cercano a 1 indica buen ajuste, pero no demuestra que el modelo sea el correcto: mira también la forma de los datos.
- En `regresionNoLineal`, revisa siempre `.convergio`. Si es `false`, prueba otros `parametrosIniciales` o aumenta `maxIter`.

## 5. Navegación del manual

- [Índice del manual de usuario](../README.md)
- [Capítulo anterior: guía de álgebra matricial y vectores](../10-guia-algebra-matricial-y-vectores/README.md)
- [Capítulo siguiente: guía de parser, números complejos y exportación](../12-guia-parser-complejos-y-exportacion/README.md)
