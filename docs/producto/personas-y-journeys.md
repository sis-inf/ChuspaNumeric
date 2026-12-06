# User Personas y User Journeys de ChuspaNumeric

## Introducción

Este documento define tres perfiles de usuario (User Personas) y tres recorridos de usuario (User Journeys) para ChuspaNumeric.

Los escenarios se basan en las capacidades actuales del repositorio y contemplan tres formas de interacción:

- Uso del Playground web durante actividades académicas.
- Ejecución de métodos numéricos mediante el CLI en terminal.
- Integración de ChuspaNumeric como librería en proyectos JavaScript o TypeScript.

El propósito es identificar las necesidades, expectativas, fricciones y oportunidades de mejora de cada perfil.

# 1. User Personas

## Persona 1: Estudiante de métodos numéricos

**Perfil:** Estudiante universitario de ingeniería o ciencias que cursa la asignatura de métodos numéricos.

**Características:**
- Tiene conocimientos de matemáticas, álgebra y cálculo.
- Está aprendiendo a aplicar algoritmos numéricos.
- Necesita comprobar resultados y comprender el proceso de aproximación.
- Puede utilizar herramientas web para realizar ejercicios durante las clases.

**Objetivos:**
- Resolver ejercicios de métodos numéricos.
- Observar cómo evolucionan las aproximaciones durante las iteraciones.
- Comparar los resultados obtenidos con sus cálculos manuales.
- Comprender cuándo un método converge o no converge.

**Necesidades:**
- Una interfaz sencilla para introducir funciones y parámetros.
- Resultados numéricos comprensibles.
- Acceso al historial de iteraciones.
- Ejemplos que faciliten el aprendizaje.

**Frustraciones:**
- Tener dificultades para interpretar las tablas de iteraciones.
- No comprender por qué un método alcanza o no la convergencia.
- Encontrar problemas al cargar el Playground por falta del bundle compilado.

**Motivación:** Aprender los métodos numéricos mediante ejemplos ejecutables y resultados que permitan verificar el procedimiento.

## Persona 2: Docente universitario

**Perfil:** Docente que imparte asignaturas de cálculo numérico, métodos numéricos o materias relacionadas.

**Características:**
- Explica algoritmos matemáticos y sus aplicaciones.
- Necesita ejemplos reproducibles para sus clases.
- Utiliza resultados numéricos para complementar las explicaciones teóricas.
- Puede emplear herramientas de terminal o interfaces web durante sus actividades académicas.

**Objetivos:**
- Demostrar el funcionamiento de diferentes métodos numéricos.
- Mostrar cómo cambian los resultados según los parámetros de entrada.
- Facilitar la comprensión de los procesos iterativos.
- Preparar ejemplos prácticos para sus estudiantes.

**Necesidades:**
- Métodos numéricos con resultados consistentes.
- Ejemplos fáciles de reproducir.
- Información sobre convergencia, iteraciones y resultados.
- Una herramienta que pueda utilizar durante las explicaciones.

**Frustraciones:**
- Tener que preparar manualmente ejemplos para cada algoritmo.
- Dificultad para explicar el significado de cada columna de una tabla de iteraciones.
- Limitaciones en los métodos disponibles en cada interfaz.

**Motivación:** Utilizar ChuspaNumeric como apoyo práctico para enseñar y demostrar algoritmos numéricos.

## Persona 3: Desarrollador JavaScript/TypeScript

**Perfil:** Desarrollador que necesita incorporar cálculos numéricos en una aplicación o proyecto de software.

**Características:**
- Tiene experiencia desarrollando con JavaScript o TypeScript.
- Trabaja con módulos y dependencias de Node.js.
- Busca reutilizar implementaciones de algoritmos numéricos.
- Necesita integrar resultados matemáticos en otras funcionalidades.

**Objetivos:**
- Incorporar métodos numéricos sin implementarlos desde cero.
- Importar funciones desde el punto de entrada de la librería.
- Procesar los resultados desde su propia aplicación.
- Controlar los errores y validar los resultados obtenidos.

**Necesidades:**
- Instalación y configuración claras.
- Exportaciones consistentes desde la API pública.
- Estructuras de retorno documentadas.
- Compatibilidad clara con proyectos JavaScript y TypeScript.

