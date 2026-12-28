
# Plan de pruebas manuales: utilidades, parser de expresiones y estadística

## 1. Objetivo y alcance

### 1.1 Objetivo

Verificar manualmente el comportamiento de los módulos de utilidades de ChuspaNumeric, comprobando sus resultados numéricos, validaciones de parámetros, manejo de errores y reproducibilidad.

Las pruebas se ejecutarán sobre la implementación del repositorio, sin modificar el código fuente ni incorporar archivos auxiliares al proyecto.

### 1.2 Módulos incluidos

| Módulo | Ruta | Funcionalidades principales |
|---|---|---|
| Parser de expresiones | `src/utils/parser_expresiones.js` | Compilación y evaluación de expresiones matemáticas en función de x. |
| Números complejos | `src/utils/numeros_complejos.js` | Suma, producto, división, módulo y conjugado. |
| Estadística | `src/utils/estadistica.js` | Media, varianza, desviación estándar y mediana. |
| Error relativo | `src/utils/error_relativo.js` | Error absoluto, relativo, porcentual y relativo aproximado. |
| Redondeo | `src/utils/redondeo.js` | Redondeo, truncamiento, cifras significativas y comparación con tolerancia. |
| Unidades | `src/utils/unidades.js` | Conversión de longitud, temperatura, presión y energía. |
| PRNG | `src/utils/prng.js` | Generación de números pseudoaleatorios con semilla. |

### 1.3 Rutas y superficies de ejecución

- API principal: `src/index.js`.
- Utilidades internas: `src/utils/`.
- CLI: `src/cli/trazo-cli.js`.
- Playground: `playground/index.html`.
- Configuración de compilación: `rollup.config.mjs`.
- Distribuciones generadas: `dist/chuspanumeric.cjs`, `dist/chuspanumeric.esm.js` y `dist/chuspanumeric.umd.js`.

Los módulos exportados por la API principal se comprobarán mediante `src/index.js`. Los módulos que no estén exportados desde ese punto de entrada se importarán directamente desde sus respectivas rutas en `src/utils/`.

**Limitaciones identificadas:**

- El CLI está orientado a métodos numéricos como bisección y Newton-Raphson; no constituye una interfaz directa para ejecutar las siete utilidades.
- El Playground contiene su propio compilador de expresiones y sus métodos disponibles no representan una interfaz de prueba para estos siete módulos.
- El bundle UMD se comprobará como artefacto de distribución, pero su existencia no demuestra que exponga todas las utilidades.
- No se incluye una prueba de correlación porque no se identificó una función de correlación en la implementación inspeccionada.
- No se evaluarán funcionalidades que no estén implementadas en los módulos incluidos.

## 2. Entorno y precondiciones

### 2.1 Requisitos

- Node.js 18 o superior.
- npm instalado.
- Dependencias del proyecto instaladas.
- Repositorio ubicado en su directorio raíz.
- Navegador moderno para la comprobación del Playground.

### 2.2 Preparación del entorno

Desde la raíz del repositorio, ejecutar:

```powershell
node --version
npm.cmd --version
npm.cmd install
```

Comprobar que Node.js cumple el requisito mínimo de versión.

### 2.3 Comprobación de la CLI

Ejecutar:

```powershell
node src/cli/trazo-cli.js
```

Verificar que se muestra la ayuda o información de uso de la herramienta y que el proceso no termina por un error inesperado de importación.

También se puede ejecutar:

```powershell
node src/cli/trazo-cli.js --help
```

### 2.4 Comprobación de compilación y distribución

Ejecutar:

```powershell
npm.cmd run build
```

Verificar que la compilación termina correctamente y que se generan los siguientes archivos:

- `dist/chuspanumeric.cjs`
- `dist/chuspanumeric.esm.js`
- `dist/chuspanumeric.umd.js`

### 2.5 Comprobación del Playground

Abrir `playground/index.html` en un navegador moderno.

Comprobar que:

