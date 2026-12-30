# Plan de regresión manual: precisión numérica y convergencia

## 1. Objetivo

Verificar que los métodos numéricos de ChuspaNumeric mantengan resultados precisos, convergencia consistente y una estructura de respuesta uniforme después de los cambios realizados en el proyecto.

La suite busca detectar regresiones en:

- Precisión de las soluciones numéricas.

- Criterios de convergencia y tolerancias.

- Comportamiento de los métodos iterativos.

- Registro de iteraciones.

- Estructura del contrato de resultados.

- Disponibilidad y consistencia de las exportaciones públicas.

## 2. Alcance

### 2.1 Funcionalidades incluidas

Se probarán los siguientes módulos:

- Raíces: bisección, Newton-Raphson y secante.

- Sistemas lineales: eliminación gaussiana y Jacobi.

- Integración numérica: Simpson 1/3, Romberg y Gauss-Legendre.

- Ecuaciones diferenciales ordinarias: Runge-Kutta 4 y Euler mejorado.

También se verificará el contrato común definido en `src/core/contrato.js` y la disponibilidad de los métodos seleccionados mediante `src/index.js`.

### 2.2 Archivos y superficies involucradas

- `src/core/contrato.js`

- `src/index.js`

- `src/no-lineales/biseccion.js`

- `src/no-lineales/newton-raphson.js`

- `src/no-lineales/secante.js`

- `src/lineales/gauss.js`

- `src/lineales/jacobi.js`

- `src/integracion/simpson-13.js`

- `src/integracion/romberg.js`

- `src/integracion/gauss_legendre.js`

- `src/edo/runge_kutta_4.js`

- `src/edo/euler-mejorado.js`

### 2.3 Exclusiones

- Modificación de implementaciones de métodos numéricos.

- Modificación de pruebas automatizadas.

- Evaluación de rendimiento bajo cargas masivas.

- Comparación de resultados con servicios externos.

- Pruebas de interfaces gráficas como sustituto de las funciones de la biblioteca.

## 3. Entorno y precondiciones

### 3.1 Requisitos

- Node.js 18 o superior.

- npm instalado.

- Dependencias del proyecto instaladas.

- Repositorio actualizado con la rama `dev`.

- Navegador moderno únicamente si se requiere comprobar el Playground.

- Bundle UMD de `dist/` disponible si se realiza una comprobación de distribución.

### 3.2 Preparación

Desde la raíz del repositorio:

```bash

npm install

```

Registrar la versión de Node.js y npm:

```bash

node --version

npm --version

```

Registrar el commit utilizado:

```bash

git rev-parse HEAD

```

### 3.3 Ejecución de pruebas

Los casos se ejecutarán mediante scripts temporales de Node.js que importen las funciones correspondientes desde `src/index.js`.

No se deben modificar archivos de implementación ni agregar pruebas permanentes al repositorio durante esta ejecución manual.

## 4. Contrato común de resultados

Los métodos que utilizan `crearResultado` deben conservar, como mínimo, las siguientes propiedades:

| Propiedad | Tipo esperado | Verificación |

|---|---|---|

| `resultado` | Número, arreglo u objeto | Debe contener el resultado del método. |

| `iteraciones` | Array | Debe ser un arreglo. |

| `convergio` | Boolean | Debe ser booleano. |

| `mensaje` | String | Debe contener un mensaje. |

| `meta` | Object | Debe contener información del método. |

| `meta.metodo` | String | Debe identificar el método. |

| `meta.parametros` | Object | Debe registrar los parámetros utilizados. |

| `meta.tiempo_ms` | Number | Debe ser un número finito no negativo. |

Las propiedades opcionales `warnings`, `tiempoMs` y `toleranciaFinal` no deben exigirse cuando el método no las proporciona.

**Importante:** Simpson 1/3 y Simpson 3/8 establecen `tiempo_ms: 0`. Esto es parte de su implementación actual y no debe confundirse con una medición real de rendimiento.

