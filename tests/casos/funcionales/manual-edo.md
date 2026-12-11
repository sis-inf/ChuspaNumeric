# Plan de Pruebas Manuales: Ecuaciones Diferenciales Ordinarias (EDO)

## 1. Objetivo y alcance

### Objetivo
Validar de forma manual el comportamiento real, exactitud numérica y manejo de errores de los métodos para ecuaciones diferenciales ordinarias de primer orden implementados en **ChuspaNumeric** (`src/edo/euler.js`, `src/edo/euler-mejorado.js`, `src/edo/runge_kutta_2.js` y `src/edo/runge_kutta_4.js`), contrastando sus aproximaciones contra soluciones analíticas exactas y verificando la interfaz tanto por API/CLI como en el Playground web.

### Alcance incluido
* **Métodos cubiertos (`src/edo/`):**
  * `euler({ f, x0, y0, h, xFinal })` (`src/edo/euler.js`)
  * `eulerMejorado({ f, x0, y0, h, xFinal })` (`src/edo/euler-mejorado.js`)
  * `metodHeun(f, y0, t0, tFinal, h)` y `metodoPuntoMedio(f, y0, t0, tFinal, h)` (`src/edo/runge_kutta_2.js`)
  * `rungeKutta4({ f, x0, y0, h, xFinal })` (`src/edo/runge_kutta_4.js`)
* **Canales de ejecución:**
  * Ejecución directa de módulos ESM en Node.js (`src/index.js`).
  * Interfaz de línea de comandos (`node src/cli/trazo-cli.js`).
  * Interfaz web interactiva (`playground/index.html`) verificando el estado del bundle UMD en `dist/`.
* **Validaciones cubiertas:** exactitud frente a EDO lineales y no lineales con solución analítica conocida, comparación de orden de error entre Euler y RK4 con el mismo paso $h$, casos borde de paso único o paso no divisor exacto del intervalo y rechazo de entradas inválidas ($h \le 0$, $x_{\text{Final}} \le x_0$ / $t_{\text{Final}} \le t_0$ y derivadas que retornan `NaN` o valores no finitos).

### Fuera de alcance
* Sistemas de EDO acopladas de orden superior o ecuaciones diferenciales parciales (EDP).
* Métodos adaptativos de paso variable (RKF45 / Dormand-Prince).
* Modificación del código fuente de `src/edo/*.js` o pruebas unitarias automatizadas con Jest.

---

## 2. Entorno y precondiciones

* **Entorno de ejecución:** Node.js **18 o superior** (`node -v`).
* **Dependencias instaladas:** `npm install` ejecutado en la raíz del repositorio `ChuspaNumeric`.
* **CLI operativa:** Script `node src/cli/trazo-cli.js` ejecutable sin errores de importación.
* **Playground web y bundle:** Navegador moderno (Chrome, Edge o Firefox) abriendo `playground/index.html` mediante un servidor local (ej. `npx serve .` o Live Server), verificando previamente que existan los artefactos compilados en `dist/` (`npm run build` si `dist/` no está generado).
* **Rama base:** Copia limpia del repositorio actualizada desde `dev`.

---

## 3. Casos de prueba

### NUM-EDO-01 — EDO lineal con solución exacta ($dy/dx = y$, $y(0) = 1 \rightarrow y(x) = e^x$) mediante `rungeKutta4`
* **Tipo:** Válido
* **Escenario:** Resolver el problema de valor inicial $dy/dx = y$ con $y(0) = 1$ en $[0, 1]$ usando `rungeKutta4` con paso $h = 0.1$ y comparar `res.resultado.at(-1)[1]` contra el valor analítico $e^1 \approx 2.718281828459045$.
* **Datos de entrada:**
  * Función: `f = (x, y) => y`
  * Condición inicial: `x0 = 0`, `y0 = 1`
  * Intervalo y paso: `xFinal = 1`, `h = 0.1`
* **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del proyecto.
  2. Ejecutar:
     ```bash
     node -e "import('./src/index.js').then(({ rungeKutta4 }) => {
       const res = rungeKutta4({ f: (x, y) => y, x0: 0, y0: 1, xFinal: 1, h: 0.1 });
       const yFinal = res.resultado.at(-1)[1];
       const exacto = Math.exp(1);
       console.log({ yFinal, exacto, errorAbs: Math.abs(yFinal - exacto), convergio: res.convergio, puntos: res.resultado.length });
     });"
     ```
  3. Registrar `yFinal` (`res.resultado.at(-1)[1]`), el error absoluto respecto a `Math.exp(1)` y `res.convergio`.