- La página carga sin errores visibles.
- Se carga el bundle UMD indicado en el HTML.
- El estado de carga del bundle no muestra un error.

Esta comprobación es de integración y distribución. No se considerará una prueba funcional directa de las siete utilidades.

### 2.6 Ejecución de pruebas individuales

Para las pruebas que importan módulos directamente:

1. Abrir una terminal en la raíz del proyecto.
2. Ejecutar `node` para entrar en el REPL.
3. Introducir el código indicado en cada caso.
4. Registrar el resultado observado.
5. Salir del REPL con `.exit`.

Se recomienda iniciar una sesión nueva de Node.js por cada caso para evitar conflictos entre declaraciones de variables.

Las comprobaciones numéricas con aproximaciones deben respetar la tolerancia indicada en cada caso.

## 3. Casos de prueba manuales

### NUM-UTL-01 — Evaluación de expresión matemática

- **Tipo:** Válido.
- **Escenario:** Evaluar una expresión que combina una función trigonométrica y una operación polinómica.
- **Datos de entrada:**
  - Expresión: `sin(x) + 2*x^2`
  - Variable: `x = 1`
  - Resultado esperado: aproximadamente `2.8414709848`.
- **Pasos:**
  1. Iniciar Node.js.
  2. Importar `parsearExpresion` desde `./src/utils/parser_expresiones.js`.
  3. Crear el evaluador con la expresión indicada.
  4. Ejecutar el evaluador con `x = 1`.
  5. Comparar el resultado con el valor esperado.
- **Resultado esperado:** La expresión se compila correctamente y devuelve un número finito aproximadamente igual a `2.8414709848`, con una tolerancia de `1e-10`.

### NUM-UTL-02 — Expresión con paréntesis desbalanceados

- **Tipo:** Inválido.
- **Escenario:** Intentar compilar una expresión con un paréntesis de apertura sin cerrar.
- **Datos de entrada:**
  - Expresión: `sin(x + 2*x^2`
- **Pasos:**
  1. Iniciar Node.js.
  2. Importar `parsearExpresion`.
  3. Intentar compilar la expresión indicada.
  4. Comprobar si se produce una excepción.
- **Resultado esperado:** El parser rechaza la expresión y lanza un error de sintaxis. No debe devolver un evaluador funcional.

### NUM-UTL-03 — Validación de variable no finita

- **Tipo:** Inválido.
- **Escenario:** Evaluar una expresión utilizando un valor infinito para x.
- **Datos de entrada:**
  - Expresión: `x^2`
  - Variable: `Infinity`
- **Pasos:**
  1. Iniciar Node.js.
  2. Importar `parsearExpresion`.
  3. Crear el evaluador de `x^2`.
  4. Ejecutarlo con `Infinity`.
  5. Comprobar que se produce una excepción.
- **Resultado esperado:** El evaluador rechaza el valor de entrada porque x debe ser un número finito.

### NUM-UTL-04 — Operaciones con números complejos

- **Tipo:** Válido.
- **Escenario:** Comprobar operaciones aritméticas básicas con números complejos.
- **Datos de entrada:**
  - `z1 = { re: 3, im: 2 }`
  - `z2 = { re: 1, im: -5 }`
  - Operación adicional: `i * i`, con `i = { re: 0, im: 1 }`.
- **Pasos:**
  1. Iniciar Node.js.
  2. Importar `sumaComplejos` y `productoComplejos` desde `./src/utils/numeros_complejos.js`.
  3. Calcular la suma de z1 y z2.
  4. Calcular el producto de i por i.
  5. Comparar ambos resultados.
- **Resultado esperado:**
  - La suma devuelve `{ re: 4, im: -3 }`.
  - El producto de i por i devuelve `{ re: -1, im: 0 }`.

### NUM-UTL-05 — Módulo y conjugado de un complejo

- **Tipo:** Válido.
- **Escenario:** Verificar el cálculo del módulo y el conjugado de un número complejo.
- **Datos de entrada:**
  - `z = { re: 3, im: 4 }`
