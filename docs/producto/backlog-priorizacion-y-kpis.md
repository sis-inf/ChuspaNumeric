# Backlog, Priorización (RICE + MoSCoW) y KPIs — ChuspaNumeric (v1.1 y v2.0)

## 1. Propósito y horizonte de producto

Este documento define el plan de producto priorizado para la evolución de **ChuspaNumeric** en las versiones **v1.1** y **v2.0**, combinando priorización cuantitativa **RICE**, categorización **MoSCoW**, historias de usuario en formato **BDD** (`Dado` / `Cuando` / `Entonces`) y métricas objetivas de **adopción** y **calidad numérica**.

---

## 2. Matriz de priorización RICE + MoSCoW (v1.1 y v2.0)

La puntuación **RICE** se calcula mediante:

$$\text{RICE} = \frac{\text{Reach} \times \text{Impact} \times \text{Confidence}}{\text{Effort (persona-semanas)}}$$

* **Reach (Alcance)**: usuarios, desarrolladores o estudiantes estimados impactados por ciclo/trimestre.
* **Impact (Impacto)**: `3` = masivo, `2` = alto, `1` = medio, `0.5` = bajo, `0.25` = mínimo.
* **Confidence (Confianza)**: porcentaje estimado de certeza (`100%`, `80%`, `50%`).
* **Effort (Esfuerzo)**: estimación en persona-semanas.

| ID | Iniciativa / Feature | Horizonte | MoSCoW | Reach | Impact | Confidence | Effort (sem) | Score RICE |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `CN-01` | Definiciones de tipos TypeScript (`.d.ts`) y firmas estrictas en la API pública | **v1.1** | **Must** | 900 | 3.0 | 90% | 2.0 | **1215.0** |
| `CN-02` | Contratos uniformes de error (`ErrorParametros`) y estructura `crearResultado` | **v1.1** | **Must** | 850 | 2.0 | 95% | 1.5 | **1076.7** |
| `CN-03` | Suite de historias BDD en Gherkin para convergencia, tolerancias y casos borde | **v1.1** | **Should** | 700 | 2.0 | 90% | 2.0 | **630.0** |
| `CN-04` | Soporte PWA offline para documentación y guías interactivas de uso | **v1.1** | **Should** | 650 | 2.0 | 80% | 2.5 | **416.0** |
| `CN-05` | Telemetría opt-in y métricas de adopción por módulo y método numérico | **v1.1** | **Should** | 600 | 1.0 | 85% | 1.5 | **340.0** |
| `CN-06` | Gráficas interactivas en Canvas y SVG en el Playground para iteraciones y residuos | **v2.0** | **Should** | 750 | 2.0 | 80% | 3.5 | **342.9** |
| `CN-07` | Módulos de Machine Learning numérico (regresión regularizada, descenso de gradiente y validación) | **v2.0** | **Could** | 800 | 3.0 | 70% | 5.0 | **336.0** |
| `CN-08` | Núcleo acelerado con WebAssembly (WASM) para álgebra lineal y matrices densas | **v2.0** | **Could** | 550 | 3.0 | 75% | 4.5 | **275.0** |
| `CN-09` | Perfiles de precisión extendida y auditoría automática de condicionamiento numérico | **v2.0** | **Could** | 450 | 2.0 | 80% | 3.0 | **240.0** |
| `CN-10` | Exportación de sesiones de cálculo y gráficos a formatos científicos externos | **v2.0** | **Won't** (por ahora) | 300 | 1.0 | 60% | 3.0 | **60.0** |

---

## 3. Historias de usuario en formato BDD (`Dado` / `Cuando` / `Entonces`)

### Historia BDD 1 — Autocompletado y tipado estático con tipos TypeScript (`CN-01`, v1.1)
* **Dado** un proyecto en TypeScript con `chuspanumeric` instalado en la versión `v1.1`
* **Cuando** el desarrollador importa un método numérico e introduce parámetros con tipo incorrecto o faltantes
* **Entonces** el compilador reporta el error de tipos antes de ejecutar y muestra la firma documentada de la función y su tipo de retorno.

### Historia BDD 2 — Validación consistente de parámetros y errores (`CN-02`, v1.1)
* **Dado** un llamado a un método de raíces o integración con un intervalo inválido (`a >= b`) o tolerancia negativa
* **Cuando** se ejecuta la función con esos argumentos
* **Entonces** la librería lanza o devuelve un error tipado (`ErrorParametros`) con el prefijo del método y no produce un resultado numérico silenciosamente corrupto.

