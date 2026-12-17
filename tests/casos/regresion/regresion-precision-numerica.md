# Suite de regresión manual de precisión numérica y convergencia

## 1. Objetivo

Definir una suite de pruebas manuales para comprobar la precisión numérica, la convergencia, el tratamiento de errores y la uniformidad de resultados de ChuspaNumeric.

La suite permitirá detectar regresiones en los métodos numéricos y comprobar que los resultados obtenidos mediante los módulos fuente y la API pública sean consistentes.

## 2. Alcance

Se consideran los siguientes métodos y componentes:

- Métodos no lineales: bisección, Newton-Raphson y secante.
- Métodos lineales: Gauss con pivoteo parcial, Jacobi y Gauss-Seidel.
- Integración numérica: Simpson 1/3 y Simpson compuesto.
- Ecuaciones diferenciales ordinarias: Runge-Kutta de orden 4.
- Contrato uniforme de resultados.
- Interfaz CLI, API pública y playground con bundle UMD.

Estas pruebas son manuales. No agregan ni modifican pruebas automatizadas ni implementaciones de los algoritmos.

## 3. Entorno y precondiciones

Antes de ejecutar las pruebas, verificar:

- Sistema operativo: Windows, Linux o macOS.
- Node.js 18 o superior.
- Dependencias instaladas desde la raíz del proyecto mediante `npm install`.
- Compilación del proyecto mediante `npm run build`.
- CLI disponible en `src/cli/trazo-cli.js`.
- Playground disponible en `playground/index.html`.
- Bundle UMD generado en `dist/chuspanumeric.umd.js`.

Comandos de preparación:

```bash
node --version
npm install
npm run build
node src/cli/trazo-cli.js --help
```

La compilación debe generar los bundles CommonJS, ESM y UMD dentro de `dist/`.

## 4. Criterios generales

1. Registrar los valores reales obtenidos durante la ejecución.
2. Comparar los resultados numéricos con los valores esperados utilizando la tolerancia indicada.
3. Verificar que los métodos que convergen informen `convergio: true`.
4. Verificar que los métodos que agotan sus iteraciones informen `convergio: false`.
5. Comprobar que los parámetros inválidos produzcan el error correspondiente.
6. No registrar como aprobada una prueba sin evidencia.
7. No modificar los resultados esperados para hacer coincidir una ejecución fallida.

## 5. Casos de prueba

### NUM-REG-01 — Bisección: raíz de x² - 2

- Tipo: Válido.
- Escenario: encontrar la raíz positiva de la función x² - 2.
- Datos:
  - f(x) = x² - 2.
  - a = 1.
  - b = 2.
  - tolerancia = 1e-10.
  - máximo de iteraciones = 100.
- Pasos:
  1. Ejecutar el método de bisección con los datos indicados.
  2. Registrar la raíz obtenida.
  3. Verificar el valor absoluto de la diferencia respecto a √2.
  4. Revisar el indicador de convergencia.
- Resultado esperado:
  - La raíz aproximada debe estar dentro de 1e-10 respecto a √2.
  - `convergio` debe ser `true`.

### NUM-REG-02 — Newton-Raphson: raíz de x² - 2

- Tipo: Válido.
- Escenario: encontrar la raíz positiva mediante Newton-Raphson.
- Datos:
  - f(x) = x² - 2.
  - df(x) = 2x.
  - x0 = 1.
  - tolerancia = 1e-10.
  - máximo de iteraciones = 100.
- Pasos:
  1. Ejecutar Newton-Raphson con los datos indicados.
  2. Registrar la aproximación obtenida.
  3. Comparar el resultado con √2.
  4. Verificar el indicador de convergencia.
- Resultado esperado:
  - La aproximación debe estar dentro de 1e-10 respecto a √2.
  - `convergio` debe ser `true`.

### NUM-REG-03 — Secante: raíz de x² - 2

- Tipo: Válido.
- Escenario: encontrar la raíz positiva utilizando dos aproximaciones iniciales.
- Datos:
  - f(x) = x² - 2.
  - x0 = 1.
  - x1 = 2.
  - tolerancia = 1e-10.
  - máximo de iteraciones = 100.