**Frustraciones:**
- No encontrar un método disponible en el punto de entrada principal.
- Tener que importar algunos métodos directamente desde sus archivos fuente.
- Dificultades para interpretar los tipos de retorno y las iteraciones.
- Necesidad de adaptar el consumo de JavaScript cuando trabaja en un proyecto TypeScript.

**Motivación:** Ahorrar tiempo de desarrollo mediante una biblioteca reutilizable y organizada por categorías de métodos numéricos.

# 2. User Journeys

## Journey 1: Estudiante que utiliza el Playground web durante una clase

**Persona:** Estudiante de métodos numéricos.

**Objetivo:** Resolver una ecuación mediante el método de Bisección y comprender cómo se aproxima a la raíz.

### Fases del recorrido

| Fase | Pantalla o componente | Acción del usuario | Emoción o expectativa |
|---|---|---|---|
| Acceso | `playground/index.html` | Abre el Playground web desde el navegador. | Curiosidad por utilizar la herramienta. |
| Preparación | Formulario del Playground | Selecciona Bisección e introduce la función, los extremos del intervalo, la tolerancia y el máximo de iteraciones. | Confianza al disponer de campos específicos. |
| Ejecución | Botón Ejecutar | Ejecuta el método con los parámetros ingresados. | Expectativa por obtener una aproximación. |
| Análisis | Sección Resultado | Consulta el valor aproximado, el estado de convergencia y el mensaje del método. | Satisfacción al obtener un resultado. |
| Interpretación | Tabla de iteraciones | Revisa los valores de cada iteración y observa cómo disminuye el error. | Interés por comprender el procedimiento. |

### Fricciones actuales

- Si el bundle `dist/chuspanumeric.umd.js` no existe, el Playground no puede cargar correctamente la biblioteca en local.
- El estudiante debe ejecutar `npm run build` después de instalar las dependencias cuando trabaja con el repositorio clonado.
- La interpretación de columnas como `a`, `b`, `c`, `fa`, `fb`, `fc` y `error` puede resultar difícil para quien recién aprende el método.
- Cambiar de método o cargar un ejemplo restaura los valores del formulario y limpia la salida.

### Oportunidades de mejora

- Hacer más visible el estado de carga del bundle.
- Incorporar explicaciones breves de las columnas de las tablas de iteraciones.
- Facilitar la interpretación visual de la convergencia.
- Proporcionar ejemplos académicos para diferentes métodos.

**Resultado esperado:** El estudiante obtiene una aproximación de la raíz y comprende cómo evoluciona el método durante las iteraciones.

## Journey 2: Docente que utiliza el CLI para demostrar un método numérico

**Persona:** Docente universitario.

**Objetivo:** Ejecutar un ejemplo de Bisección o Newton-Raphson desde la terminal para demostrar su funcionamiento durante una clase.

### Fases del recorrido

| Fase | Pantalla o componente | Acción del usuario | Emoción o expectativa |
|---|---|---|---|
| Preparación | Terminal | Accede al proyecto y prepara el entorno con las dependencias necesarias. | Expectativa de disponer de la herramienta. |
| Consulta | Ayuda del CLI | Ejecuta `chuspanumeric --help` para consultar los comandos y parámetros disponibles. | Confianza al conocer las opciones. |
| Configuración | Línea de comandos | Escribe el método, la función y los parámetros necesarios. | Concentración al preparar el ejemplo. |
| Ejecución | CLI | Ejecuta Bisección o Newton-Raphson. | Expectativa por obtener el resultado. |
| Interpretación | Salida de terminal | Consulta el resultado JSON y, si utiliza `--grafico`, el gráfico ASCII del error por iteración. | Satisfacción al disponer de información para explicar el procedimiento. |

### Ejemplo de ejecución

```bash
chuspanumeric biseccion --f "x^2-4" --a 0 --b 3 --tol 0.0001
```

También puede ejecutar:

```bash
chuspanumeric newtonRaphson --f "x^2-4" --df "2*x" --x0 3 --tol 0.0001
```

### Fricciones actuales

- El CLI solamente contempla Bisección y Newton-Raphson.
- Es necesario conocer la sintaxis de los parámetros para ejecutar cada método.
- Para Newton-Raphson se debe proporcionar la función y su derivada.
- Los resultados se presentan en formato JSON, que puede requerir explicación para usuarios sin experiencia técnica.
- El gráfico ASCII es una representación textual y no una visualización interactiva.

