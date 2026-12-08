# Modelo de amenazas STRIDE — ChuspaNumeric

## 1. Objetivo

Identificar y evaluar las amenazas de seguridad que pueden afectar a ChuspaNumeric, considerando su código fuente, el Playground web, las dependencias npm, los procesos de compilación y los archivos distribuidos.

El análisis utiliza el modelo **STRIDE**, que clasifica las amenazas en seis categorías:

- **S — Spoofing:** suplantación de identidad.
- **T — Tampering:** manipulación de datos o código.
- **R — Repudiation:** repudio de acciones.
- **I — Information Disclosure:** divulgación de información.
- **D — Denial of Service:** denegación de servicio.
- **E — Elevation of Privilege:** elevación de privilegios.

El propósito es documentar los riesgos identificados, los controles existentes y las medidas recomendadas para reducir la superficie de ataque.

## 2. Alcance

Se consideran los siguientes componentes:

| Componente | Archivos o elementos |
|---|---|
| Parser de expresiones | `src/utils/parser_expresiones.js` |
| Playground web | `playground/index.html`, `playground/playground.js` |
| Métodos numéricos | `src/no-lineales/`, `src/lineales/`, `src/matricial/` |
| Dependencias | `package.json`, `package-lock.json` |
| Compilación y distribución | `rollup.config.mjs`, `dist/` |
| Seguridad automatizada | `.github/workflows/security.yml` |
| Política de divulgación | `security/SECURITY.md` |

El análisis se basa en las revisiones estáticas y las salidas de comandos proporcionadas. No constituye una auditoría dinámica completa ni demuestra la ausencia de vulnerabilidades.

## 3. Activos y límites de confianza

### 3.1. Activos

| Activo | Importancia | Riesgo asociado |
|---|---|---|
| Código fuente de ChuspaNumeric | Alta | Manipulación o incorporación de código malicioso |
| Parser de expresiones | Alta | Ejecución de expresiones no permitidas |
| Playground web | Alta | Ejecución de código en el navegador |
| Datos de entrada | Media | Entradas excesivas o malformadas |
| Memoria y capacidad de procesamiento | Alta | Consumo excesivo de recursos |
| Dependencias npm | Alta | Vulnerabilidades o código malicioso de terceros |
| Paquetes publicados | Alta | Distribución de archivos alterados o inseguros |
| Flujo de integración continua | Alta | Compromiso del proceso de compilación |

### 3.2. Límites de confianza

Se identifican los siguientes límites:

1. **Usuario → aplicación:** los parámetros numéricos, matrices, datos JSON y expresiones matemáticas son proporcionados por quien utiliza la librería.
2. **Usuario → Playground:** las expresiones escritas en `f(x)` se procesan en el navegador.
3. **Aplicación → dependencias:** ChuspaNumeric utiliza `mathjs` para interpretar expresiones matemáticas.
4. **Repositorio → npm:** el código fuente y los bundles se convierten en archivos distribuibles.
5. **Repositorio → CI:** GitHub Actions ejecuta procesos de instalación, auditoría, análisis y generación de SBOM.

## 4. Matriz de severidad

La severidad se estima considerando el impacto potencial y la posibilidad de que una amenaza pueda materializarse.

| Severidad | Descripción |
|---|---|
| Crítica | Puede comprometer completamente un componente o permitir ejecución de código con consecuencias graves. |
| Alta | Puede comprometer la integridad, disponibilidad o seguridad de un componente importante. |
| Media | Puede afectar a una sesión, usuario o ejecución concreta bajo determinadas condiciones. |
| Baja | Impacto limitado, con consecuencias reducidas o condiciones poco probables. |
| Informativa | Debilidad o aspecto que conviene documentar, sin impacto explotable demostrado. |

Las severidades de este documento son valoraciones del modelo de amenazas, no resultados de una prueba de penetración.

## 5. Análisis STRIDE

### 5.1. S — Spoofing (Suplantación de identidad)

**Amenaza:** un atacante podría intentar distribuir una versión falsa de ChuspaNumeric o introducir una dependencia que suplante a un paquete legítimo.

**Superficie de ataque:**