- Pasos:
  1. Ejecutar el método de la secante.
  2. Registrar la aproximación obtenida.
  3. Comparar el resultado con √2.
  4. Revisar el indicador de convergencia.
- Resultado esperado:
  - La aproximación debe estar dentro de 1e-10 respecto a √2.
  - `convergio` debe ser `true`.

### NUM-REG-04 — Gauss con pivoteo parcial

- Tipo: Válido.
- Escenario: resolver un sistema que requiere intercambio de filas.
- Datos:
  - A = [[0, 2], [1, 1]].
  - b = [4, 3].
- Pasos:
  1. Ejecutar Gauss con pivoteo parcial.
  2. Registrar el vector solución.
  3. Sustituir la solución en el sistema original.
  4. Calcular el residuo de cada ecuación.
- Resultado esperado:
  - Solución aproximada: [1, 2].
  - Residuo absoluto de cada ecuación menor o igual a 1e-10.
  - `convergio` debe ser `true`.

### NUM-REG-05 — Jacobi: sistema de dos ecuaciones

- Tipo: Válido.
- Escenario: resolver un sistema diagonalmente dominante.
- Datos:
  - A = [[4, 1], [2, 3]].
  - b = [9, 13].
  - x0 = [0, 0].
  - tolerancia = 1e-10.
  - máximo de iteraciones = 100.
- Pasos:
  1. Ejecutar Jacobi con los datos indicados.
  2. Registrar el vector solución.
  3. Comparar los valores con la solución exacta.
  4. Verificar la convergencia.
- Resultado esperado:
  - Solución aproximada: [1.4, 3.4].
  - Error absoluto de cada componente menor que 1e-10.
  - `convergio` debe ser `true`.

### NUM-REG-06 — Gauss-Seidel: sistema de dos ecuaciones

- Tipo: Válido.
- Escenario: resolver el mismo sistema mediante Gauss-Seidel.
- Datos:
  - A = [[4, 1], [2, 3]].
  - b = [9, 13].
  - x0 = [0, 0].
  - tolerancia = 1e-10.
  - máximo de iteraciones = 100.
- Pasos:
  1. Ejecutar Gauss-Seidel con los datos indicados.
  2. Registrar el vector solución.
  3. Comparar los valores con la solución exacta.
  4. Verificar la convergencia.
- Resultado esperado:
  - Solución aproximada: [1.4, 3.4].
  - Error absoluto de cada componente menor que 1e-10.
  - `convergio` debe ser `true`.

### NUM-REG-07 — Simpson 1/3: integral de x²

- Tipo: Válido.
- Escenario: integrar una función polinómica.
- Datos:
  - f(x) = x².
  - a = 0.
  - b = 2.
  - n = 10.
- Pasos:
  1. Ejecutar Simpson 1/3 con los datos indicados.
  2. Registrar el resultado.
  3. Compararlo con el valor analítico de la integral.
- Resultado esperado:
  - Integral exacta: 8/3.
  - Error absoluto menor o igual a 1e-10.
  - `convergio` debe ser `true`.

### NUM-REG-08 — Simpson compuesto: integral de x⁴

- Tipo: Válido.
- Escenario: comprobar el resultado de Simpson compuesto con una función de cuarto grado.
- Datos:
  - f(x) = x⁴.
  - a = 0.
  - b = 1.
  - n = 4.
- Pasos:
  1. Ejecutar Simpson compuesto con los datos indicados.
  2. Registrar el resultado.
  3. Compararlo con el valor esperado de la aproximación.
  4. Calcular el error respecto a la integral exacta.
- Resultado esperado:
  - Aproximación: 0.2005208333333333.
  - Integral exacta: 0.2.
  - Error absoluto aproximado: 0.0005208333333333.

### NUM-REG-09 — Runge-Kutta 4: ecuación y' = y

