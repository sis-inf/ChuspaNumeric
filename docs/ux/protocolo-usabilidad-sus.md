# Protocolo de pruebas de usabilidad en aula: Think-Aloud + SUS

## 1. Propósito

Evaluar si los estudiantes pueden utilizar el Playground de ChuspaNumeric para resolver tareas de métodos numéricos sin recibir ayuda directa del docente.

La evaluación combina:

- **Think-Aloud:** el participante expresa en voz alta lo que piensa mientras utiliza el Playground.
- **SUS (System Usability Scale):** cuestionario de 10 afirmaciones para conocer la percepción de usabilidad del sistema.
- **Observación de tareas:** registro de resultados, tiempos, errores y solicitudes de ayuda.

Este protocolo evalúa la interacción con la interfaz del Playground. No pretende medir el conocimiento matemático general del participante ni sustituir una evaluación académica.

## 2. Preparación de la sesión

### 2.1. Recursos necesarios

- Computadora con navegador web.
- Playground de ChuspaNumeric disponible y funcional.
- Hoja de registro de observaciones.
- Cuestionario SUS de este documento.
- Cronómetro o reloj para registrar tiempos.
- Lápiz o medio digital para tomar notas.

### 2.2. Preparación técnica

Antes de iniciar cada sesión:

1. Abrir `playground/index.html` en el navegador.
2. Comprobar que aparezca el mensaje de carga correcta del bundle.
3. Verificar que se pueda seleccionar un método y cargar sus parámetros.
4. Comprobar que el botón **Ejecutar** responda.
5. Comprobar que el panel **Comparación lado a lado** esté disponible.
6. Dejar la interfaz en su estado inicial antes de entregar cada tarea.

Si el bundle no carga o la interfaz presenta un fallo que impide realizar las actividades, registrar el incidente y no atribuirlo automáticamente a un problema de usabilidad.

### 2.3. Roles

- **Moderador:** explica las instrucciones, presenta las tareas y evita orientar al participante hacia una solución.
- **Observador:** registra tiempos, acciones, errores, solicitudes de ayuda y comentarios.
- **Participante:** realiza las tareas utilizando el Playground.

Una misma persona puede asumir los dos primeros roles si no hay personal suficiente.

### 2.4. Consideraciones éticas

- Explicar el propósito de la actividad antes de comenzar.
- La participación debe ser voluntaria.
- Cuando corresponda, obtener la autorización institucional y el consentimiento de los responsables legales, además del asentimiento del estudiante.
- No registrar nombres completos, contraseñas ni otros datos personales innecesarios.
- No realizar grabaciones de audio o video sin autorización expresa.
- Permitir que el participante interrumpa la sesión si se siente incómodo.
- Aclarar que se evalúa la interfaz y no al estudiante.

## 3. Guía Think-Aloud

### 3.1. Instrucción inicial para el participante

El moderador puede leer el siguiente texto:

> Durante esta actividad te pediremos realizar cinco tareas utilizando el Playground de ChuspaNumeric. Mientras trabajas, expresa en voz alta lo que estás pensando: qué buscas, qué esperas que ocurra, qué te resulta fácil o difícil y qué dudas tienes.
>
> No estamos evaluando tus conocimientos ni tu rapidez. Nos interesa conocer cómo interactúas con la herramienta. Puedes detenerte si lo necesitas.

### 3.2. Indicaciones para el moderador

- Presentar una tarea a la vez.
- Leer el enunciado sin explicar cómo resolverlo.
- No señalar botones, campos ni valores que el participante deba utilizar.
- No corregir errores durante la actividad.
- No completar acciones en nombre del participante.
- Registrar las dificultades observadas.
- Si el participante deja de expresar sus pensamientos, utilizar preguntas neutrales.

Preguntas permitidas:

- ¿Qué estás pensando en este momento?
- ¿Qué esperabas que ocurriera?
- ¿Qué te resulta confuso?
- ¿Qué harías a continuación?

No utilizar preguntas que sugieran la respuesta, como «¿No deberías seleccionar Bisección?».

### 3.3. Registro de observaciones

Durante cada tarea registrar:

- Tiempo empleado, en segundos.
- Si completó la tarea sin ayuda.
- Errores de entrada o selección.
- Intentos adicionales.
- Solicitudes de ayuda.
- Dificultades para localizar controles.
- Interpretación del resultado.
- Comentarios espontáneos del participante.

## 4. Tareas de usabilidad

Las cinco tareas se presentan en el orden indicado. El moderador debe entregar únicamente el enunciado de cada actividad, sin mostrar los criterios de evaluación al participante.

