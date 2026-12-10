# Plan de Pruebas Manuales: Ecuaciones Diferenciales Ordinarias (EDO)

## 1. Objetivo y alcance

### Objetivo
Validar de forma manual el comportamiento real, exactitud numérica y manejo de errores de los métodos para ecuaciones diferenciales ordinarias de primer orden implementados en **ChuspaNumeric** (`src/edo/euler.js`, `src/edo/euler-mejorado.js`, `src/edo/runge_kutta_2.js` y `src/edo/runge_kutta_4.js`), contrastando sus aproximaciones contra soluciones analíticas exactas y verificando la interfaz tanto por API/CLI como en el Playground web.

### Alcance incluido
* **Métodos cubiertos (`src/edo/`):**
  * `euler` (`src/edo/euler.js`)
  * `eulerMejorado` (`src/edo/euler-mejorado.js`)
  * `metodHeun` y `metodoPuntoMedio` (`src/edo/runge_kutta_2.js`)
  * `rungeKutta4` (`src/edo/runge_kutta_4.js`)
* **Canales de ejecución:**
  * Ejecución directa de módulos ESM en Node.js (`src/index.js`).
  * Interfaz de línea de comandos (`node src/cli/trazo-cli.js`).
  * Interfaz web interactiva (`playground/index.html`) verificando el estado del bundle UMD en `dist/`.
* **Validaciones cubiertas:** exactitud frente a EDO lineales y no lineales con solución analítica conocida, comparación de orden de error entre Euler y RK4 con el mismo paso $h$, casos borde de paso único o truncamiento de intervalo y rechazo de entradas inválidas ($h \le 0$, $t_{\text{final}} \le t_0$ y funciones que retornan `NaN` o `Infinity`).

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

### NUM-EDO-01 — EDO lineal con solución exacta ($dy/dt = y$, $y(0) = 1 \rightarrow y(t) = e^t$) mediante `rungeKutta4`
* **Tipo:** Válido
* **Escenario:** Resolver el problema de valor inicial $dy/dt = y$ con $y(0) = 1$ en $[0, 1]$ usando `rungeKutta4` con paso $h = 0.1$ y comparar contra el valor analítico $e^1 \approx 2.718281828459045$.
* **Datos de entrada:**
  * Función: `f = (t, y) => y`
  * Condición inicial: `t0 = 0`, `y0 = 1`
  * Intervalo y paso: `tFinal = 1`, `h = 0.1`
* **Pasos de ejecución:**
  1. Abrir una terminal en la raíz del proyecto.
  2. Ejecutar:
     ```bash
     node -e "import('./src/index.js').then(({ rungeKutta4 }) => {
       const res = rungeKutta4({ f: (t, y) => y, t0: 0, y0: 1, tFinal: 1, h: 0.1 });
       const exacto = Math.exp(1);
       console.log({ resultado: res.resultado, exacto, errorAbs: Math.abs(res.resultado - exacto), convergio: res.convergio, pasos: res.iteraciones.length });
     });"
     ```
  3. Registrar `res.resultado`, el error absoluto respecto a `Math.exp(1)` y `res.convergio`.
* **Resultado esperado:** `convergio` es `true`, se generan 10 pasos en `iteraciones`, `resultado` es aproximadamente `2.7182818` y el error absoluto frente a $e^1$ es menor que $1 \times 10^{-6}$.

### NUM-EDO-02 — Comparación de exactitud: Euler vs Runge-Kutta 4 con el mismo paso $h$
* **Tipo:** Válido
* **Escenario:** Ejecutar `euler` y `rungeKutta4` sobre la misma EDO $dy/dt = y$, $y(0) = 1$ en $[0, 1]$ con idéntico tamaño de paso $h = 0.1$ para comprobar la diferencia entre error de orden $O(h)$ y $O(h^4)$.
* **Datos de entrada:**
  * Función: `f = (t, y) => y`
  * Parámetros compartidos: `t0 = 0`, `y0 = 1`, `tFinal = 1`, `h = 0.1`
* **Pasos de ejecución:**
  1. Ejecutar desde la raíz del proyecto:
     ```bash
     node -e "import('./src/index.js').then(({ euler, rungeKutta4 }) => {
       const exacto = Math.exp(1);
       const rEuler = euler({ f: (t, y) => y, t0: 0, y0: 1, tFinal: 1, h: 0.1 });
       const rRK4 = rungeKutta4({ f: (t, y) => y, t0: 0, y0: 1, tFinal: 1, h: 0.1 });
       console.log('Euler:', rEuler.resultado, 'Error:', Math.abs(rEuler.resultado - exacto));
       console.log('RK4:', rRK4.resultado, 'Error:', Math.abs(rRK4.resultado - exacto));
     });"
     ```
  2. Comparar ambos valores obtenidos frente a $e^1 = 2.718281828459045$.