### Oportunidades de mejora

- Ampliar progresivamente la cantidad de métodos disponibles en el CLI.
- Mejorar los mensajes de ayuda y validación de parámetros.
- Facilitar la interpretación de los resultados desde la terminal.
- Incorporar ejemplos de ejecución para distintos escenarios académicos.

**Resultado esperado:** El docente ejecuta un método desde la terminal y utiliza sus resultados para explicar el proceso numérico a los estudiantes.

## Journey 3: Desarrollador que integra ChuspaNumeric en un proyecto JavaScript/TypeScript

**Persona:** Desarrollador JavaScript/TypeScript.

**Objetivo:** Incorporar métodos numéricos en una aplicación propia sin tener que implementar los algoritmos desde cero.

### Fases del recorrido

| Fase | Pantalla o componente | Acción del usuario | Emoción o expectativa |
|---|---|---|---|
| Descubrimiento | `README.md` y documentación | Consulta las características, métodos disponibles y requisitos de la biblioteca. | Interés por evaluar la solución. |
| Instalación | Terminal y `package.json` | Instala la dependencia o clona el repositorio mientras el paquete no esté publicado en npm. | Expectativa de preparar el entorno. |
| Integración | `src/index.js` y API pública | Revisa las exportaciones e importa los métodos necesarios desde el punto de entrada. | Confianza al encontrar funciones reutilizables. |
| Implementación | Proyecto JavaScript/TypeScript | Incorpora las funciones en su aplicación y proporciona los parámetros requeridos. | Concentración al adaptar la API. |
| Validación | Consola y código de la aplicación | Examina los resultados, las iteraciones, el estado de convergencia y los mensajes devueltos. | Satisfacción al obtener resultados integrables. |

### Ejemplo de integración JavaScript

```js
import { biseccion } from 'chuspanumeric';

const resultado = biseccion({
  f: (x) => x * x - 4,
  a: 0,
  b: 3,
  tolerancia: 0.001,
  maxIter: 100,
});

console.log(resultado.resultado);
console.log(resultado.iteraciones);
console.log(resultado.convergio);
```

### Fricciones actuales

- El README indica que el paquete todavía no está publicado en npm; por tanto, la instalación mediante npm depende de su publicación.
- Algunas funciones pueden requerir importación directa desde su archivo fuente si todavía no están disponibles en el punto de entrada.
- La API está implementada en JavaScript y no se debe asumir que existen declaraciones de tipos TypeScript nativas.
- El desarrollador debe revisar la estructura de retorno para interpretar correctamente `resultado`, `iteraciones`, `convergio`, `mensaje` y `meta`.
- Las diferencias entre los métodos pueden implicar distintos parámetros y estructuras de resultados.

### Oportunidades de mejora

- Completar y mantener actualizadas las exportaciones de la API pública.
- Incorporar declaraciones de tipos TypeScript cuando corresponda.
- Documentar los parámetros y tipos de retorno de cada método.
- Proporcionar ejemplos específicos de integración en proyectos JavaScript y TypeScript.
- Mantener una guía clara de instalación y uso de la biblioteca.

**Resultado esperado:** El desarrollador integra los métodos disponibles de ChuspaNumeric en su aplicación y procesa los resultados desde su propio código.

# 3. Conclusiones

Los tres perfiles representan necesidades diferentes dentro del ecosistema de ChuspaNumeric:

- El estudiante necesita comprender los algoritmos y visualizar sus procesos de aproximación.
- El docente necesita ejemplos reproducibles para demostrar los métodos numéricos.
- El desarrollador necesita una API clara, estable y fácil de integrar en sus aplicaciones.

Los recorridos muestran que ChuspaNumeric dispone de tres formas relevantes de interacción: Playground web, CLI y biblioteca JavaScript.

También permiten identificar oportunidades de mejora relacionadas con la carga del Playground, la interpretación de iteraciones, la ampliación de los métodos disponibles en el CLI y la incorporación de soporte explícito para TypeScript.

Estos hallazgos pueden servir como referencia para futuras mejoras de usabilidad, documentación y evolución del producto.