En los casos que devuelven `convergio`, se verificará el valor booleano y se comprobará que el resultado cumpla la precisión indicada.

## 5. Casos de regresión

### NUM-REG-01 — Bisección para aproximar la raíz de x² - 2

- **Tipo:** Válido.

- **Método:** `biseccion`.

- **Escenario:** Aproximación de la raíz cuadrada de 2 mediante un intervalo con cambio de signo.

- **Datos exactos:**

```javascript

{

   f: (x) => x * x - 2,

   a: 1,

   b: 2,

   tolerancia: 1e-10,

   maxIter: 100

}

```

- **Resultado matemático esperado:** `1.4142135623730951`.

- **Tolerancia máxima:** `1e-10`.

**Pasos:**

1. Importar `biseccion` desde la API pública.

2. Ejecutar el método con los parámetros indicados.

3. Comprobar que `convergio` sea `true`.

4. Comprobar que `resultado` sea finito.

5. Comparar el resultado con `Math.sqrt(2)`.

6. Verificar que el error absoluto sea menor o igual a `1e-10`.

7. Comprobar que `iteraciones` sea un arreglo no vacío.

8. Verificar la estructura del contrato común.

**Resultado verificable:** la aproximación debe encontrarse dentro de la tolerancia indicada respecto a `Math.sqrt(2)`.

### NUM-REG-02 — Newton-Raphson para aproximar la raíz de x² - 2

- **Tipo:** Válido.

- **Método:** `newtonRaphson`.

- **Escenario:** Comprobar la convergencia utilizando la derivada de la función.

- **Datos exactos:**

```javascript

{

   f: (x) => x * x - 2,

   df: (x) => 2 * x,

   x0: 1,

   tolerancia: 1e-10,

   maxIter: 100

}

```

- **Resultado matemático esperado:** `1.4142135623730951`.

- **Tolerancia máxima:** `1e-10`.

**Pasos:**

1. Importar `newtonRaphson`.

2. Ejecutar el método con los parámetros indicados.

3. Comprobar que `convergio` sea `true`.

4. Verificar que `resultado` sea finito.

5. Comparar el resultado con `Math.sqrt(2)`.

6. Comprobar que el error absoluto no supere `1e-10`.

7. Verificar que cada registro de iteración contenga `n`, `x`, `fx`, `dfx` y `error`.

8. Verificar el contrato común.

**Resultado verificable:** Newton-Raphson debe converger a la raíz positiva de 2 dentro de la tolerancia establecida.

### NUM-REG-03 — Secante para aproximar la raíz de x² - 2

- **Tipo:** Válido.

- **Método:** `secante`.

- **Escenario:** Verificar la convergencia a partir de dos aproximaciones iniciales.

- **Datos exactos:**

```javascript

{

   f: (x) => x * x - 2,

   x0: 1,

   x1: 2,

   tolerancia: 1e-10,

   maxIter: 100

}

```

- **Resultado matemático esperado:** `1.4142135623730951`.

- **Tolerancia máxima:** `1e-10`.

**Pasos:**

1. Importar `secante`.

2. Ejecutar el método con los parámetros indicados.

3. Comprobar que `convergio` sea `true`.

4. Verificar que `resultado` sea finito.

5. Comparar el resultado con `Math.sqrt(2)`.

6. Comprobar el error absoluto.

7. Verificar que los registros de iteración contengan `xPrev`, `xActual`, `xNuevo`, `fxPrev`, `fxActual` y `error`.

8. Verificar el contrato común.

**Resultado verificable:** la secante debe aproximar la raíz positiva de 2 con un error absoluto máximo de `1e-10`.

### NUM-REG-04 — Eliminación gaussiana para un sistema de tres ecuaciones

- **Tipo:** Válido.

- **Método:** `gauss`.

- **Escenario:** Comprobar la exactitud de la solución de un sistema lineal conocido.

- **Datos exactos:**