* **Resultado esperado:** `convergio` es `true`, `res.resultado` contiene 11 pares `[x, y]` (de `x = 0` a `x = 1`), `yFinal` es `2.718279744135166` y el error absoluto frente a $e^1$ es $\approx 2.08 \times 10^{-6}$.

### NUM-EDO-02 — Comparación de exactitud: Euler vs Runge-Kutta 4 con el mismo paso $h$
* **Tipo:** Válido
* **Escenario:** Ejecutar `euler` y `rungeKutta4` sobre la misma EDO $dy/dx = y$, $y(0) = 1$ en $[0, 1]$ con idéntico tamaño de paso $h = 0.1$ para comprobar la diferencia entre error de orden $O(h)$ y $O(h^4)$.
* **Datos de entrada:**
  * Función: `f = (x, y) => y`
  * Parámetros compartidos: `x0 = 0`, `y0 = 1`, `xFinal = 1`, `h = 0.1`
* **Pasos de ejecución:**
  1. Ejecutar desde la raíz del proyecto:
     ```bash
     node -e "import('./src/index.js').then(({ euler, rungeKutta4 }) => {
       const exacto = Math.exp(1);
       const rEuler = euler({ f: (x, y) => y, x0: 0, y0: 1, xFinal: 1, h: 0.1 });
       const rRK4 = rungeKutta4({ f: (x, y) => y, x0: 0, y0: 1, xFinal: 1, h: 0.1 });
       const yEuler = rEuler.resultado.at(-1)[1];
       const yRK4 = rRK4.resultado.at(-1)[1];
       console.log('Euler:', yEuler, 'Error:', Math.abs(yEuler - exacto));
       console.log('RK4:', yRK4, 'Error:', Math.abs(yRK4 - exacto));
     });"
     ```
  2. Comparar ambos valores obtenidos frente a $e^1 = 2.718281828459045$.
* **Resultado esperado:** `euler` devuelve `2.5937424601` (error absoluto $\approx 0.124539$), mientras que `rungeKutta4` devuelve `2.718279744135166` (error absoluto $\approx 2.08 \times 10^{-6}$), demostrando que RK4 reduce el error en casi cinco órdenes de magnitud con el mismo $h$.

### NUM-EDO-03 — EDO lineal con `eulerMejorado` (Método de Heun)
* **Tipo:** Válido
* **Escenario:** Evaluar `eulerMejorado` en $dy/dx = y$, $y(0) = 1$ en $[0, 1]$ con $h = 0.1$ para verificar precisión intermedia $O(h^2)$.
* **Datos de entrada:**
  * Función: `f = (x, y) => y`, `x0 = 0`, `y0 = 1`, `xFinal = 1`, `h = 0.1`
* **Pasos de ejecución:**
  1. Ejecutar:
     ```bash
     node -e "import('./src/index.js').then(({ eulerMejorado }) => {
       const res = eulerMejorado({ f: (x, y) => y, x0: 0, y0: 1, xFinal: 1, h: 0.1 });
       const yFinal = res.resultado.at(-1)[1];
       console.log({ yFinal, errorAbs: Math.abs(yFinal - Math.exp(1)), convergio: res.convergio });
     });"
     ```
  2. Comprobar que el error sea significativamente menor que el de Euler simple (`0.124539`).
* **Resultado esperado:** `convergio: true`, `yFinal` es `2.714080846608224` y error absoluto de `0.004200981850821` ($\approx 4.20 \times 10^{-3}$).

### NUM-EDO-04 — Métodos de Runge-Kutta de orden 2 (`metodHeun` y `metodoPuntoMedio`)
* **Tipo:** Válido
* **Escenario:** Verificar las dos variantes de RK2 exportadas en `src/edo/runge_kutta_2.js` (firma posicional `(f, y0, t0, tFinal, h)`, que retornan un arreglo de objetos `{ t, y }`) sobre $dy/dt = -2ty$ con $y(0) = 1$ en $[0, 1]$ (solución analítica $y(t) = e^{-t^2}$, en $t=1 \rightarrow e^{-1} \approx 0.36787944117144233$).
* **Datos de entrada:**
  * Argumentos posicionales: `f = (t, y) => -2 * t * y`, `y0 = 1`, `t0 = 0`, `tFinal = 1`, `h = 0.05`
