# Capítulo 13 — Ejemplos de clase y laboratorio

## 1. Propósito y qué aprenderás en este capítulo

Este capítulo es un cuaderno de ejercicios de ingeniería resueltos de principio a fin con ChuspaNumeric. Aprenderás a elegir un método según el problema, escribir los datos, leer la salida e interpretar el resultado.

**Requisitos previos**

- Una copia del proyecto con las dependencias instaladas y la librería compilada. En la carpeta raíz del proyecto, ejecuta una vez:

  ```bash
  npm ci
  npm run build
  ```

- Node.js instalado y un navegador actualizado.
- Álgebra, derivadas, integrales y nociones de ecuaciones diferenciales.

**Dos formas de trabajar**

- **Playground:** abre `playground/index.html` en el navegador. Arriba debe aparecer `Bundle UMD cargado correctamente desde ../dist/chuspanumeric.umd.js.` Elige el **Método**, completa los campos y presiona **Ejecutar**. Debajo verás **Resultado** y **Tabla de iteraciones**. El botón **Cargar ejemplo** reemplaza tus datos por los de muestra.
- **Consola:** guarda el código en un archivo `.mjs` en la carpeta raíz del proyecto y ejecútalo con `node nombre.mjs`.

En ambos casos los decimales se escriben con punto. En el Playground la potencia se escribe con `^` y `log` es el logaritmo **natural**.

## 2. Explicación detallada paso a paso

| # | Problema | Método | Dónde |
|---|---|---|---|
| 1 | Factor de fricción en una tubería | Bisección | Playground |
| 2 | Volumen molar de un gas real | Newton-Raphson | Playground |
| 3 | Tirante de un canal | Secante | Playground |
| 4 | Corrientes en un circuito | Eliminación Gaussiana | Playground |
| 5 | Distancia recorrida | Regla del Trapecio | Playground |
| 6 | Calor específico del aire | Horner | Playground |
| 7 | Enfriamiento de una pieza | Euler mejorado | Consola |
| 8 | Constante de un resorte | Regresión lineal | Consola |

### Ejercicio 1. Factor de fricción en una tubería (Bisección)

**Enunciado.** Fluye agua en una tubería con rugosidad relativa `ε/D = 0.001` y número de Reynolds `Re = 100000`. Halla el factor de fricción `f` con la ecuación de Colebrook:

`1/√f + 2·log₁₀( (ε/D)/3.7 + 2.51/(Re·√f) ) = 0`

**Por qué este método.** `f` no se puede despejar, pero se sabe que está entre 0.01 y 0.05 y que la función cambia de signo en ese intervalo. La bisección no necesita derivadas.

**Datos en el Playground** (la incógnita se escribe como `x`):

| Campo | Valor |
|---|---|
| f(x) | `1/sqrt(x) + 2*log(0.001/3.7 + 2.51/(100000*sqrt(x)))/log(10)` |
| a | `0.01` |
| b | `0.05` |
| Tolerancia | `0.000001` |
| Máx. iteraciones | `50` |

**Salida obtenida.** `"resultado": 0.022174682617187497`, `Convergió en 16 iteraciones.`

**Interpretación.** El factor de fricción es `f ≈ 0.0222`. Se usa en el Ejemplo A para calcular la caída de presión.

![Playground con el método Bisección resolviendo la ecuación de Colebrook: formulario, resultado y tabla de 16 iteraciones](./captura-01-biseccion-friccion.png)

**Qué se ve en la captura.** Arriba está el formulario con la función, el intervalo y la tolerancia. En el bloque oscuro de **Resultado** aparecen el valor hallado, cada iteración, `convergio` y el `mensaje`. Al final, la **Tabla de iteraciones** muestra cómo el intervalo `[a, b]` se reduce a la mitad en cada fila hasta la fila 16. Las columnas que no caben se ven desplazando la tabla hacia la derecha.

### Ejercicio 2. Volumen molar de CO₂ (Newton-Raphson)

**Enunciado.** Calcula el volumen molar `v` (L/mol) del CO₂ a `P = 50 atm` y `T = 350 K` con la ecuación de van der Waals, usando `a = 3.592`, `b = 0.04267` y `R = 0.082057`:

`P·v³ − (P·b + R·T)·v² + a·v − a·b = 0`