### Historia BDD 3 — Criterios de convergencia y tolerancia verificados mediante BDD (`CN-03`, v1.1)
* **Dado** un escenario Gherkin definido para un método iterativo con función objetivo, valor inicial o intervalo y tolerancia `tol`
* **Cuando** se ejecuta la prueba automatizada contra el motor de **ChuspaNumeric**
* **Entonces** el método converge dentro de la tolerancia configurada o reporta explícitamente el estado de no convergencia tras alcanzar `maxIter`.

### Historia BDD 4 — Consulta y práctica en modo PWA offline (`CN-04`, v1.1)
* **Dado** un usuario que cargó previamente la documentación y el entorno de consulta de **ChuspaNumeric**
* **Cuando** pierde la conexión a internet o trabaja en un entorno sin red local
* **Entonces** puede seguir consultando la documentación y ejecutando ejemplos locales en modo PWA offline sin interrupciones.

### Historia BDD 5 — Visualización de convergencia en Canvas/SVG en Playground (`CN-06`, v2.0)
* **Dado** un usuario que ejecuta un método numérico iterativo o de interpolación en el Playground
* **Cuando** selecciona visualizar la trayectoria o el error por iteración en Canvas o SVG
* **Entonces** se renderiza la gráfica actualizada mostrando la evolución de las aproximaciones y el criterio de parada.

### Historia BDD 6 — Ejecución de álgebra lineal pesada con WebAssembly (`CN-08`, v2.0)
* **Dado** un sistema lineal o matriz de dimensión elevada habilitada para ejecución acelerada en **v2.0**
* **Cuando** se invoca la operación con el backend WebAssembly disponible
* **Entonces** se obtiene el resultado numérico equivalente dentro de la tolerancia esperada con menor tiempo de cómputo frente a la ruta base.

---

## 4. Métricas de adopción y calidad numérica (KPIs)

### KPIs de adopción
* **Tasa de adopción de `v1.1` / `v2.0` (% de descargas/instalaciones activas)**: porcentaje de instalaciones y ejecuciones en la nueva versión menor/mayor frente a la versión anterior a los 30 y 60 días del lanzamiento.
* **Cobertura de uso de tipos TypeScript (`% de consumidores con .d.ts`)**: porcentaje de proyectos integradores que importan las definiciones de tipos sin suprimir errores (`@ts-ignore`).
* **Uso del Playground y modo PWA offline**: sesiones semanales activas en el Playground y porcentaje de sesiones completadas con recursos cacheados sin conexión.
* **Adopción de nuevos módulos (`ML numérico` y `WASM`)**: proporción de ejecuciones de métodos numéricos que invocan los módulos de `v2.0` frente al total de ejecuciones.

### KPIs de calidad numérica
* **Error relativo / residual frente a referencia analítica o alta precisión**: precisión numérica verificada en *benchmarks* contra soluciones exactas o de alta precisión dentro de la tolerancia configurada (`tol`).
* **Tasa de convergencia en suites de prueba**: porcentaje de casos de prueba válidos que alcanzan convergencia dentro de `maxIter` sin divergencias no controladas.
* **Cobertura de pruebas unitarias y casos borde (`%`)**: porcentaje de líneas, ramas y funciones cubiertas en módulos numéricos, incluyendo entradas degeneradas, matrices mal condicionadas y límites de iteración.
* **Tasa de regresión numérica por *release***: cantidad de divergencias o errores numéricos reportados por usuarios tras cada *release* que no estaban presentes en la versión anterior (meta: `0` regresiones críticas).

---

## 5. Checklist de verificación

* [ ] Existe `docs/producto/backlog-priorizacion-y-kpis.md` en la ruta indicada.
* [ ] Contiene matriz RICE + MoSCoW con al menos 10 ítems cubriendo iniciativas de v1.1 y v2.0.
* [ ] Incluye al menos 6 historias BDD estructuradas con `Dado` / `Cuando` / `Entonces`.
* [ ] Define métricas claras de adopción y calidad numérica.
* [ ] No se modificó ningún archivo fuera de `docs/producto/backlog-priorizacion-y-kpis.md`.
* [ ] El Pull Request se abre contra `dev` (no contra `main`).