```javascript

{

   A: [

     [10, -1, 2],

     [-1, 11, -1],

     [2, -1, 10]

   ],

   b: [6, 22, -10]

}

```

- **Solución esperada:** `[1, 2, -1]`.

- **Tolerancia máxima:** `1e-10` por componente.

**Pasos:**

1. Importar `gauss`.

2. Ejecutar el método con la matriz y el vector indicados.

3. Verificar que el resultado respete el contrato común y que la solución sea válida.

4. Verificar que `resultado` sea un arreglo de tres elementos.

5. Comparar cada componente con la solución esperada.

6. Comprobar que el error absoluto de cada componente no supere `1e-10`.

7. Verificar que existan registros de eliminación y sustitución.

8. Verificar el contrato común.

**Resultado verificable:** la solución debe aproximarse a `[1, 2, -1]` dentro de la tolerancia establecida.

### NUM-REG-05 — Jacobi para resolver un sistema diagonalmente dominante

- **Tipo:** Válido.

- **Método:** `jacobi`.

- **Escenario:** Verificar la convergencia de un método iterativo en un sistema diagonalmente dominante.

- **Datos exactos:**

```javascript

{

   A: [

     [10, -1, 2],

     [-1, 11, -1],

     [2, -1, 10]

   ],

   b: [6, 22, -10],

   x0: [0, 0, 0],

   tolerancia: 1e-10,

   maxIter: 1000

}

```

- **Solución esperada:** `[1, 2, -1]`.

- **Tolerancia máxima por componente:** `1e-9`.

**Pasos:**

1. Importar `jacobi`.

2. Ejecutar el método con los parámetros indicados.

3. Comprobar que `convergio` sea `true`.

4. Verificar que el resultado contenga tres componentes finitos.

5. Comparar cada componente con la solución esperada.

6. Comprobar que el error absoluto por componente no supere `1e-9`.

7. Verificar que las iteraciones registren `n`, `x` y `error`.

8. Verificar el contrato común.

**Resultado verificable:** Jacobi debe converger a la solución del sistema dentro del margen establecido.

### NUM-REG-06 — Simpson 1/3 para integrar x⁴

- **Tipo:** Válido.

- **Método:** `simpson13`.

- **Escenario:** Comprobar la precisión de la integración compuesta de una función polinómica.

- **Datos exactos:**

```javascript

{

   f: (x) => x ** 4,

   a: 0,

   b: 1,

   n: 100

}

```

- **Resultado matemático esperado:** `0.2`.

- **Tolerancia máxima:** `2e-9`.

**Pasos:**

1. Importar `simpson13`.

2. Ejecutar la integración con 100 subintervalos.

3. Comprobar que `convergio` sea `true`.

4. Comparar `resultado` con `0.2`.

5. Verificar que el error absoluto no supere `2e-9`.

6. Comprobar que existan 101 registros de evaluación.

7. Verificar que `meta.parametros.n` sea `100`.

8. Verificar el contrato común, considerando que `meta.tiempo_ms` vale `0`.

**Resultado verificable:** la integral debe aproximarse a `0.2` dentro de la tolerancia indicada.

### NUM-REG-07 — Romberg para integrar la función exponencial

- **Tipo:** Válido.

- **Método:** `romberg`.

- **Escenario:** Comprobar la convergencia de la integración de una función exponencial.

- **Datos exactos:**

```javascript

{

   f: (x) => Math.exp(x),

   a: 0,

   b: 1,

   nMax: 10,

   tolerancia: 1e-10

}

```

- **Resultado matemático esperado:** `Math.E - 1`.

- **Tolerancia máxima:** `1e-10`.

**Pasos:**

1. Importar `romberg`.

2. Ejecutar la integración con los parámetros indicados.

3. Comprobar que `convergio` sea `true`.

4. Comparar `resultado` con `Math.E - 1`.

5. Verificar que el error absoluto no supere `1e-10`.

6. Comprobar que `iteraciones` contenga la tabla de extrapolación.

7. Verificar que `meta.parametros` registre `a`, `b`, `nMax` y `tolerancia`.