- Publicación y distribución mediante npm.
- Dependencias directas y transitivas.
- Acciones externas utilizadas por GitHub Actions.
- Proceso de publicación de versiones.

**Controles existentes:**

- `package-lock.json` registra las versiones del árbol de dependencias.
- El flujo de seguridad ejecuta `npm ci`.
- Se genera un SBOM en formato CycloneDX.
- La política `security/SECURITY.md` establece un canal privado para reportar vulnerabilidades mediante GitHub Security Advisories.

**Riesgo residual:**

La existencia de un archivo de bloqueo y un SBOM permite identificar dependencias, pero no garantiza que un paquete publicado o una cuenta de mantenimiento no hayan sido comprometidos.

**Severidad estimada:** Media.

**Recomendaciones:**

- Proteger las cuentas con permisos de publicación.
- Revisar los permisos y las versiones de las acciones externas utilizadas en CI.
- Mantener el archivo de bloqueo actualizado y revisar los cambios de dependencias.
- Evaluar mecanismos de procedencia y verificación de los paquetes publicados.

### 5.2. T — Tampering (Manipulación de datos o código)

**Amenaza:** un atacante podría modificar entradas, expresiones matemáticas, dependencias o archivos distribuibles para alterar el comportamiento de ChuspaNumeric.

**Superficie de ataque:**

- Expresiones introducidas por el usuario.
- Parámetros numéricos y matrices.
- Archivos de configuración y dependencias.
- Bundles publicados.

**Hallazgos del parser:**

`src/utils/parser_expresiones.js` utiliza `compile` de `mathjs` para procesar expresiones matemáticas.

El módulo:

- Comprueba que la entrada sea una cadena.
- Rechaza expresiones vacías.
- Compila la expresión con `mathjs`.
- Evalúa utilizando el ámbito `{ x }`.
- Comprueba que `x` y el resultado sean números finitos.

No se encontró en el código revisado el uso directo de `eval()` o `new Function()` en este parser.

Por tanto, la ejecución arbitraria de JavaScript no está demostrada en `parser_expresiones.js`. Sin embargo, el procesamiento de expresiones suministradas por usuarios debe seguir considerándose una superficie de entrada que requiere validación y actualización de la dependencia.

**Hallazgo del Playground:**

En `playground/playground.js`, la función `compileExpression()` utiliza `new Function()` para construir una función a partir del texto introducido en `f(x)`.

La expresión se incorpora al código generado sin una validación que limite su contenido a operaciones matemáticas.

Esto permite que una entrada que no sea una expresión matemática ejecute código JavaScript en el contexto de la página.

La revisión de `security/revisiones/playground-xss-y-csp.md` reprodujo este comportamiento.

**Controles existentes:**

- `mathjs` se utiliza para compilar expresiones en el parser de la librería.
- Los valores numéricos se convierten mediante `Number()`.
- Los datos JSON se procesan con `JSON.parse()`.
- El Playground utiliza `textContent` para mostrar resultados y errores en los lugares revisados.
- Las versiones de dependencias quedan registradas en `package-lock.json`.

**Riesgo residual:**

El uso de `new Function()` en el Playground constituye un riesgo de ejecución de código controlado por la persona que introduce la expresión. No se encontró un vector remoto reflejado o almacenado en la revisión estática, pero una persona podría ser inducida a introducir una expresión maliciosa.

**Severidad estimada:** Alta para la ejecución de código en el Playground; Media para la superficie de entrada del parser con `mathjs`.

**Recomendaciones:**

- Sustituir `new Function()` en el Playground por un evaluador de expresiones matemáticas que no ejecute JavaScript arbitrario.
- Mantener `mathjs` actualizado y revisar sus avisos de seguridad.
- Validar los tipos, dimensiones y rangos de los datos recibidos.
- Evitar interpolar datos externos en plantillas HTML.

### 5.3. R — Repudiation (Repudio)

**Amenaza:** no poder determinar el origen de una modificación, publicación o ejecución que haya afectado al proyecto.

**Superficie de ataque:**

- Cambios en el repositorio.
- Publicaciones de paquetes.
- Ejecuciones de GitHub Actions.
- Reportes de vulnerabilidades.