- **Pasos:**
  1. Iniciar Node.js.
  2. Importar `moduloComplejo` y `conjugadoComplejo` desde `./src/utils/numeros_complejos.js`
  3. Calcular el módulo de z.
  4. Calcular su conjugado.
  5. Comparar los resultados.
- **Resultado esperado:**
  - El módulo es `5`.
  - El conjugado es `{ re: 3, im: -4 }`.

### NUM-UTL-06 — División por complejo cero

- **Tipo:** Inválido.
- **Escenario:** Intentar dividir un número complejo entre cero.
- **Datos de entrada:**
  - Dividendo: `{ re: 1, im: 2 }`
  - Divisor: `{ re: 0, im: 0 }`
- **Pasos:**
  1. Iniciar Node.js.
  2. Importar `divisionComplejos`desde `./src/utils/numeros_complejos.js`
  3. Intentar ejecutar la división.
  4. Comprobar que se produce una excepción.
- **Resultado esperado:** La operación es rechazada mediante una excepción por división entre cero. No se devuelve un resultado complejo válido.

### NUM-UTL-07 — Cálculo de media y desviación estándar

- **Tipo:** Válido.
- **Escenario:** Calcular medidas estadísticas sobre un conjunto de datos.
- **Datos de entrada:**
  - Datos: `[1, 2, 3, 4, 5]`
  - Media esperada: `3`
  - Desviación estándar muestral esperada: aproximadamente `1.58113883`.
  - Desviación estándar poblacional esperada: aproximadamente `1.41421356`.
- **Pasos:**
  1. Iniciar Node.js.
  2. Importar `media` y `desviacionEstandar` desde `./src/utils/estadistica.js`.
  3. Calcular la media.
  4. Calcular la desviación estándar sin segundo argumento.
  5. Calcular la desviación estándar con `true`.
  6. Comparar los resultados.
- **Resultado esperado:**
  - La media devuelve `3`.
  - La desviación estándar muestral es aproximadamente `1.58113883`.
  - La desviación estándar poblacional es aproximadamente `1.41421356`.

### NUM-UTL-08 — Varianza y mediana

- **Tipo:** Válido.
- **Escenario:** Verificar la varianza y la mediana de un conjunto de datos.
- **Datos de entrada:**
  - Datos: `[1, 2, 3, 4, 5]`
  - Varianza muestral esperada: `2.5`.
  - Varianza poblacional esperada: `2`.
  - Mediana esperada: `3`.
- **Pasos:**
  1. Iniciar Node.js.
  2. Importar `varianza` y `mediana`desde `./src/utils/estadistica.js`
  3. Calcular la varianza muestral.
  4. Calcular la varianza poblacional pasando `true`.
  5. Calcular la mediana.
  6. Comparar los resultados.
- **Resultado esperado:** Las funciones devuelven `2.5`, `2` y `3`, respectivamente.

### NUM-UTL-09 — Datos estadísticos inválidos

- **Tipo:** Inválido.
- **Escenario:** Comprobar la validación de conjuntos de datos vacíos y con valores no finitos.
- **Datos de entrada:**
  - Primer conjunto: `[]`
  - Segundo conjunto: `[1, 2, Infinity]`
- **Pasos:**
  1. Iniciar Node.js.
  2. Importar `media`desde `./src/utils/estadistica.js`
  3. Ejecutar la función con el primer conjunto.
  4. Ejecutarla nuevamente con el segundo conjunto.
  5. Comprobar que ambas operaciones generan excepciones.
- **Resultado esperado:** La función rechaza ambos conjuntos por incumplir las condiciones de validación de datos.

### NUM-UTL-10 — Error relativo con valor real cero

- **Tipo:** Borde.
- **Escenario:** Comprobar el comportamiento del cálculo de error relativo cuando el valor real es cero.
- **Datos de entrada:**
  - Valor real: `0`
  - Valor aproximado: `8`
  - Operación: `errorRelativo(0, 8)`.