* **Resultado esperado:** `euler` devuelve `2.5937424601` (error absoluto $\approx 0.124539$), mientras que `rungeKutta4` devuelve `2.7182817983...` (error absoluto $\approx 3.01 \times 10^{-8}$), demostrando que RK4 reduce el error en más de seis órdenes de magnitud con el mismo $h$.

### NUM-EDO-03 — EDO lineal con `eulerMejorado` (Método de Heun)
* **Tipo:** Válido
* **Escenario:** Evaluar `eulerMejorado` en $dy/dt = y$, $y(0) = 1$ en $[0, 1]$ con $h = 0.1$ para verificar precisión intermedia $O(h^2)$.
* **Datos de entrada:**
  * Función: `f = (t, y) => y`, `t0 = 0`, `y0 = 1`, `tFinal = 1`, `h = 0.1`
* **Pasos de ejecución:**
  1. Ejecutar:
     ```bash
     node -e "import('./src/index.js').then(({ eulerMejorado }) => {
       const res = eulerMejorado({ f: (t, y) => y, t0: 0, y0: 1, tFinal: 1, h: 0.1 });
       console.log({ resultado: res.resultado, errorAbs: Math.abs(res.resultado - Math.exp(1)), convergio: res.convergio });
     });"
     ```
  2. Comprobar que el error sea significativamente menor que el de Euler simple (`0.124539`).
* **Resultado esperado:** `convergio: true`, `resultado` cercano a `2.7140808` y error absoluto aproximado de `0.004201` ($\approx 4.2 \times 10^{-3}$).

### NUM-EDO-04 — Métodos de Runge-Kutta de orden 2 (`metodHeun` y `metodoPuntoMedio`)
* **Tipo:** Válido
* **Escenario:** Verificar las dos variantes de RK2 exportadas en `src/edo/runge_kutta_2.js` sobre $dy/dt = -2ty$ con $y(0) = 1$ en $[0, 1]$ (solución analítica $y(t) = e^{-t^2}$, en $t=1 \rightarrow e^{-1} \approx 0.36787944117144233$).
* **Datos de entrada:**
  * Función: `f = (t, y) => -2 * t * y`, `t0 = 0`, `y0 = 1`, `tFinal = 1`, `h = 0.05`
* **Pasos de ejecución:**
  1. Ejecutar:
     ```bash
     node -e "import('./src/index.js').then(({ metodHeun, metodoPuntoMedio }) => {
       const exacto = Math.exp(-1);
       const hRes = metodHeun({ f: (t, y) => -2 * t * y, t0: 0, y0: 1, tFinal: 1, h: 0.05 });
       const pmRes = metodoPuntoMedio({ f: (t, y) => -2 * t * y, t0: 0, y0: 1, tFinal: 1, h: 0.05 });
       console.log('Heun:', hRes.resultado, 'Err:', Math.abs(hRes.resultado - exacto));
       console.log('PuntoMedio:', pmRes.resultado, 'Err:', Math.abs(pmRes.resultado - exacto));
     });"
     ```
  2. Verificar ambos resultados contra $e^{-1}$.
* **Resultado esperado:** Ambos métodos devuelven `convergio: true` y aproximaciones cercanas a `0.367879` con error absoluto menor a $5 \times 10^{-4}$.

### NUM-EDO-05 — EDO no lineal separable con solución analítica conocida ($dy/dt = y^2$, $y(0) = 0.5 \rightarrow y(t) = \frac{1}{2 - t}$)
* **Tipo:** Válido
* **Escenario:** Resolver la EDO no lineal $dy/dt = y^2$ con $y(0) = 0.5$ en $[0, 1]$ usando `rungeKutta4` con $h = 0.1$ y comparar contra la solución exacta $y(1) = \frac{1}{2 - 1} = 1.0$.
* **Datos de entrada:**
  * Función: `f = (t, y) => y * y`
  * Parámetros: `t0 = 0`, `y0 = 0.5`, `tFinal = 1`, `h = 0.1`
