# Manual de Usuario — ChuspaNumeric

Bienvenido al **Manual de Usuario de ChuspaNumeric**, una biblioteca de métodos numéricos diseñada para apoyar el aprendizaje, la práctica y la docencia en cursos de **Métodos Numéricos** y cálculo científico.

---

## 1. Requisitos de entorno

Antes de comenzar a trabajar con **ChuspaNumeric**, asegúrate de contar con lo siguiente:

* **Node.js 16 o superior** (`node -v` debe reportar `v16.x.x` o mayor).
* **npm** incluido con Node.js para instalar dependencias y ejecutar scripts de compilación (`npm run build`).
* **Editor de código o terminal** (por ejemplo, Visual Studio Code y Git Bash, PowerShell o terminal de Linux/macOS) si vas a ejecutar scripts o compilar el proyecto localmente.
* **Navegador web moderno** si deseas utilizar el Playground interactivo del proyecto.

---

## 2. Guía rápida: ¿cómo elegir tu forma de uso?

**ChuspaNumeric** se puede utilizar de tres maneras distintas según tu objetivo inmediato:

| Forma de uso | Ideal para... | Ventaja principal | Cómo empezar |
| :--- | :--- | :--- | :--- |
| **Playground web** | Probar métodos rápidamente, visualizar resultados y experimentar sin configurar un proyecto local desde cero. | Retroalimentación visual inmediata en el navegador, ideal para clases y demostraciones rápidas. | Abre el playground del proyecto o revisa la documentación de uso interactivo. |
| **CLI (línea de comandos)** | Ejecutar pruebas rápidas, benchmarks o flujos automatizados desde terminal. | Permite correr comandos repetibles y revisar salidas directamente en consola. | Verifica tu entorno con `node -v` y revisa los comandos disponibles en el repositorio. |
| **Librería en código JavaScript** | Integrar métodos numéricos en scripts, tareas académicas, aplicaciones o módulos ES (`import`). | Control total sobre parámetros, tolerancias, iteraciones y manejo estructurado de resultados. | Instala dependencias con `npm install`, compila con `npm run build` si usas `dist/` e importa funciones desde `src/index.js`. |

### Recomendación rápida según tu perfil
* **Estudiante que empieza hoy**: comienza con el **Playground web** o ejecuta un script corto en **JavaScript** con `biseccion` para ver iteraciones y convergencia.
* **Docente preparando prácticas o guías**: usa ejemplos reproducibles en **JavaScript** con parámetros explícitos (`tolerancia`, `maxIter`, matrices o funciones) para comparar resultados exactos.
* **Usuario que integra cálculos en un proyecto**: importa los módulos desde `src/index.js` o los *bundles* generados en `dist/` tras ejecutar `npm run build`.

---

## 3. Tabla de contenidos del Manual de Usuario

A continuación tienes la estructura completa del manual, ordenada del capítulo **01** al **14**:

1. [Capítulo 01 — Instalación e inicio rápido](./01-inicio-rapido-instalacion/README.md) *(en preparación)*
2. [Capítulo 02 — Fundamentos y estructura de resultados](./02-fundamentos-y-estructura-de-resultados/README.md) *(capítulo planificado)*
3. [Capítulo 03 — Ecuaciones no lineales](./03-ecuaciones-no-lineales/README.md) *(capítulo planificado)*
4. [Capítulo 04 — Sistemas de ecuaciones lineales](./04-sistemas-de-ecuaciones-lineales/README.md) *(capítulo planificado)*
5. [Capítulo 05 — Interpolación y ajuste de curvas](./05-interpolacion-y-ajuste-de-curvas/README.md) *(capítulo planificado)*
6. [Capítulo 06 – Guía de sistemas de ecuaciones lineales](./06-guia-sistemas-de-ecuaciones-lineales/README.md) *(capítulo planificado)*
7. [Capítulo 07 — Guía de integración numérica](./07-guia-integracion-numerica/README.md)
8. [Capítulo 08 — Guía de ecuaciones diferenciales (EDO)](./08-guia-ecuaciones-diferenciales-edo/README.md)
9. [Capítulo 09 — Optimización numérica](./09-optimizacion-numérica/README.md) *(capítulo planificado)*
10. [Capítulo 10 — Guía de álgebra matricial y vectores](./10-guia-algebra-matricial-y-vectores/README.md)
11. [Capítulo 11 — Uso desde el Playground web](./11-uso-desde-playground-web/README.md) *(capítulo planificado)*
12. [Capítulo 12 — Uso desde la CLI](./12-uso-desde-cli/README.md) *(capítulo planificado)*
13. [Capítulo 13 — Buenas prácticas y precisión numérica](./13-buenas-practicas-y-precision-numerica/README.md) *(capítulo planificado)*
14. [Capítulo 14 — Solución de problemas y FAQ](./14-solucion-de-problemas-y-faq/README.md)