- Tipo: Válido.
- Escenario: aproximar la solución de una ecuación diferencial ordinaria.
- Datos:
  - f(x, y) = y.
  - x0 = 0.
  - y0 = 1.
  - h = 0.05.
  - xFinal = 1.
  - modo de paso fijo.
- Pasos:
  1. Ejecutar Runge-Kutta de orden 4.
  2. Registrar la aproximación final.
  3. Compararla con la solución exacta y(1) = e.
  4. Verificar los valores generados en la trayectoria.
- Resultado esperado:
  - La aproximación final debe ser cercana a 2.718281828.
  - El error absoluto respecto a e debe ser menor que 1e-6.
  - La trayectoria debe contener valores numéricos finitos.

### NUM-REG-10 — Contrato uniforme de resultados

- Tipo: Válido.
- Escenario: comprobar que los métodos devuelvan la estructura uniforme.
- Datos:
  - Ejecutar al menos un método de cada familia disponible en esta suite.
- Pasos:
  1. Ejecutar los métodos seleccionados.
  2. Inspeccionar los objetos devueltos.
  3. Verificar la presencia de las propiedades del contrato.
  4. Revisar los metadatos y los avisos cuando correspondan.
- Resultado esperado:
  - Los resultados contienen `resultado`, `iteraciones`, `convergio`, `mensaje` y `meta`.
  - `meta` contiene `metodo`, `parametros` y `tiempo_ms`.
  - Los valores numéricos y los indicadores mantienen tipos coherentes.
  - `warnings` aparece cuando existen avisos que registrar.

## 6. Casos de borde e inválidos

### NUM-REG-11 — Bisección sin cambio de signo

- Tipo: Inválido.
- Escenario: intentar buscar una raíz en un intervalo sin cambio de signo.
- Datos:
  - f(x) = x² + 1.
  - a = 0.
  - b = 2.
- Pasos:
  1. Ejecutar bisección con los datos indicados.
  2. Registrar el comportamiento.
- Resultado esperado:
  - El método debe rechazar el intervalo porque no existe cambio de signo.
  - Debe producir el error correspondiente de divergencia.

### NUM-REG-12 — Newton-Raphson con derivada nula

- Tipo: Inválido.
- Escenario: comprobar el tratamiento de una derivada igual a cero.
- Datos:
  - f(x) = x² + 1.
  - df(x) = 2x.
  - x0 = 0.
- Pasos:
  1. Ejecutar Newton-Raphson con los datos indicados.
  2. Registrar el error producido.
- Resultado esperado:
  - El método debe detectar la derivada nula.
  - Debe producir un error de dominio.

### NUM-REG-13 — Secante con denominador nulo

- Tipo: Inválido.
- Escenario: comprobar el tratamiento de dos valores iniciales que producen el mismo valor de función.
- Datos:
  - f(x) = x².
  - x0 = -1.
  - x1 = 1.
- Pasos:
  1. Ejecutar el método de la secante.
  2. Registrar el error producido.
- Resultado esperado:
  - El denominador de la fórmula de la secante es cero.
  - El método debe producir un error de dominio.

### NUM-REG-14 — Simpson 1/3 con número impar de subintervalos

- Tipo: Inválido.
- Escenario: comprobar la validación del número de subintervalos.
- Datos:
  - f(x) = x².
  - a = 0.
  - b = 2.
  - n = 3.
- Pasos:
  1. Ejecutar Simpson 1/3 con n = 3.
  2. Registrar el comportamiento.
- Resultado esperado:
  - El método debe rechazar el número impar de subintervalos.
  - Debe producir un error de parámetros.

### NUM-REG-15 — Jacobi con diagonal nula

- Tipo: Inválido.
- Escenario: comprobar la validación de la diagonal de la matriz.
- Datos:
  - A = [[0, 1], [2, 3]].
  - b = [1, 5].
  - x0 = [0, 0].
- Pasos:
  1. Ejecutar Jacobi con los datos indicados.
  2. Registrar el error producido.
- Resultado esperado:
  - El método debe detectar el elemento diagonal nulo.
  - Debe producir un error de dominio.