* **Pasos de ejecución:**
  1. Ejecutar:
     ```bash
     node -e "import('./src/index.js').then(({ rungeKutta4 }) => {
       const res = rungeKutta4({ f: (t, y) => y * y, t0: 0, y0: 0.5, tFinal: 1, h: 0.1 });
       console.log({ resultado: res.resultado, exacto: 1.0, errorAbs: Math.abs(res.resultado - 1.0), convergio: res.convergio });
     });"
     ```
  2. Verificar la cercanía al valor analítico `1.0`.
* **Resultado esperado:** `convergio: true`, `resultado` $\approx 0.9999999$ y error absoluto menor que $1 \times 10^{-6}$.

### NUM-EDO-06 — Ejecución desde la CLI (`node src/cli/trazo-cli.js`) y verificación en Playground web (`playground/index.html`)
* **Tipo:** Válido
* **Escenario:** Confirmar la disponibilidad y ejecución funcional de los métodos EDO tanto por línea de comandos como en el Playground web verificando el bundle en `dist/`.
* **Datos de entrada:**
  * Comando CLI: `node src/cli/trazo-cli.js --help` (y ejecución del subcomando/método EDO disponible en la CLI).
  * Recurso web: `playground/index.html` y carpeta `dist/`.
* **Pasos de ejecución:**
  1. Comprobar el estado del bundle en `dist/` ejecutando `ls dist` (o `dir dist` en Windows); si está vacío, ejecutar `npm run build`.
  2. Ejecutar `node src/cli/trazo-cli.js --help` para verificar los comandos EDO soportados y probar la resolución de `dy/dt = y` desde la CLI.
  3. Servir la raíz del repositorio (`npx serve .`) y abrir `playground/index.html` en un navegador moderno, seleccionando la categoría de **Ecuaciones Diferenciales (EDO)** con `f(t, y) = y`, `t0 = 0`, `y0 = 1`, `tFinal = 1`, `h = 0.1`.
* **Resultado esperado:** El bundle en `dist/` carga sin errores en consola del navegador, la CLI responde sin fallos de módulos y el Playground muestra la tabla de iteraciones y el valor final aproximado `2.71828...`.

### NUM-EDO-07 — Paso único donde $h = t_{\text{final}} - t_0$ (Caso borde)
* **Tipo:** Borde
* **Escenario:** Ejecutar `rungeKutta4` y `euler` cuando el tamaño de paso $h$ abarca exactamente todo el intervalo en una sola iteración ($t_0 = 0$, $t_{\text{final}} = 0.5$, $h = 0.5$).
* **Datos de entrada:**
  * Función: `f = (t, y) => y`, `t0 = 0`, `y0 = 1`, `tFinal = 0.5`, `h = 0.5`
* **Pasos de ejecución:**
  1. Ejecutar:
     ```bash
     node -e "import('./src/index.js').then(({ euler, rungeKutta4 }) => {
       console.log('Euler 1 paso:', euler({ f: (t, y) => y, t0: 0, y0: 1, tFinal: 0.5, h: 0.5 }));
       console.log('RK4 1 paso:', rungeKutta4({ f: (t, y) => y, t0: 0, y0: 1, tFinal: 0.5, h: 0.5 }));
     });"
     ```
  2. Verificar el número de pasos ejecutados y que `t` finalice exactamente en `0.5`.
* **Resultado esperado:** Ambos métodos ejecutan exactamente 1 paso, `convergio: true`, `euler` retorna `1.5` y `rungeKutta4` retorna `1.6484375` (frente a $e^{0.5} \approx 1.64872127$).

### NUM-EDO-08 — Paso $h$ no divisor exacto del intervalo $(t_{\text{final}} - t_0)$ (Caso borde)
* **Tipo:** Borde
* **Escenario:** Probar `rungeKutta4` cuando $(t_{\text{final}} - t_0) / h$ no es un entero exacto (por ejemplo $t_0 = 0$, $t_{\text{final}} = 1$, $h = 0.3$) para observar cómo ajusta o detiene el último paso el algoritmo.
* **Datos de entrada:**
  * Función: `f = (t, y) => y`, `t0 = 0`, `y0 = 1`, `tFinal = 1`, `h = 0.3`
* **Pasos de ejecución:**
  1. Ejecutar:
     ```bash
     node -e "import('./src/index.js').then(({ rungeKutta4 }) => {
       const res = rungeKutta4({ f: (t, y) => y, t0: 0, y0: 1, tFinal: 1, h: 0.3 });
       console.log(res);
     });"
     ```
  2. Inspeccionar el arreglo `res.iteraciones` para verificar el valor final de `t` y `y`.