**Por qué este método.** La derivada es sencilla y el volumen de gas ideal, `R·T/P = 0.5744`, es un buen valor inicial. Newton-Raphson converge muy rápido en estas condiciones.

| Campo | Valor |
|---|---|
| f(x) | `50*x^3 - (50*0.04267 + 0.082057*350)*x^2 + 3.592*x - 3.592*0.04267` |
| f'(x) | `150*x^2 - 2*(50*0.04267 + 0.082057*350)*x + 3.592` |
| x0 | `0.5744` |
| Tolerancia | `0.000001` |
| Máx. iteraciones | `50` |

**Salida obtenida.** `"resultado": 0.4809502657956656`, `Método convergió correctamente.` (5 iteraciones).

**Interpretación.** `v ≈ 0.481 L/mol`, un 16 % menor que el de gas ideal: a esta presión las atracciones entre moléculas ya no se pueden despreciar.

![Playground con Newton-Raphson calculando el volumen molar del CO2 en 5 iteraciones](./captura-02-newton-van-der-waals.png)

**Qué se ve en la captura.** El formulario contiene la función, su derivada y el valor inicial. La tabla tiene 5 filas: `x` es la aproximación actual, `fx` y `dfx` la función y la derivada en ese punto, y `error` el cambio entre una aproximación y la siguiente, que cae hasta cerca de `4.5e-9`.

### Ejercicio 3. Tirante normal de un canal (Secante)

**Enunciado.** Un canal rectangular de ancho `4 m`, pendiente `S = 0.001` y coeficiente de Manning `n = 0.015` conduce `Q = 10 m³/s`. Halla el tirante `y` (m).

**Por qué este método.** Derivar la ecuación de Manning es laborioso. La secante solo necesita dos valores iniciales.

| Campo | Valor |
|---|---|
| f(x) | `(1/0.015)*(4*x)*pow(4*x/(4 + 2*x), 2/3)*sqrt(0.001) - 10` |
| x0 | `1` |
| x1 | `2` |
| Tolerancia | `0.000001` |
| Máx. iteraciones | `50` |

**Salida obtenida.** `"resultado": 1.3637555585459222` (5 iteraciones).

**Interpretación.** El tirante es `1.364 m`. La velocidad es `10 / (4 × 1.364) = 1.83 m/s` y el número de Froude es cercano a `0.50`: el flujo es subcrítico.

### Ejercicio 4. Corrientes de malla (Eliminación Gaussiana)

**Enunciado.** Un circuito de tres mallas lleva a estas ecuaciones (resistencias en Ω, fuentes en V):

```text
 10·I1 −  4·I2          = 12
 −4·I1 + 12·I2 − 3·I3   =  0
        −  3·I2 + 8·I3  = −5
```

**Por qué este método.** Es un sistema lineal pequeño y la diagonal domina cada fila, así que no aparecen pivotes nulos.

| Campo | Valor |
|---|---|
| Matriz A | `[[10,-4,0],[-4,12,-3],[0,-3,8]]` |
| Vector b | `[12,0,-5]` |

**Salida obtenida.** `"resultado": [1.326145552560647, 0.3153638814016173, -0.5067385444743935]`

**Interpretación.** `I1 ≈ 1.326 A`, `I2 ≈ 0.315 A` e `I3 ≈ −0.507 A`. El signo negativo indica que `I3` circula en sentido contrario al supuesto.

![Playground con Eliminación Gaussiana resolviendo las tres corrientes de malla, con los 7 pasos del cálculo](./captura-03-gauss-mallas.png)

**Qué se ve en la captura.** Los campos **Matriz A** y **Vector b** contienen el sistema. **Resultado** lista las tres corrientes al comienzo y el mensaje de éxito al final. La tabla muestra 7 pasos: el estado inicial, tres eliminaciones y tres sustituciones hacia atrás.

### Ejercicio 5. Distancia recorrida (Regla del Trapecio)

**Enunciado.** La velocidad de un vehículo es `v(t) = 20·(1 − e^(−t/5))` m/s. ¿Qué distancia recorre entre `t = 0` y `t = 10 s`?

**Por qué este método.** La distancia es la integral de la velocidad. El trapecio es el mismo cálculo que se hace en laboratorio con mediciones a intervalos iguales.