### NUM-REG-16 — Bisección con límite de iteraciones insuficiente

- Tipo: Borde.
- Escenario: comprobar el comportamiento cuando no se alcanza la tolerancia dentro del máximo de iteraciones.
- Datos:
  - f(x) = x² - 2.
  - a = 1.
  - b = 2.
  - tolerancia = 1e-15.
  - máximo de iteraciones = 1.
- Pasos:
  1. Ejecutar bisección con los datos indicados.
  2. Registrar el resultado y el número de iteraciones.
  3. Revisar el indicador de convergencia.
- Resultado esperado:
  - El método no debe informar convergencia si no alcanza la tolerancia.
  - `convergio` debe ser `false`.
  - El resultado debe conservar la estructura uniforme.

## 7. Consistencia entre fuente y API pública

### NUM-REG-17 — Consistencia de resultados entre módulo fuente y API pública

- Tipo: Válido.
- Escenario: comprobar que la API pública exponga los métodos y produzca resultados coherentes con los módulos fuente.
- Datos:
  - Utilizar el caso NUM-REG-01 para bisección.
  - Utilizar el caso NUM-REG-05 para Jacobi.
  - Utilizar el caso NUM-REG-07 para Simpson 1/3.
  - Utilizar el caso NUM-REG-09 para Runge-Kutta 4.
- Pasos:
  1. Ejecutar cada caso directamente desde su módulo fuente.
  2. Ejecutar los mismos casos mediante las exportaciones de `src/index.js`.
  3. Comparar resultados, convergencia y estructura del contrato.
- Resultado esperado:
  - Los métodos están disponibles mediante las exportaciones públicas correspondientes.
  - Los resultados son consistentes entre el módulo fuente y la API pública.
  - No se observan diferencias numéricas que excedan las tolerancias de cada caso.

## 8. Pruebas de interfaces

### NUM-REG-18 — Ejecución mediante CLI

- Tipo: Válido.
- Escenario: comprobar que la CLI ejecute un caso de bisección y entregue un resultado estructurado.
- Datos:
  - Método: bisección.
  - f(x) = x² - 2.
  - a = 1.
  - b = 2.
  - tolerancia = 1e-10.
- Pasos:
  1. Ejecutar `node src/cli/trazo-cli.js --help` y verificar la ayuda.
  2. Ejecutar el método utilizando los argumentos admitidos por la CLI.
  3. Registrar la salida JSON.
  4. Comparar la raíz obtenida con √2.
- Resultado esperado:
  - La CLI reconoce el método y los argumentos.
  - La salida contiene el resultado numérico y la información de convergencia.
  - La aproximación cumple la tolerancia indicada.

### NUM-REG-19 — Ejecución mediante playground y bundle UMD

- Tipo: Válido.
- Escenario: comprobar que el playground cargue el bundle UMD generado.
- Datos:
  - Bundle: `dist/chuspanumeric.umd.js`.
  - Página: `playground/index.html`.
- Pasos:
  1. Ejecutar `npm run build`.
  2. Abrir `playground/index.html` en un navegador moderno.
  3. Verificar el estado de carga del bundle.
  4. Seleccionar un método disponible y ejecutar un caso válido.
  5. Registrar el resultado mostrado.
- Resultado esperado:
  - El bundle UMD se carga correctamente.
  - El playground permite ejecutar el método seleccionado.
  - Se muestra el resultado y la información disponible de iteraciones.
  - No aparecen errores que impidan la ejecución.

## 9. Plantilla de registro de ejecución

La persona encargada de ejecutar la suite debe completar la siguiente tabla con resultados reales. No se deben marcar pruebas como aprobadas antes de ejecutarlas.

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
| NUM-REG-11 | | | | |
| NUM-REG-12 | | | | |
| NUM-REG-13 | | | | |
| NUM-REG-14 | | | | |
| NUM-REG-15 | | | | |
| NUM-REG-16 | | | | |
| NUM-REG-17 | | | | |
| NUM-REG-18 | | | | |
| NUM-REG-19 | | | |