* **Resultado esperado:** El algoritmo finaliza sin bucle infinito ni desbordamiento fuera de `tFinal = 1`, registrando de forma consistente los pasos ejecutados en `res.iteraciones`.

### NUM-EDO-09 — Tamaño de paso inválido $h \le 0$ (Caso inválido)
* **Tipo:** Inválido
* **Escenario:** Invocar `euler`, `eulerMejorado`, `metodHeun` y `rungeKutta4` con $h = 0$ y con $h = -0.1$ para validar el rechazo inmediato de pasos nulos o negativos.
* **Datos de entrada:**
  * `f = (t, y) => y`, `t0 = 0`, `y0 = 1`, `tFinal = 1`, `h = 0` y `h = -0.1`
* **Pasos de ejecución:**
  1. Ejecutar:
     ```bash
     node -e "import('./src/index.js').then(({ euler, rungeKutta4 }) => {
       for (const h of [0, -0.1]) {
         try {
           rungeKutta4({ f: (t, y) => y, t0: 0, y0: 1, tFinal: 1, h });
           console.error('FALLO: aceptó h =', h);
         } catch (err) {
           console.log('OK h =', h, '->', err.name, ':', err.message);
         }
       }
     });"
     ```
  2. Verificar que se lance excepción controlada y no ocurra un ciclo infinito.
* **Resultado esperado:** Todos los métodos lanzan `ErrorParametros` con un mensaje claro indicando que el paso `h` debe ser un número positivo mayor que cero.

### NUM-EDO-10 — Intervalo inválido $t_{\text{final}} \le t_0$ (Caso inválido)
* **Tipo:** Inválido
* **Escenario:** Invocar los métodos de EDO con `tFinal = t0` (`t0 = 1, tFinal = 1`) y `tFinal < t0` (`t0 = 2, tFinal = 1`) para comprobar la validación del intervalo temporal.
* **Datos de entrada:**
  * Caso A: `t0 = 1`, `tFinal = 1`, `h = 0.1`
  * Caso B: `t0 = 2`, `tFinal = 1`, `h = 0.1`
* **Pasos de ejecución:**
  1. Ejecutar:
     ```bash
     node -e "import('./src/index.js').then(({ euler, eulerMejorado, rungeKutta4 }) => {
       for (const tFinal of [1, 0.5]) {
         try {
           euler({ f: (t, y) => y, t0: 1, y0: 1, tFinal, h: 0.1 });
           console.error('FALLO: aceptó tFinal =', tFinal);
         } catch (err) {
           console.log('OK tFinal =', tFinal, '->', err.name, ':', err.message);
         }
       }
     });"
     ```
  2. Comprobar que la validación rechaza ambos casos.
* **Resultado esperado:** Se lanza `ErrorParametros` indicando que `tFinal` debe ser estrictamente mayor que `t0`.

### NUM-EDO-11 — Función derivada $f(t, y)$ que devuelve `NaN` o valor no finito (Caso inválido)
* **Tipo:** Inválido
* **Escenario:** Evaluar `euler` y `rungeKutta4` con una función que produce `NaN` (por ejemplo `Math.sqrt(y)` cuando $y_0 = -1$, o división `1 / (t - 0.2)` en un nodo) para verificar que el cálculo no propague resultados silenciosos como válidos.
* **Datos de entrada:**
  * Función: `f = (t, y) => Math.sqrt(y)` con `t0 = 0`, `y0 = -1`, `tFinal = 1`, `h = 0.1`
* **Pasos de ejecución:**
  1. Ejecutar:
     ```bash
     node -e "import('./src/index.js').then(({ euler, rungeKutta4 }) => {
       for (const [nombre, fn] of [['euler', euler], ['rk4', rungeKutta4]]) {
         try {
           const res = fn({ f: (t, y) => Math.sqrt(y), t0: 0, y0: -1, tFinal: 1, h: 0.1 });
           console.log(nombre, 'retornó:', res);
         } catch (err) {
           console.log('OK', nombre, 'lanzó ->', err.name, ':', err.message);
         }
       }
     });"
     ```
  2. Verificar que el método detecte el valor no finito (`NaN` / `Infinity`) y detenga la ejecución lanzando un error controlado (`ErrorDominio` o `ErrorParametros`).
* **Resultado esperado:** El método detecta inmediatamente que $f(t, y)$ devolvió `NaN` y lanza un error tipado (`ErrorDominio` / `ErrorParametros`) sin marcar `convergio: true`.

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