# Benchmarking Competitivo: ChuspaNumeric vs. mathjs, ml-matrix y SciPy

## 1. Propósito y contexto

Este documento compara **ChuspaNumeric** frente a tres referentes consolidados del ecosistema científico y numérico (**mathjs**, **ml-matrix** y **SciPy**) con el objetivo de posicionar su propuesta de valor educativa y técnica, identificar fortalezas diferenciales y priorizar brechas funcionales en la hoja de ruta del proyecto.

---

## 2. Matriz comparativa general

| Dimensión de evaluación | ChuspaNumeric | mathjs | ml-matrix | SciPy (`scipy`) |
| :--- | :--- | :--- | :--- | :--- |
| **Lenguaje / Runtime principal** | JavaScript puro (ES2022+) para Node.js y navegador (sin dependencias nativas) | JavaScript / TypeScript para Node.js y navegador | JavaScript / TypeScript para Node.js y navegador | Python con extensiones compiladas en C, C++ y Fortran |
| **Enfoque principal** | Librería educativa y pedagógica de métodos numéricos con trazabilidad | Álgebra simbólica, expresiones, unidades y cálculo general en JS | Álgebra lineal densa y descomposición matricial de alto rendimiento | Computación científica e ingeniería de grado producción |
| **Cobertura de métodos numéricos** | Ecuaciones no lineales, sistemas lineales, álgebra matricial, interpolación, diferenciación, integración, EDO, ajuste/regresión, polinomios y ML básico | Aritmética, matrices básicas, complejos, unidades, derivación simbólica y utilidades matemáticas | Matrices densas, SVD, QR, LU, Cholesky, eigenvalores y mínimos cuadrados lineales | Cobertura exhaustiva: optimización, integración, EDO/EDP, interpolación, álgebra lineal dispersa/densa, FFT y estadística |
| **Trazabilidad paso a paso de iteraciones** | **Nativa y estandarizada**: devuelve historial completo de iteraciones, errores y convergencia en cada llamada | No nativa (devuelve solo el resultado final) | No nativa (orientada a resultado matricial final) | Parcial / opcional mediante *callbacks* o flags específicos por solver (`full_output`), sin formato unificado |
| **Contrato de salida uniforme** | **Sí (`crearResultado()`)**: estructura homogénea (`resultado`, `iteraciones`, `convergio`, `error`, `meta`) | No (retorna escalares, arreglos, matrices u objetos propios según función) | No (retorna instancias `Matrix` u objetos específicos por descomposición) | Parcial (`OptimizeResult` en `scipy.optimize`, pero tuplas o arreglos heterogéneos en otros submódulos) |
| **Playground visual interactivo** | **Sí (`playground/`)**: entorno visual integrado para experimentar métodos y visualizar iteraciones | No oficial (solo consola/REPL web de expresiones) | No | No (requiere entornos externos como Jupyter + Matplotlib) |
| **Soporte de módulos (ESM / UMD / TS)** | **ESM y UMD** listos para Node.js y CDN/navegador (`dist/chuspanumeric.umd.cjs`); sin declaraciones `.d.ts` publicadas aún | ESM, CommonJS, UMD y tipado TypeScript completo (`@types` / incluido) | ESM, CommonJS y tipado TypeScript nativo | Ecosistema Python (wheels binarios); soporte de tipado parcial (`scipy-stubs`) |
| **Tamaño de bundle (minificado)** | **Ligero (~30–60 KB UMD)**, cero dependencias externas de runtime | Pesado (~170–200 KB min+gzip; >600 KB minificado completo) | Ligero–moderado (~45–70 KB minificado) | No aplicable a bundle web (instalación nativa de decenas de MB en Python) |

---

## 3. Cobertura detallada por dominio numérico (`src/`)

| Área en `ChuspaNumeric` | Módulos actuales en `src/` | Cobertura frente a referentes |
| :--- | :--- | :--- |
| **Ecuaciones no lineales** | `biseccion`, `falsa-posicion`, `newton-raphson`, `secante`, `punto-fijo`, `halley`, `muller`, `buscar_raices` | Muy sólida para enseñanza de análisis numérico; supera a `mathjs` y `ml-matrix` en variedad de métodos clásicos de búsqueda de raíces. |
| **Sistemas lineales** | `gauss`, `gauss-pivoteo-parcial`, `gauss-jordan`, `lu`, `cholesky`, `jacobi`, `gauss-seidel`, `sor`, `inversa`, `determinante` | Excelente cobertura tanto de métodos directos como iterativos con historial de aproximaciones; `SciPy` y `ml-matrix` destacan en rendimiento para matrices grandes. |
| **Álgebra matricial** | `algebra_matrices`, `determinante_sarrus`, `norma_matriz`, `numero_condicion`, `rango` | Cubre operaciones fundamentales y diagnóstico numérico (condicionamiento y rango); faltan factorizaciones avanzadas (QR general, SVD, autovalores). |
| **Interpolación y polinomios** | `linear`, `lagrange`, `lagrange_barycentrica`, `newton-dd`, `splines`, `spline_cubico`, `polyeval`, `horner` | Amplia cobertura de esquemas clásicos y evaluación estable (`horner`, baricéntrica), alineada con `scipy.interpolate` en métodos unidimensionales básicos. |
| **Diferenciación e integración** | `diferencia_hacia_adelante`, `diferencia_hacia_atras`, `diferencia_centrada`, `richardson`, `punto_medio`, `trapecio`, `simpson-13`, `simpson-38`, `simpson_compuesto`, `simpson_adaptativo`, `romberg`, `gauss_legendre`, `monte_carlo`, `derivative` | Cobertura muy completa de cuadratura clásica, adaptativa y extrapolación de Richardson; `SciPy` (`scipy.integrate`) aporta además cuadratura multidimensional e integradores con manejo de singularidades. |
| **Ecuaciones diferenciales (EDO)** | `euler`, `euler-mejorado`, `runge_kutta_2`, `runge_kutta_4` | Cubre los métodos explícitos de paso fijo fundamentales para cursos universitarios; faltan métodos adaptativos (RK45/Dormand-Prince) e implícitos para sistemas rígidos (*stiff*) presentes en `scipy.integrate.solve_ivp`. |
| **Análisis de datos y ML básico** | `ajuste_minimos_cuadrados`, `regresion_no_lineal`, `tabla_diferencias`, `descenso_gradiente`, `validacion_cruzada` | Base funcional para regresión y optimización elemental; `SciPy` y el ecosistema Python ofrecen optimizadores con restricciones y algoritmos de segundo orden. |
| **Utilidades, I/O y CLI** | `exportar_csv`, `exportar_json`, `exportar_markdown`, `tabla_resultado`, `grafico_ascii`, `trazo-cli`, `error_relativo`, `numeros_complejos`, `parser_expresiones` | Diferenciador claro en exportación didáctica (CSV, JSON, Markdown, tablas y gráficos ASCII en terminal) ausente en librerías puramente de cálculo. |