**Controles existentes:**

- Git registra los cambios y sus respectivos commits.
- GitHub Actions conserva registros de las ejecuciones de los flujos.
- `security/SECURITY.md` establece un procedimiento para reportar vulnerabilidades de manera privada.
- El flujo de seguridad genera un artefacto SBOM.

**Riesgo residual:**

La librería no incorpora un sistema propio de auditoría de las operaciones realizadas por sus usuarios. Por tanto, no puede atribuir por sí misma una ejecución matemática a una identidad concreta.

**Severidad estimada:** Baja.

**Recomendaciones:**

- Mantener protegidas las ramas principales de desarrollo.
- Revisar los registros de publicación y ejecución de CI.
- Conservar los artefactos de compilación y los SBOM asociados a cada versión.
- Documentar las modificaciones importantes de seguridad.

### 5.4. I — Information Disclosure (Divulgación de información)

**Amenaza:** exponer información interna del proyecto, detalles de errores o datos que no deberían estar disponibles para usuarios externos.

**Superficie de ataque:**

- Mensajes de error.
- Source maps publicados.
- Archivos del código fuente incluidos en el paquete npm.
- Ejecución de expresiones en el Playground.

**Hallazgos:**

La revisión del Playground identificó que `playground.js` muestra `error.stack` cuando ocurre una excepción.

Esto puede revelar información interna de la ejecución, como nombres de funciones y rutas disponibles en el entorno.

La revisión del paquete npm también identificó:

- 90 archivos dentro de `src/`.
- Tres bundles y tres source maps dentro de `dist/`.
- Los source maps representan aproximadamente el 56 % del tamaño descomprimido del paquete.

Los source maps y el código fuente facilitan la inspección de la implementación. Esto no demuestra por sí mismo la exposición de secretos.

Además, la ejecución de JavaScript arbitrario mediante `new Function()` en el Playground permite acceder al contexto de la página, lo que puede exponer información disponible en esa sesión.

**Controles existentes:**

- Los resultados se muestran utilizando `textContent`.
- El Playground no utiliza, según la revisión proporcionada, almacenamiento local, parámetros de URL ni solicitudes de red.
- El paquete utiliza el campo `exports` para definir los puntos de entrada públicos.

**Riesgo residual:**

La exposición de trazas de error y archivos de desarrollo puede revelar detalles internos. El problema de mayor importancia es el acceso al contexto de la página mediante expresiones ejecutadas como JavaScript.

**Severidad estimada:** Media.

**Recomendaciones:**

- Mostrar `error.message` en lugar de `error.stack` en la interfaz pública.
- Evaluar si es necesario publicar todos los archivos de `src/`.
- Revisar la conveniencia de distribuir los source maps.
- Eliminar la ejecución de código arbitrario en el Playground.

### 5.5. D — Denial of Service (Denegación de servicio)

**Amenaza:** un usuario podría proporcionar parámetros excesivos que provoquen un consumo elevado de memoria o tiempo de procesamiento, impidiendo que la aplicación responda normalmente.

**Superficie de ataque:**

- Parámetro `maxIter`.
- Matrices de grandes dimensiones.
- Vectores y arreglos numéricos.
- Expresiones matemáticas complejas.
- Datos JSON de gran tamaño.

**Hallazgos sobre `maxIter`:**

La búsqueda del código identificó validaciones que exigen que `maxIter` sea un entero positivo.

Por ejemplo, aparecen validaciones en:

- `src/utils/validaciones.js`.
- `src/no-lineales/biseccion.js`.
- `src/no-lineales/falsa-posicion.js`.
- `src/no-lineales/secante.js`.
- `src/lineales/jacobi.js`.
- `src/lineales/gauss-seidel.js`.
- `src/lineales/sor.js`.
- `src/analisis/regresion_no_lineal.js`.

Sin embargo, las validaciones revisadas no establecen un máximo común para el número de iteraciones.

Un valor excesivamente grande puede provocar ejecuciones prolongadas, especialmente cuando cada iteración realiza operaciones matriciales o cálculos costosos.

**Hallazgos sobre matrices:**