* **Pasos de ejecución:**
  1. Ejecutar:
     ```bash
     node -e "import('./src/index.js').then(({ metodHeun, metodoPuntoMedio }) => {
       const exacto = Math.exp(-1);
       const hRes = metodHeun((t, y) => -2 * t * y, 1, 0, 1, 0.05);
       const pmRes = metodoPuntoMedio((t, y) => -2 * t * y, 1, 0, 1, 0.05);
       const yHeun = hRes.at(-1).y;
       const yPM = pmRes.at(-1).y;
       console.log('Heun:', yHeun, 'Err:', Math.abs(yHeun - exacto));
       console.log('PuntoMedio:', yPM, 'Err:', Math.abs(yPM - exacto));
     });"
     ```
  2. Verificar ambos resultados contra $e^{-1}$.
* **Resultado esperado:** Ambos métodos devuelven un arreglo de 21 objetos `{ t, y }` con `yHeun = 0.3681805321327081` (error $\approx 3.01 \times 10^{-4}$) y `yPM = 0.36771297391601776` (error $\approx 1.66 \times 10^{-4}$).

### NUM-EDO-05 — EDO no lineal separable con solución analítica conocida ($dy/dx = y^2$, $y(0) = 0.5 \rightarrow y(x) = \frac{1}{2 - x}$)
* **Tipo:** Válido
* **Escenario:** Resolver la EDO no lineal $dy/dx = y^2$ con $y(0) = 0.5$ en $[0, 1]$ usando `rungeKutta4` con $h = 0.1$ y comparar contra la solución exacta $y(1) = \frac{1}{2 - 1} = 1.0$.
* **Datos de entrada:**
  * Función: `f = (x, y) => y * y`
  * Parámetros: `x0 = 0`, `y0 = 0.5`, `xFinal = 1`, `h = 0.1`
* **Pasos de ejecución:**
  1. Ejecutar:
     ```bash
     node -e "import('./src/index.js').then(({ rungeKutta4 }) => {
       const res = rungeKutta4({ f: (x, y) => y * y, x0: 0, y0: 0.5, xFinal: 1, h: 0.1 });
       const yFinal = res.resultado.at(-1)[1];
       console.log({ yFinal, exacto: 1.0, errorAbs: Math.abs(yFinal - 1.0), convergio: res.convergio });
     });"
     ```
  2. Verificar la cercanía al valor analítico `1.0`.
* **Resultado esperado:** `convergio: true`, `yFinal` es `0.9999988038679172` y error absoluto de `1.1961320828003712e-6` ($\approx 1.20 \times 10^{-6}$).

### NUM-EDO-06 — Verificación de disponibilidad EDO en la CLI (`node src/cli/trazo-cli.js --help`) y ejecución en Playground web (`playground/index.html`)
* **Tipo:** Válido
* **Escenario:** Comprobar si la CLI (`src/cli/trazo-cli.js`) expone comandos o métodos para EDO mediante `--help`, y validar la resolución interactiva de `dy/dx = y` en el Playground web (`playground/index.html`) verificando el estado del bundle en `dist/`.
* **Datos de entrada:**
  * Comando CLI: `node src/cli/trazo-cli.js --help`
  * Recurso web: `playground/index.html` y carpeta `dist/` con `f(x, y) = y`, `x0 = 0`, `y0 = 1`, `xFinal = 1`, `h = 0.1`.
* **Pasos de ejecución:**
  1. Ejecutar `node src/cli/trazo-cli.js --help` desde la raíz del proyecto e inspeccionar los métodos listados en la ayuda de la CLI.
  2. Comprobar el estado del bundle en `dist/` ejecutando `ls dist` (o `dir dist` en Windows); si no existe, generar con `npm run build`.
  3. Servir la raíz del repositorio (`npx serve .`) y abrir `playground/index.html` en un navegador moderno, seleccionando la categoría de **Ecuaciones Diferenciales (EDO)** con `f(x, y) = y`, `x0 = 0`, `y0 = 1`, `xFinal = 1`, `h = 0.1`.