- **Pasos:**
  1. Iniciar Node.js.
  2. Importar `errorRelativo` desde `./src/utils/error_relativo.js`.
  3. Ejecutar la función con los valores indicados.
  4. Comprobar si se produce una excepción.
- **Resultado esperado:** Se genera una excepción de dominio porque no es posible calcular el error relativo dividiendo entre un valor real igual a cero.

### NUM-UTL-11 — Error absoluto y porcentual

- **Tipo:** Válido.
- **Escenario:** Verificar los cálculos de error absoluto, relativo y porcentual.
- **Datos de entrada:**
  - Valor real: `10`
  - Valor aproximado: `8`
  - Error absoluto esperado: `2`.
  - Error relativo esperado: `0.2`.
  - Error porcentual esperado: `20`.
- **Pasos:**
  1. Iniciar Node.js.
  2. Importar `errorAbsoluto`, `errorRelativo` y `errorPorcentual`desde `./src/utils/error_relativo.js`
  3. Ejecutar cada función con los valores indicados.
  4. Comparar los resultados.
- **Resultado esperado:** Las funciones devuelven `2`, `0.2` y `20`, respectivamente.

### NUM-UTL-12 — Redondeo y truncamiento decimal

- **Tipo:** Válido.
- **Escenario:** Comprobar el redondeo y truncamiento de un número decimal.
- **Datos de entrada:**
  - Número: `3.14159`
  - Cantidad de decimales: `3`
  - Redondeo esperado: `3.142`.
  - Truncamiento esperado: `3.141`.
- **Pasos:**
  1. Iniciar Node.js.
  2. Importar `redondearDecimales` y `truncarDecimales` desde `./src/utils/redondeo.js`.
  3. Ejecutar ambas funciones con los valores indicados.
  4. Comparar los resultados.
- **Resultado esperado:** El redondeo devuelve `3.142` y el truncamiento devuelve `3.141`.

### NUM-UTL-13 — Cifras significativas

- **Tipo:** Válido.
- **Escenario:** Redondear un valor pequeño utilizando tres cifras significativas.
- **Datos de entrada:**
  - Número: `0.001234`
  - Cifras significativas: `3`
  - Resultado esperado: `0.00123`.
- **Pasos:**
  1. Iniciar Node.js.
  2. Importar `cifrasSignificativas` desde `./src/utils/redondeo.js`.
  3. Ejecutar la función con los valores indicados.
  4. Comparar el resultado.
- **Resultado esperado:** La función devuelve `0.00123`.

### NUM-UTL-14 — Conversión de unidades

- **Tipo:** Válido.
- **Escenario:** Verificar conversiones de longitud, temperatura, presión y energía.
- **Datos de entrada:**
  - Longitud: `1 km` a `m`.
  - Temperatura: `100 C` a `F`.
  - Presión: `1 atm` a `Pa`.
  - Energía: `1 kWh` a `J`.
- **Pasos:**
  1. Iniciar Node.js.
  2. Importar `convertirLongitud`, `convertirTemperatura`, `convertirPresion` y `convertirEnergia` desde `./src/utils/unidades.js`.
  3. Ejecutar cada conversión con los valores indicados.
  4. Comparar los resultados.
- **Resultado esperado:**
  - Longitud: `1000 m`.
  - Temperatura: `212 F`.
  - Presión: `101325 Pa`.
  - Energía: `3600000 J`.

### NUM-UTL-15 — Conversión con unidad no admitida

- **Tipo:** Inválido.
- **Escenario:** Intentar realizar una conversión utilizando una unidad que no está definida.
- **Datos de entrada:**
  - Valor: `1`
  - Unidad de origen: `km`
  - Unidad de destino: `unidad_inexistente`
  - Función: `convertirLongitud`.
- **Pasos:**
  1. Iniciar Node.js.
  2. Importar `convertirLongitud` `./src/utils/unidades.js`.
  3. Ejecutar la conversión con los valores indicados.
  4. Comprobar que se genera una excepción.