Se identificaron asignaciones dinámicas de arreglos en:

- `src/lineales/cholesky.js`.
- `src/lineales/inversa.js`.
- `src/lineales/lu.js`.
- `src/lineales/jacobi.js`.
- `src/lineales/gauss.js`.
- `src/lineales/gauss-seidel.js`.
- `src/lineales/sor.js`.

Algunas operaciones construyen matrices cuadradas mediante `Array.from()` y `new Array(n).fill(0)`.

Estas estructuras requieren memoria proporcional al número de elementos. Para una matriz cuadrada de dimensión `n`, el almacenamiento crece aproximadamente con \(n^2\).

La búsqueda proporcionada no muestra límites generales de dimensiones para impedir entradas excesivamente grandes.

**Controles existentes:**

- Validación de `maxIter` como entero positivo en los métodos identificados.
- Validaciones de parámetros y dimensiones en distintos métodos numéricos.
- Comprobaciones de valores numéricos finitos en las funciones revisadas del parser.
- Algunos métodos permiten configurar un tiempo límite mediante `timeoutMs`.

**Riesgo residual:**

Aceptar valores positivos sin un límite superior no evita ejecuciones excesivamente largas. Del mismo modo, validar que una matriz tenga dimensiones correctas no garantiza que su tamaño sea razonable para la memoria disponible.

**Severidad estimada:** Alta.

**Recomendaciones:**

- Establecer límites máximos razonables para `maxIter`.
- Definir límites de filas y columnas para las operaciones matriciales.
- Rechazar matrices que superen los límites antes de realizar asignaciones de memoria.
- Limitar el tamaño de las entradas JSON y de las expresiones matemáticas.
- Considerar mecanismos de cancelación o límites de tiempo para operaciones prolongadas.
- En el Playground, evitar que cálculos intensivos bloqueen indefinidamente el hilo principal.

### 5.6. E — Elevation of Privilege (Elevación de privilegios)

**Amenaza:** una entrada o dependencia podría obtener capacidades superiores a las que debería tener dentro de la aplicación.

**Superficie de ataque:**

- Ejecución de expresiones en el Playground.
- Dependencias npm.
- Scripts de instalación y procesos de CI.
- Código ejecutado durante la compilación y publicación.

**Hallazgo del Playground:**

El uso de `new Function()` permite ejecutar código JavaScript en el contexto de la página.

Esto no equivale a obtener privilegios del sistema operativo, pero sí permite que una expresión introducida por el usuario acceda a las capacidades disponibles en el contexto del navegador, incluyendo objetos como `window` y `document`.

**Hallazgo de dependencias:**

El proyecto utiliza `mathjs` como dependencia de runtime. La revisión de dependencias identificó diez paquetes en el árbol de runtime y 531 paquetes de desarrollo en el commit analizado.

El flujo de seguridad actual incluye:

- Instalación mediante `npm ci`.
- Auditoría de dependencias de producción mediante `npm audit --omit=dev --audit-level=high`.
- Generación de SBOM en formato CycloneDX.
- Análisis mediante CodeQL.

La auditoría de producción no sustituye la revisión de vulnerabilidades en las dependencias de desarrollo.

**Controles existentes:**

- Separación entre dependencias de runtime y desarrollo.
- Uso de `package-lock.json`.
- Auditoría de dependencias de producción.
- Análisis estático con CodeQL.
- Generación de un SBOM.
- Permisos explícitos definidos en el flujo de seguridad.

**Riesgo residual:**

Una dependencia comprometida o un proceso de instalación malicioso podría ejecutar código durante el proceso de construcción o afectar al paquete publicado.

La ejecución de JavaScript arbitrario en el Playground también permite acceder a capacidades de la página que no deberían estar disponibles para una expresión matemática.

**Severidad estimada:** Alta.

**Recomendaciones:**

- Revisar periódicamente las dependencias directas y transitivas.
- Evaluar las vulnerabilidades de desarrollo, además de las de producción.
- Revisar los scripts de instalación de dependencias.
- Mantener los permisos de GitHub Actions en el mínimo necesario.
- Sustituir `new Function()` por un evaluador matemático seguro.
- Revisar los cambios en las dependencias antes de incorporarlos al proyecto.