### Tarea 1. Encontrar una raíz mediante Bisección

**Enunciado para el participante**

Utiliza el Playground para encontrar una raíz de la función:

\[
f(x)=x^2-4
\]

Trabaja en el intervalo \([0,3]\), con una tolerancia de `0.0001` y un máximo de `50` iteraciones. Ejecuta el método y localiza el resultado obtenido.

**Configuración esperada para el observador**

- Método: Bisección.
- `f(x)`: `x^2 - 4`.
- `a`: `0`.
- `b`: `3`.
- Tolerancia: `0.0001`.
- Máx. iteraciones: `50`.

**Resultado esperado**

La raíz aproximada debe estar cerca de \(x=2\).

**Criterios de éxito**

- Selecciona Bisección.
- Introduce correctamente la función y los parámetros.
- Ejecuta el método.
- Localiza e interpreta el resultado.

### Tarea 2. Resolver un sistema lineal

**Enunciado para el participante**

Utiliza el Playground para resolver el siguiente sistema de ecuaciones mediante Eliminación Gaussiana:

\[
\begin{cases}
2x+y-z=8\\
-3x-y+2z=-11\\
-2x+y+2z=-3
\end{cases}
\]

Identifica los valores obtenidos para las incógnitas.

**Configuración esperada para el observador**

- Método: Eliminación Gaussiana.
- Matriz A:

```json
[[2,1,-1],[-3,-1,2],[-2,1,2]]
```

- Vector b:

```json
[8,-11,-3]
```

**Resultado esperado**

\[
x=2,\qquad y=3,\qquad z=-1
\]

**Criterios de éxito**

- Selecciona Eliminación Gaussiana.
- Identifica los campos de matriz y vector.
- Introduce los datos en formato válido.
- Ejecuta el método.
- Identifica correctamente la solución.

### Tarea 3. Calcular una integral definida

**Enunciado para el participante**

Aproxima el valor de la integral:

\[
\int_0^2 x\,dx
\]

Utiliza la Regla del Trapecio con `10` subintervalos. Ejecuta el método y localiza el resultado.

**Configuración esperada para el observador**

- Método: Regla del Trapecio.
- `f(x)`: `x`.
- `a`: `0`.
- `b`: `2`.
- `n`: `10`.

**Resultado esperado**

El resultado debe ser aproximadamente `2`.

**Criterios de éxito**

- Selecciona Regla del Trapecio.
- Introduce la función y los límites.
- Configura los subintervalos.
- Ejecuta el método.
- Localiza e interpreta el resultado.

### Tarea 4. Comparar dos métodos numéricos

**Enunciado para el participante**

Utiliza el panel «Comparación lado a lado» para comparar los métodos Bisección y Falsa posición aplicados a la función:

\[
f(x)=x^3-x-2
\]

Utiliza el intervalo `[1, 2]`, una tolerancia de `0.0001` y un máximo de `50` iteraciones. Ejecuta la comparación e identifica los resultados de ambos métodos.

**Configuración esperada para el observador**

- Método A: Bisección.
- Método B: Falsa posición.
- `f(x)`: `x^3 - x - 2`.
- Extremo inferior (`a`): `1`.
- Extremo superior (`b`): `2`.
- Tolerancia: `0.0001`.
- Máx. iteraciones: `50`.

**Resultado esperado**

El panel debe presentar el resumen de comparación y los resultados disponibles para ambos métodos. La raíz aproximada debe estar cerca de \(1.5214\).

El participante debe poder localizar, según lo que muestre la interfaz:

- Resultado de cada método.
- Número de iteraciones.
- Estado de convergencia.
- Tiempo de cálculo, si aparece disponible.

**Criterios de éxito**

- Localiza el panel de comparación.
- Identifica Bisección y Falsa posición como los métodos disponibles.
- Selecciona ambos métodos.
- Introduce correctamente la función y los parámetros.
- Ejecuta la comparación.
- Localiza los resultados y distingue la información de ambos métodos.

No se establece que un método deba ser necesariamente más rápido que el otro.

### Tarea 5. Corregir un error de entrada

**Enunciado para el participante**

Selecciona Bisección e introduce inicialmente la expresión incorrecta `x^`. Ejecuta el método y observa qué sucede. Después, corrige la expresión para resolver \(x^2-4=0\) en el intervalo \([0,3]\), con tolerancia `0.0001` y máximo de `50` iteraciones.

**Configuración esperada para el observador**

Primera ejecución:

- Método: Bisección.
- `f(x)`: `x^`.
- `a`: `0`.
- `b`: `3`.
- Tolerancia: `0.0001`.
- Máx. iteraciones: `50`.

Segunda ejecución:

- Corregir `f(x)` a `x^2 - 4`.
- Mantener los demás parámetros.
- Ejecutar nuevamente.

**Resultado esperado**

La primera ejecución debe permitir observar el comportamiento de la interfaz ante una expresión inválida. Después de corregirla, el resultado debe aproximarse a \(x=2\).

**Criterios de éxito**

- Introduce la expresión indicada.
- Ejecuta y reconoce que existe un error.
- Identifica qué entrada debe corregir.
- Corrige la expresión.
- Ejecuta nuevamente y localiza el resultado.

Registrar el mensaje de error que realmente presente la interfaz, sin asumir que tendrá una redacción específica.

## 5. Métricas de evaluación

### 5.1. Métricas por tarea

| Métrica | Registro |
|---|---|
| Finalización | Completa, parcial o no completa |
| Tiempo | Segundos desde la presentación hasta finalizar o abandonar |
| Éxito independiente | Sí o no |
| Errores | Cantidad y descripción |
| Solicitudes de ayuda | Número de intervenciones solicitadas |
| Intentos | Número de ejecuciones realizadas |
| Interpretación | Correcta, parcial o incorrecta |
| Dificultades | Controles, campos, mensajes o resultados confusos |

### 5.2. Escala de finalización

- **Completa:** alcanza el objetivo de la tarea sin ayuda.
- **Parcial:** realiza parte de las acciones, pero no alcanza todo el objetivo o necesita ayuda.
- **No completa:** no consigue realizar la tarea o la abandona.

Una tarea completada con ayuda no debe contabilizarse como éxito independiente.

### 5.3. Indicadores globales

**Tasa de éxito independiente**

\[
\text{Tasa de éxito}=
\frac{\text{Tareas completadas sin ayuda}}
{\text{Total de tareas realizadas}}\times100
\]

**Tasa de finalización**

\[
\text{Tasa de finalización}=
\frac{\text{Tareas completadas, con o sin ayuda}}
{\text{Total de tareas realizadas}}\times100
\]

**Tiempo promedio por tarea**

\[
\text{Tiempo promedio}=
\frac{\sum \text{tiempos de las tareas}}
{\text{Número de tareas con tiempo registrado}}
\]

También se recomienda informar la cantidad de errores, solicitudes de ayuda y dificultades observadas. Los resultados deben presentarse de forma agregada y anónima.

## 6. Cuestionario SUS

Al finalizar las cinco tareas, entregar el siguiente cuestionario al participante.

### 6.1. Instrucciones

Indica tu nivel de acuerdo con cada afirmación según tu experiencia utilizando el Playground.

Escala de respuesta:

| Valor | Respuesta |
|---:|---|
| 1 | Totalmente en desacuerdo |
| 2 | En desacuerdo |
| 3 | Ni de acuerdo ni en desacuerdo |
| 4 | De acuerdo |
| 5 | Totalmente de acuerdo |

### 6.2. Diez afirmaciones SUS

| N.º | Afirmación | Respuesta (1–5) |
|---:|---|:---:|
| 1 | Creo que me gustaría utilizar este sistema con frecuencia. | |
| 2 | Encontré el sistema innecesariamente complejo. | |
| 3 | Me pareció que el sistema era fácil de usar. | |
| 4 | Creo que necesitaría ayuda de una persona con conocimientos técnicos para poder utilizar este sistema. | |
| 5 | Encontré que las distintas funciones del sistema estaban bien integradas. | |
| 6 | Me pareció que había demasiada inconsistencia en el sistema. | |
| 7 | Imagino que la mayoría de las personas aprendería a utilizar este sistema muy rápidamente. | |
| 8 | Encontré el sistema muy incómodo de usar. | |
| 9 | Me sentí muy seguro/a utilizando el sistema. | |
| 10 | Necesité aprender muchas cosas antes de poder empezar a utilizar el sistema. | |

### 6.3. Cálculo de la puntuación SUS

La puntuación final se expresa en una escala de 0 a 100. No representa un porcentaje de respuestas correctas.

**Paso 1.** Para las preguntas impares (1, 3, 5, 7 y 9), restar 1 a la respuesta:

\[
P_i=R_i-1
\]

**Paso 2.** Para las preguntas pares (2, 4, 6, 8 y 10), restar la respuesta a 5:

\[
P_i=5-R_i
\]