| Campo | Valor |
|---|---|
| f(x) | `20*(1 - exp(-x/5))` |
| a | `0` |
| b | `10` |
| Subintervalos | `10` |

**Salida obtenida.** `"resultado": 113.24549871630663`

**Interpretación.** Recorre cerca de `113.25 m`. El valor exacto es `200 − 100·(1 − e^(−2)) = 113.53 m`; el error es de `0.29 m`. Se obtiene menos porque la curva es cóncava y las cuerdas quedan por debajo. Con `100` subintervalos el resultado es `113.53`.

![Playground con la Regla del Trapecio calculando la distancia recorrida con 10 subintervalos](./captura-04-trapecio-distancia.png)

**Qué se ve en la captura.** El formulario define la función, los límites y 10 subintervalos. La tabla indica para cada tramo el extremo `xi`, la velocidad `fxi` y su `area`. La suma de las áreas es el `resultado`.

### Ejercicio 6. Calor específico del aire (Horner)

**Enunciado.** El calor específico molar del aire (J/(mol·K)) se aproxima con `cp(T) = −1.966e-9·T³ + 4.802e-6·T² + 0.001967·T + 28.11`. Evalúalo a `T = 500 K`.

**Por qué este método.** Horner evalúa polinomios con pocas operaciones. Los coeficientes se escriben **del grado mayor al término independiente**.

| Campo | Valor |
|---|---|
| Coeficientes | `[-1.966e-9,4.802e-6,0.001967,28.11]` |
| x | `500` |

**Salida obtenida.** `30.04825` (Horner no genera tabla de iteraciones).

**Interpretación.** A 500 K, `cp ≈ 30.05 J/(mol·K)`.

### Ejercicio 7. Enfriamiento de una pieza (Euler mejorado)

**Enunciado.** Una pieza a `90 °C` se enfría en un ambiente a `20 °C` según `dT/dt = −0.1·(T − 20)`, con `t` en minutos. Halla `T` a los 10 minutos.

**Por qué este método.** Es una ecuación diferencial de primer orden. Euler mejorado corrige cada paso y es más preciso que Euler simple. Se usa la consola porque este método no funciona en el Playground actual (ver sección 4).

```js
// enfriamiento.mjs
import { eulerMejorado } from './src/index.js';

const r = eulerMejorado({ f: (t, T) => -0.1 * (T - 20), x0: 0, y0: 90, h: 1, xFinal: 10 });
console.log(r.mensaje);
console.log(r.resultado.at(-1));
```

**Salida obtenida.**

```text
Método de Euler mejorado completado en 10 pasos.
[ 10, 45.79786893834862 ]
```

**Interpretación.** A los 10 minutos la pieza está a `45.80 °C`. La solución exacta, `20 + 70·e^(−1) = 45.75 °C`, difiere en `0.05 °C`.

### Ejercicio 8. Constante de un resorte (Regresión lineal)

**Enunciado.** En laboratorio se mide la fuerza `F` (N) para distintos alargamientos `x` (mm). Estima la constante del resorte.

**Por qué este método.** Las mediciones tienen ruido; los mínimos cuadrados hallan la recta que mejor las representa.

```js
// resorte.mjs
import { regresionLineal } from './src/index.js';

const g = regresionLineal([5, 10, 15, 20, 25], [10.2, 19.8, 30.1, 39.9, 50.0]);
console.log(g.resultado);
console.log(g.prediccion(18));
```

**Salida obtenida.**

```text
{
  pendiente: 1.994,
  intercepto: 0.08999999999999772,
  r2: 0.9999084599134895
}
35.982
```

**Interpretación.** La constante es `1.994 N/mm` (1994 N/m). `r2 ≈ 0.9999` confirma que se cumple la ley de Hooke. Para 18 mm se espera una fuerza de `35.98 N`.

## 3. Ejemplos completos de principio a fin

### Ejemplo A. Caída de presión en una tubería (terminal)

**Datos:** agua con `ρ = 998 kg/m³` y `μ = 0.001 Pa·s`; tubería de diámetro `D = 0.1 m`, longitud `L = 100 m`, `ε/D = 0.001`; `Re = 100000`.