* **Resultado esperado:**
  * **En CLI (`node src/cli/trazo-cli.js --help`):** La salida actual solo lista Bisección y Newton-Raphson (no incluye métodos EDO). Al ejecutar la prueba manual, registrar esta ausencia de soporte EDO en CLI como **Falla** o **Bloqueado** en la plantilla de resultados (sin intentar ejecutar un subcomando EDO inexistente).
  * **En Playground web:** El bundle en `dist/` carga sin errores en consola del navegador y la interfaz muestra la tabla de puntos con el valor final aproximado `2.71828...`.

### NUM-EDO-07 — Paso único donde $h = x_{\text{Final}} - x_0$ (Caso borde)
* **Tipo:** Borde
* **Escenario:** Ejecutar `rungeKutta4` y `euler` cuando el tamaño de paso $h$ abarca exactamente todo el intervalo en una sola iteración ($x_0 = 0$, $x_{\text{Final}} = 0.5$, $h = 0.5$).
* **Datos de entrada:**
  * Función: `f = (x, y) => y`, `x0 = 0`, `y0 = 1`, `xFinal = 0.5`, `h = 0.5`
* **Pasos de ejecución:**
  1. Ejecutar:
     ```bash
     node -e "import('./src/index.js').then(({ euler, rungeKutta4 }) => {
       console.log('Euler 1 paso:', euler({ f: (x, y) => y, x0: 0, y0: 1, xFinal: 0.5, h: 0.5 }).resultado);
       console.log('RK4 1 paso:', rungeKutta4({ f: (x, y) => y, x0: 0, y0: 1, xFinal: 0.5, h: 0.5 }).resultado);
     });"
     ```
  2. Verificar los pares `[x, y]` devueltos en `resultado` y que `x` finalice exactamente en `0.5`.
* **Resultado esperado:** Ambos métodos generan `[[0, 1], [0.5, yFinal]]` (1 paso), `convergio: true`, `euler` retorna `1.5` y `rungeKutta4` retorna `1.6484375` (frente a $e^{0.5} \approx 1.64872127$).

### NUM-EDO-08 — Paso $h$ no divisor exacto del intervalo $(x_{\text{Final}} - x_0)$ (Caso borde)
* **Tipo:** Borde
* **Escenario:** Probar `rungeKutta4` cuando $(x_{\text{Final}} - x_0) / h$ no es un entero exacto (por ejemplo $x_0 = 0$, $x_{\text{Final}} = 1$, $h = 0.3$) para observar cómo resuelve los pasos completos dentro de $[x_0, x_{\text{Final}}]$.
* **Datos de entrada:**
  * Función: `f = (x, y) => y`, `x0 = 0`, `y0 = 1`, `xFinal = 1`, `h = 0.3`
* **Pasos de ejecución:**
  1. Ejecutar:
     ```bash
     node -e "import('./src/index.js').then(({ rungeKutta4 }) => {
       const res = rungeKutta4({ f: (x, y) => y, x0: 0, y0: 1, xFinal: 1, h: 0.3 });
       console.log(res.resultado);
     });"
     ```
  2. Inspeccionar el arreglo `res.resultado` para verificar los puntos generados hasta `x = 0.9`.
* **Resultado esperado:** El algoritmo finaliza sin bucle infinito ni desbordamiento fuera de `xFinal = 1`, ejecutando 3 pasos completos (`x = 0, 0.3, 0.6, 0.9`) con valor final `2.4594866381910214` (frente a $e^{0.9} \approx 2.45960311$).

### NUM-EDO-09 — Tamaño de paso inválido $h \le 0$ (Caso inválido)
* **Tipo:** Inválido
* **Escenario:** Invocar `rungeKutta4` con $h = 0$ y con $h = -0.1$ usando parámetros válidos en `x0`, `y0` y `xFinal` para validar el rechazo específico del paso no positivo.
* **Datos de entrada:**
  * `f = (x, y) => y`, `x0 = 0`, `y0 = 1`, `xFinal = 1`, `h = 0` y `h = -0.1`