8. Verificar el contrato común.

**Resultado verificable:** Romberg debe converger a `e - 1` dentro de la tolerancia indicada.

### NUM-REG-08 — Gauss-Legendre para integrar x⁸

- **Tipo:** Válido.

- **Método:** `gaussLegendre`.

- **Escenario:** Verificar la exactitud de la cuadratura de cinco puntos para un polinomio de grado ocho.

- **Datos exactos:**

```javascript

const resultado = gaussLegendre(
  (x) => x ** 8,
  0,
  1,
  5
);
```

- **Resultado matemático esperado:** `1 / 9`.

- **Tolerancia máxima:** `1e-12`.

**Pasos:**

1. Importar `gaussLegendre`.

2. Ejecutar `gaussLegendre(f, 0, 1, 5)` con cinco puntos de cuadratura.

3. Comprobar que `convergio` sea `true`.

4. Comparar `resultado` con `1 / 9`.

5. Verificar que el error absoluto no supere `1e-12`.

6. Comprobar que existan cinco registros de evaluación.

7. Verificar que cada registro contenga `nodo`, `peso`, `x`, `fx` y `aporte`.

8. Verificar el contrato común.

**Resultado verificable:** la integral debe aproximarse a `1/9` dentro de la tolerancia indicada.

### NUM-REG-09 — Runge-Kutta 4 para resolver y' = y

- **Tipo:** Válido.

- **Método:** `rungeKutta4`.

- **Escenario:** Comprobar la precisión de RK4 para una EDO con solución analítica conocida.

- **Datos exactos:**

```javascript

{

   f: (x, y) => y,

   x0: 0,

   y0: 1,

   h: 0.25,

   xFinal: 1

}

```

- **Solución analítica:** `y(x) = e^x`.

- **Resultado esperado en x = 1:** `Math.E`.

- **Tolerancia máxima:** `3e-6`.

**Pasos:**

1. Importar `rungeKutta4`.

2. Ejecutar el método con los parámetros indicados.

3. Comprobar que `convergio` sea `true`.

4. Verificar que `resultado` sea un arreglo de puntos.

5. Localizar el punto correspondiente a `x = 1`.

6. Comparar su valor de `y` con `Math.E`.

7. Comprobar que el error absoluto no supere `3e-6`.

8. Verificar que los registros de iteración contengan los valores de las pendientes `k1`, `k2`, `k3` y `k4`.

9. Verificar el contrato común.

**Resultado verificable:** el valor calculado para `x = 1` debe aproximarse a `e` dentro de la tolerancia indicada.

**Observación:** no asumir que el último elemento del arreglo es necesariamente el punto final solicitado. Comprobar el punto correspondiente a `x = 1` y registrar cualquier avance adicional como observación de ejecución.

### NUM-REG-10 — Euler mejorado para resolver y' = y

- **Tipo:** Válido.

- **Método:** `eulerMejorado`.

- **Escenario:** Comprobar la precisión del método de Heun frente a una solución analítica.

- **Datos exactos:**

```javascript

{

   f: (x, y) => y,

   x0: 0,

   y0: 1,

   h: 0.001,

   xFinal: 1

}

```

- **Solución analítica:** `y(x) = e^x`.

- **Resultado esperado en x = 1:** `Math.E`.

- **Tolerancia máxima:** `6e-7`.

**Pasos:**

1. Importar `eulerMejorado`.

2. Ejecutar el método con los parámetros indicados.

3. Comprobar que `convergio` sea `true`.

4. Verificar que `resultado` sea un arreglo de puntos.

5. Localizar el punto correspondiente a `x = 1`.

6. Comparar su valor de `y` con `Math.E`.

7. Comprobar que el error absoluto no supere `6e-7`.

8. Verificar que los registros contengan `n`, `x`, `y`, `k1`, `k2`, `predictor`, `corrector` y `errorEstimado`.

9. Verificar que `erroresEstimados` sea un arreglo y que `errorEstimadoMaximo` sea finito.