- **Resultado esperado:** La función rechaza la unidad de destino no admitida y no devuelve una conversión numérica válida.

### NUM-UTL-16 — Conversión por debajo del cero absoluto

- **Tipo:** Borde.
- **Escenario:** Comprobar que no se permita convertir una temperatura inferior al cero absoluto.
- **Datos de entrada:**
  - Temperatura: `-274`
  - Unidad de origen: `C`
  - Unidad de destino: `K`.
- **Pasos:**
  1. Iniciar Node.js.
  2. Importar `convertirTemperatura` desde `./src/utils/unidades.js`.
  3. Ejecutar la conversión de `-274 C` a `K`.
  4. Comprobar si se produce una excepción.
- **Resultado esperado:** La conversión es rechazada porque la temperatura está por debajo del cero absoluto.

### NUM-UTL-17 — Reproducibilidad del generador pseudoaleatorio

- **Tipo:** Válido.
- **Escenario:** Comprobar que dos generadores con la misma semilla produzcan la misma secuencia.
- **Datos de entrada:**
  - Semilla: `42`
  - Cantidad de valores: `3`.
- **Pasos:**
  1. Iniciar Node.js.
  2. Importar `crearGeneradorAleatorio` desde `./src/utils/prng.js`.
  3. Crear dos generadores independientes con semilla `42`.
  4. Obtener tres valores consecutivos de cada generador.
  5. Comparar ambas secuencias.
  6. Verificar que cada valor esté dentro del intervalo `[0, 1)`.
- **Resultado esperado:** Las dos secuencias son idénticas. Todos los valores generados son mayores o iguales a `0` y menores que `1`.

### NUM-UTL-18 — Semilla inválida en el generador

- **Tipo:** Inválido.
- **Escenario:** Intentar inicializar el generador pseudoaleatorio con una semilla no válida.
- **Datos de entrada:**
  - Semilla: `NaN`.
- **Pasos:**
  1. Iniciar Node.js.
  2. Importar `crearGeneradorAleatorio`.
  3. Intentar crear un generador utilizando `NaN`.
  4. Comprobar que se produce una excepción.
- **Resultado esperado:** El generador rechaza la semilla porque debe ser un número finito o `null`.

## 4. Registro de ejecución

Registrar el resultado de cada caso después de ejecutarlo. No marcar como aprobado un caso que no haya sido ejecutado o cuya evidencia no permita verificar el resultado.

| ID | Resultado real | Estado (Pasa/Falla/Bloqueado) | Evidencia | Bug (#) |
|---|---|---|---|---|
| NUM-UTL-01 | | | | |
| NUM-UTL-02 | | | | |
| NUM-UTL-03 | | | | |
| NUM-UTL-04 | | | | |
| NUM-UTL-05 | | | | |
| NUM-UTL-06 | | | | |
| NUM-UTL-07 | | | | |
| NUM-UTL-08 | | | | |
| NUM-UTL-09 | | | | |
| NUM-UTL-10 | | | | |
| NUM-UTL-11 | | | | |
| NUM-UTL-12 | | | | |
| NUM-UTL-13 | | | | |
| NUM-UTL-14 | | | | |
| NUM-UTL-15 | | | | |
| NUM-UTL-16 | | | | |
| NUM-UTL-17 | | | | |
| NUM-UTL-18 | | | | |

## 5. Criterios generales de aceptación

- Todos los casos deben ejecutarse sobre una versión identificable del repositorio.
- Los resultados numéricos deben coincidir con los valores esperados, considerando las tolerancias indicadas.
- Las entradas inválidas deben producir el comportamiento de error esperado.
- La secuencia del PRNG debe ser reproducible para una misma semilla.
- Las pruebas deben ejecutarse sin modificar los módulos fuente.
- Cada caso debe contar con un resultado real y evidencia verificable.
- Los fallos confirmados deben documentarse mediante un issue independiente de tipo bug.
- Los casos que no puedan ejecutarse por problemas del entorno deben marcarse como `Bloqueado`, explicando el motivo.