* **Pasos de ejecución:**
  1. Ejecutar:
     ```bash
     node -e "import('./src/index.js').then(({ rungeKutta4 }) => {
       for (const h of [0, -0.1]) {
         try {
           rungeKutta4({ f: (x, y) => y, x0: 0, y0: 1, xFinal: 1, h });
           console.error('FALLO: aceptó h =', h);
         } catch (err) {
           console.log('OK h =', h, '->', err.name, ':', err.message);
         }
       }
     });"
     ```
  2. Verificar que se lance excepción controlada específica sobre `h` y no ocurra un ciclo infinito.
* **Resultado esperado:** El método lanza `ErrorParametros: El paso h debe ser mayor que cero.`.

### NUM-EDO-10 — Intervalo inválido $x_{\text{Final}} \le x_0$ / $t_{\text{Final}} \le t_0$ (Caso inválido)
* **Tipo:** Inválido
* **Escenario:** Invocar `euler` con `xFinal = x0` (`x0 = 1, xFinal = 1`) y `xFinal < x0` (`x0 = 1, xFinal = 0.5`) con paso válido `h = 0.1` para comprobar la validación del intervalo.
* **Datos de entrada:**
  * Caso A: `x0 = 1`, `y0 = 1`, `xFinal = 1`, `h = 0.1`
  * Caso B: `x0 = 1`, `y0 = 1`, `xFinal = 0.5`, `h = 0.1`
* **Pasos de ejecución:**
  1. Ejecutar:
     ```bash
     node -e "import('./src/index.js').then(({ euler }) => {
       for (const xFinal of [1, 0.5]) {
         try {
           euler({ f: (x, y) => y, x0: 1, y0: 1, xFinal, h: 0.1 });
           console.error('FALLO: aceptó xFinal =', xFinal);
         } catch (err) {
           console.log('OK xFinal =', xFinal, '->', err.name, ':', err.message);
         }
       }
     });"
     ```
  2. Comprobar que la validación rechaza ambos casos por intervalo inválido.
* **Resultado esperado:** Se lanza `ErrorParametros: ChuspaNumeric.euler: 'xFinal' debe ser mayor que 'x0'.`.

### NUM-EDO-11 — Función derivada $f(x, y)$ que devuelve `NaN` o valor no finito (Caso inválido)
* **Tipo:** Inválido
* **Escenario:** Evaluar `euler` y `rungeKutta4` con parámetros numéricos válidos (`x0 = 0`, `y0 = -1`, `xFinal = 1`, `h = 0.1`) pero una función `f = (x, y) => Math.sqrt(y)` que produce `NaN` al evaluarse en $y < 0$, verificando que no propague resultados silenciosos como válidos.
* **Datos de entrada:**
  * Función: `f = (x, y) => Math.sqrt(y)` con `x0 = 0`, `y0 = -1`, `xFinal = 1`, `h = 0.1`
* **Pasos de ejecución:**
  1. Ejecutar:
     ```bash
     node -e "import('./src/index.js').then(({ euler, rungeKutta4 }) => {
       for (const [nombre, fn] of [['euler', euler], ['rk4', rungeKutta4]]) {
         try {
           const res = fn({ f: (x, y) => Math.sqrt(y), x0: 0, y0: -1, xFinal: 1, h: 0.1 });
           console.log(nombre, 'retornó:', res);
         } catch (err) {
           console.log('OK', nombre, 'lanzó ->', err.name, ':', err.message);
         }
       }
     });"
     ```
  2. Verificar que el método detecte el valor no finito (`NaN`) y detenga la ejecución lanzando un error controlado.
* **Resultado esperado:** Ambos métodos detectan inmediatamente que $f(x, y)$ devolvió `NaN` y lanzan `ErrorParametros: La derivada y los valores calculados deben ser numeros finitos.`.

---

## 4. Plantilla de registro de resultados

Copiar esta tabla vacía en `tests/reportes/ejecucion-manual-edo.md` para documentar la ejecución:

| ID | Resultado real | Estado (Pasa/Falla/Bloqueado) | Evidencia | Bug (#) |
| :--- | :--- | :--- | :--- | :--- |
| NUM-EDO-01 | | | | |
| NUM-EDO-02 | | | | |
| NUM-EDO-03 | | | | |
| NUM-EDO-04 | | | | |
| NUM-EDO-05 | | | | |
| NUM-EDO-06 | | | | |
| NUM-EDO-07 | | | | |
| NUM-EDO-08 | | | | |
| NUM-EDO-09 | | | | |
| NUM-EDO-10 | | | | |
| NUM-EDO-11 | | | | |