10. Verificar el contrato común.

**Resultado verificable:** Euler mejorado debe aproximarse a `e` dentro de la tolerancia indicada.

## 6. Verificación transversal de la API pública

Después de ejecutar los casos, comprobar que los métodos utilizados estén disponibles mediante `src/index.js`.

Verificar las exportaciones correspondientes:

- `biseccion`

- `newtonRaphson`

- `secante`

- `gauss`

- `jacobi`

- `simpson13`

- `romberg`

- `gaussLegendre`

- `rungeKutta4`

- `eulerMejorado`

Comprobar que los métodos puedan importarse sin errores y que sus resultados coincidan con los obtenidos al utilizar directamente sus módulos fuente.

Registrar cualquier diferencia entre la exportación pública y el módulo fuente.

No considerar equivalentes los métodos que tengan firmas diferentes: por ejemplo, `gaussLegendre(f, a, b, puntos)` recibe argumentos posicionales, mientras que otros métodos reciben un objeto de opciones.

## 7. Criterios generales de aceptación

La ejecución se considerará satisfactoria cuando:

1. Los diez casos puedan ejecutarse.

2. Los resultados numéricos respeten las tolerancias establecidas.

3. Los métodos que tienen criterio de convergencia informen correctamente su estado.

4. Los resultados sean finitos y tengan la estructura esperada.

5. Las iteraciones conserven la información necesaria para auditar los cálculos.

6. Las exportaciones públicas estén disponibles.

7. No existan diferencias injustificadas entre los módulos fuente y la API pública.

Una tolerancia incumplida debe registrarse como fallo, incluso si el método informa `convergio: true`.

Los resultados bloqueados por problemas del entorno deben identificarse como bloqueados, sin registrarlos como aprobados.

## 8. Registro de ejecución

Registrar el entorno utilizado:

| Dato | Resultado |

|---|---|

| Sistema operativo | |

| Versión de Node.js | |

| Versión de npm | |

| Commit SHA | |

| Fecha de ejecución | |

| Responsable | |

### Tabla de resultados

| ID | Resultado real | Estado (Pasa/Falla/Bloqueado) | Evidencia | Bug (#) |

|---|---|---|---|---|

| NUM-REG-01 | | | | |

| NUM-REG-02 | | | | |

| NUM-REG-03 | | | | |

| NUM-REG-04 | | | | |

| NUM-REG-05 | | | | |

| NUM-REG-06 | | | | |

| NUM-REG-07 | | | | |

| NUM-REG-08 | | | | |

| NUM-REG-09 | | | | |

| NUM-REG-10 | | | | |

## 9. Evidencias

Las evidencias deben permitir comprobar los resultados obtenidos.

Se aceptan:

- Salidas reales de ejecución en consola.

- Capturas de pantalla con los resultados.

- Registro de errores reproducibles.

- Comparaciones entre resultado calculado y solución analítica.

- Registro de diferencias entre módulos fuente y API pública.

No se deben utilizar resultados inventados ni capturas que no correspondan a la ejecución realizada.

## 10. Gestión de defectos

Cuando un caso falle:

1. Repetir la ejecución con los mismos datos.

2. Confirmar que el fallo sea reproducible.

3. Registrar el resultado real y el esperado.

4. Adjuntar evidencia.

5. Crear un issue de tipo bug por cada defecto confirmado.

6. Enlazar el número del bug en la tabla de resultados.

7. Registrar el comportamiento observado sin modificar el resultado original de la ejecución.

## 11. Archivos de ejecución previstos

El responsable de la ejecución deberá trabajar en:

- `tests/reportes/ejecucion-regresion-precision-numerica.md`

- `tests/manuales/evidencias/regresion-precision-numerica/`

La planificación y la ejecución deben ser realizadas por personas distintas.

El issue de ejecución deberá asignarse únicamente cuando este plan esté fusionado en `dev` y el documento se encuentre disponible en dicha rama.