---

## 4. Valor diferencial educativo de ChuspaNumeric

A diferencia de **mathjs**, **ml-matrix** y **SciPy** —diseñados como cajas negras orientadas a obtener únicamente el valor final con el menor costo computacional posible—, **ChuspaNumeric** está concebido como una herramienta de aprendizaje transparente y reproducible:

1. **Contrato de salida uniforme (`crearResultado()`)**: todos los métodos retornan una estructura predecible que encapsula el resultado numérico, el estado de convergencia (`convergio`), la estimación del error, la bitácora paso a paso y metadatos de ejecución (`meta.tiempo_ms`). Esto reduce la curva de aprendizaje y permite construir herramientas visuales o evaluadores automáticos sobre una interfaz única.
2. **Registro detallado de iteraciones**: cada método iterativo expone los valores intermedios por paso (aproximaciones sucesivas, residuos, errores absolutos/relativos y criterios de parada), facilitando que estudiantes y docentes auditen la velocidad de convergencia, detecten divergencias u oscilaciones y exporten tablas directamente a Markdown o CSV.
3. **Ecosistema visual integrado (`playground/` + CLI)**: la combinación de un *Playground* web interactivo y utilidades de visualización en consola (`trazo-cli`, `grafico_ascii`) permite inspeccionar el comportamiento numérico sin configurar entornos complejos.
4. **Cero dependencias externas y arquitectura modular**: facilita la lectura directa del código fuente (`src/`) como material de estudio de implementación de algoritmos numéricos en JavaScript moderno.

---

## 5. Brechas concretas priorizables

A partir de la comparación con **mathjs**, **ml-matrix** y **SciPy**, se identifican las siguientes brechas ordenadas por impacto y prioridad:

### Prioridad Alta (P1) — Interoperabilidad y robustez del núcleo
1. **Declaraciones de tipos TypeScript (`.d.ts`)**: incorporar archivos de definición de tipos (generados vía JSDoc/TypeScript) para ofrecer autocompletado y verificación estática en editores modernos, igualando la experiencia de desarrollo de `mathjs` y `ml-matrix`.
2. **Descomposiciones matriciales espectrales y ortogonales (`QR`, `SVD`, autovalores/autovectores)**: ampliar `src/matricial/` con factorización QR y cálculo de eigenvalores/eigenvectores, cerrando la principal brecha frente a `ml-matrix` en álgebra lineal.

### Prioridad Media (P2) — Solvers adaptativos y optimización
3. **Integradores de EDO con paso adaptativo y soporte para sistemas rígidos (*stiff*)**: añadir métodos tipo Runge-Kutta-Fehlberg / Dormand-Prince (`RK45`) y un esquema implícito básico (Euler implícito o BDF) en `src/edo/`, acercándose a las capacidades de `scipy.integrate.solve_ivp`.
4. **Optimización multidimensional sin y con restricciones**: complementar `descenso_gradiente` con métodos quasi-Newton (BFGS / L-BFGS) o Nelder-Mead en `src/ml/` o un módulo dedicado de optimización.

### Prioridad Baja (P3) — Escala y rendimiento
5. **Soporte para matrices dispersas (*sparse*) y aceleración con `TypedArray` uniforme**: optimizar operaciones matriciales críticas mediante estructuras tipadas contiguas (`Float64Array`) y formatos dispersos (CSR/CSC) para problemas de mayor dimensión sin perder la claridad del código educativo.

---

## 6. Checklist de verificación

- [x] Existe `docs/producto/benchmarking-competitivo.md` con matriz comparativa frente a **mathjs**, **ml-matrix** y **SciPy** (cobertura de métodos, trazabilidad paso a paso de iteraciones, Playground visual, soporte ESM/UMD/TS y tamaño de bundle).
- [x] Resalta el valor diferencial educativo (contrato `crearResultado` + registro de iteraciones).
- [x] Lista brechas concretas priorizables.
- [x] No se modifica ningún archivo fuera del listado.