## 6. Resumen de amenazas

| Categoría | Amenaza identificada | Severidad estimada |
|---|---|---|
| S — Spoofing | Suplantación de paquetes o compromiso de cuentas de publicación | Media |
| T — Tampering | Ejecución de código arbitrario en el Playground mediante `new Function()` | Alta |
| R — Repudiation | Dificultad para atribuir operaciones realizadas por usuarios de la librería | Baja |
| I — Information Disclosure | Exposición de trazas de error, código fuente y contexto del navegador | Media |
| D — Denial of Service | `maxIter` sin límite superior común y matrices excesivamente grandes | Alta |
| E — Elevation of Privilege | Uso de capacidades del navegador desde expresiones y riesgo de dependencias comprometidas | Alta |

## 7. Controles de seguridad existentes

Los siguientes controles fueron identificados en los archivos y revisiones proporcionados:

| Control | Ubicación | Estado |
|---|---|---|
| Compilación de expresiones con `mathjs` | `src/utils/parser_expresiones.js` | Implementado |
| Validación de expresiones vacías y tipos | `src/utils/parser_expresiones.js` | Implementado |
| Evaluación con ámbito `{ x }` | `src/utils/parser_expresiones.js` | Implementado |
| Inserción de resultados mediante `textContent` | `playground/playground.js` | Implementado en los puntos revisados |
| Instalación reproducible | `.github/workflows/security.yml` | Implementado mediante `npm ci` |
| Auditoría de dependencias de producción | `.github/workflows/security.yml` | Implementado |
| Generación de SBOM | `.github/workflows/security.yml` | Implementado |
| Análisis estático CodeQL | `.github/workflows/security.yml` | Implementado |
| Validación positiva de `maxIter` | Diversos métodos numéricos | Implementado en los métodos revisados |

La existencia de estos controles no elimina los riesgos residuales identificados.

## 8. Plan de mitigación recomendado

| Prioridad | Medida | Amenaza relacionada |
|---|---|---|
| Alta | Reemplazar `new Function()` en el Playground por un evaluador seguro | T, E |
| Alta | Establecer límites máximos para `maxIter` | D |
| Alta | Limitar las dimensiones de las matrices | D |
| Alta | Limitar el tamaño de las entradas procesadas | D |
| Media | Mostrar mensajes de error sin exponer `error.stack` | I |
| Media | Revisar la publicación de source maps y archivos internos | I |
| Media | Auditar periódicamente las dependencias de desarrollo | S, E |
| Media | Revisar los permisos y las acciones externas de CI | S, E |
| Baja | Mejorar la conservación de registros de publicación y compilación | R |

Estas medidas son recomendaciones del modelo de amenazas. No se consideran implementadas por el solo hecho de aparecer en este documento.

## 9. Limitaciones del análisis

Este modelo se elaboró a partir de inspección estática y documentación existente.

Se deben considerar las siguientes limitaciones:

- No se realizó una prueba de penetración completa.
- No se ejecutaron pruebas dinámicas de todas las operaciones matriciales.
- No se verificó un límite máximo común de iteraciones para todos los métodos.
- No se midió el consumo máximo de memoria con matrices grandes.
- La revisión del Playground identificó ejecución de código mediante `new Function()`, pero no encontró un vector remoto reflejado o almacenado.
- No se demostró ejecución arbitraria de JavaScript en `src/utils/parser_expresiones.js`.
- Los resultados de auditoría de dependencias corresponden al commit indicado en `security/revisiones/dependencias-y-bundle.md`; no deben interpretarse como el estado actual de todas las dependencias.

## 10. Referencias internas

- `security/SECURITY.md`
- `security/revisiones/dependencias-y-bundle.md`
- `security/revisiones/playground-xss-y-csp.md`
- `src/utils/parser_expresiones.js`
- `playground/index.html`
- `playground/playground.js`
- `.github/workflows/security.yml`
- `package.json`
- `package-lock.json`

---

**Nota:** este documento registra amenazas, controles y recomendaciones. No modifica la implementación ni afirma que las medidas pendientes hayan sido aplicadas.