**Paso 3.** Sumar los diez valores ajustados y multiplicar el resultado por 2.5:

\[
SUS=\left(\sum_{i=1}^{10}P_i\right)\times2.5
\]

La puntuación posible se encuentra entre 0 y 100.

**Ejemplo de cálculo**

Si las respuestas son:

`4, 2, 4, 2, 5, 2, 4, 1, 4, 2`

Los valores ajustados son:

`3, 3, 3, 3, 4, 3, 3, 4, 3, 3`

La suma es `32` y la puntuación SUS es:

\[
32\times2.5=80
\]

### 6.4. Presentación de resultados SUS

Para el grupo evaluado, registrar:

- Número de cuestionarios válidos.
- Puntuación individual.
- Promedio de puntuaciones.
- Mediana de puntuaciones.
- Respuestas omitidas, si las hubiera.

No completar respuestas faltantes mediante suposiciones. Si un cuestionario está incompleto, identificarlo y explicar cómo se trató en el análisis.

La puntuación SUS debe interpretarse como una medida de percepción de usabilidad. No sustituye los resultados de las tareas ni demuestra por sí sola que los estudiantes puedan utilizar el Playground sin ayuda.

## 7. Plantilla para registrar una sesión en aula

### 7.1. Datos generales

| Campo | Registro |
|---|---|
| Código anónimo del participante | |
| Fecha | |
| Curso o grupo | |
| Moderador | |
| Observador | |
| Navegador | |
| Equipo utilizado | |
| Entorno de ejecución | Local / GitHub Pages |
| Bundle cargado correctamente | Sí / No |
| Incidentes técnicos iniciales | |

No incluir el nombre completo del estudiante.

### 7.2. Registro de tareas

| Tarea | Tiempo (s) | Finalización | Éxito independiente | Errores | Ayudas | Observaciones |
|---|---:|---|---|---:|---:|---|
| 1. Bisección | | | | | | |
| 2. Sistema lineal | | | | | | |
| 3. Integral | | | | | | |
| 4. Comparación | | | | | | |
| 5. Corrección de error | | | | | | |

### 7.3. Observaciones Think-Aloud

| Momento o tarea | Comentario o comportamiento observado | Dificultad identificada | Posible mejora |
|---|---|---|---|
| | | | |
| | | | |
| | | | |
| | | | |

Registrar comentarios relevantes de manera anónima y sin atribuir al participante datos personales.

### 7.4. Registro SUS

| Pregunta | Respuesta (1–5) |
|---:|:---:|
| 1 | |
| 2 | |
| 3 | |
| 4 | |
| 5 | |
| 6 | |
| 7 | |
| 8 | |
| 9 | |
| 10 | |
| **Puntuación SUS** | |

### 7.5. Resumen de la sesión

**Tareas completadas sin ayuda:**

**Tareas que necesitaron ayuda:**

**Principales errores encontrados:**

**Controles o campos que generaron dificultades:**

**Comentarios relevantes del participante:**

**Incidentes técnicos:**

**Mejoras de interfaz sugeridas:**

**Observaciones adicionales:**

## 8. Análisis de resultados

Al finalizar las sesiones:

1. Calcular la tasa de éxito independiente y la tasa de finalización.
2. Calcular el tiempo promedio por tarea, indicando cuántas observaciones se utilizaron.
3. Identificar los errores y solicitudes de ayuda más frecuentes.
4. Revisar los comentarios Think-Aloud y agrupar dificultades similares.
5. Calcular las puntuaciones SUS individuales y resumirlas mediante promedio y mediana.
6. Contrastar la percepción SUS con el desempeño observado en las tareas.
7. Priorizar las mejoras de interfaz según la frecuencia y el impacto de las dificultades.

Los resultados deben permitir identificar qué actividades se realizan sin ayuda, cuáles generan confusión y qué aspectos de la interfaz requieren mejoras.

## 9. Alcance y limitaciones

- El protocolo evalúa cinco actividades concretas del Playground.
- Los resultados dependen de las características de los participantes, el contexto de aula y las condiciones técnicas.
- Una muestra pequeña permite identificar problemas de usabilidad, pero no garantiza que los resultados representen a todos los estudiantes.
- El cuestionario SUS mide percepción y debe analizarse junto con la observación de tareas.
- Las pruebas deben realizarse con una versión identificada del Playground para que las sesiones sean comparables.
- Los resultados numéricos de los métodos sirven para verificar que la tarea se completó, pero el objetivo principal es evaluar la interacción con la interfaz.