1. En la carpeta raíz del proyecto, calcula el factor de fricción. En este comando se usa `log10`:

   ```bash
   node src/cli/trazo-cli.js biseccion --f "1/sqrt(x) + 2*log10(0.001/3.7 + 2.51/(100000*sqrt(x)))" --a 0.01 --b 0.05 --tol 0.000001
   ```

2. En la salida, comprueba `"resultado": 0.022174682617187497` y `"convergio": true`.
3. Calcula la velocidad: `V = Re·μ / (ρ·D) = 1.002 m/s`.
4. Aplica Darcy-Weisbach: `ΔP = f·(L/D)·ρ·V²/2`.

**Resultado:** `ΔP ≈ 11110 Pa` (11.1 kPa). La bomba debe compensar esa pérdida en los 100 m de tubería.

### Ejemplo B. Corrientes y potencia de un circuito (consola)

**Datos:** tres mallas. Resistencias propias de `6 Ω` (malla 1), `5 Ω` (malla 2) y `5 Ω` (malla 3); compartidas de `4 Ω` (mallas 1 y 2) y `3 Ω` (mallas 2 y 3). Fuente de `12 V` en la malla 1 y de `5 V` opuesta al sentido supuesto en la malla 3.

1. Plantea las ecuaciones de malla (son las del Ejercicio 4).
2. Crea `circuito.mjs` en la carpeta raíz del proyecto:

   ```js
   // circuito.mjs
   import { gauss } from './src/index.js';

   const [I1, I2, I3] = gauss({ A: [[10, -4, 0], [-4, 12, -3], [0, -3, 8]], b: [12, 0, -5] }).resultado;
   const enResistencias = 6*I1**2 + 4*(I1 - I2)**2 + 5*I2**2 + 3*(I2 - I3)**2 + 5*I3**2;
   const deFuentes = 12*I1 - 5*I3;
   console.log(I1.toFixed(4), I2.toFixed(4), I3.toFixed(4));
   console.log(enResistencias.toFixed(4), deFuentes.toFixed(4));
   ```

3. Ejecuta:

   ```bash
   node circuito.mjs
   ```

4. Salida:

   ```text
   1.3261 0.3154 -0.5067
   18.4474 18.4474
   ```

**Resultado:** la potencia disipada en las resistencias (`18.4474 W`) coincide con la entregada por las fuentes, lo que comprueba la solución.

## 4. Errores frecuentes y consejos prácticos

| Problema | Causa | Solución |
|---|---|---|
| Bisección muestra `se esperaba un objeto de opciones ... Se recibió: function` | El mensaje es engañoso. Ocurre, por ejemplo, cuando `f(a)` y `f(b)` tienen el mismo signo | Elige un intervalo con cambio de signo, como `[0, 2]` en lugar de `[2, 3]` para `x^2-2` |
| Gauss muestra `se esperaba un objeto de opciones { A, b }, se recibió arreglo` | También es engañoso. Ocurre, por ejemplo, con un cero como pivote: `[[0,1],[1,0]]` | Reordena las ecuaciones (y `b` en el mismo orden) |
| Cambiar **Máx. iteraciones** no tiene efecto en Bisección | El Playground actual no aplica ese campo | Controla la precisión con **Tolerancia**, o usa la terminal con `--maxIter` |
| **Euler mejorado** muestra un error en el Playground | El formulario pide **Pasos**, pero el cálculo necesita el valor final de `x` | Usa la consola con `xFinal`, como en el Ejercicio 7 |
| El logaritmo da un resultado inesperado | En el Playground `log` es el logaritmo natural | Para base 10 escribe `log(x)/log(10)` |
| `SyntaxError` al ejecutar Gauss u Horner | Falta un corchete o una coma en la matriz o lista | Revisa el formato, por ejemplo `[[1,2],[3,4]]` |

**Consejos**

- Antes de usar Bisección, evalúa la función en los dos extremos.
- Compara con una solución exacta o una estimación física siempre que exista.
- Revisa las unidades antes de interpretar el resultado.

## 5. Navegación del manual

- [Índice del manual](../README.md)
- [Capítulo anterior: parser, complejos y exportación](../12-guia-parser-complejos-y-exportacion/README.md)
- [Capítulo siguiente: solución de problemas y FAQ](../14-solucion-de-problemas-y-faq/README.md)
