# Capítulo 01 — Instalación e inicio rápido

## Propósito y qué aprenderás en este capítulo
Esta guía te explica cómo instalar **ChuspaNumeric** en tu equipo y ejecutar tus primeros cálculos desde un entorno local, con pasos claros para usuario final y sin entrar en detalles internos de implementación.

Al terminar este capítulo sabrás:
- Comprobar los requisitos previos (`Node.js >= 16` / `18+` y `npm`).
- Clonar el repositorio, instalar dependencias y generar los paquetes con `npm run build`.
- Importar el paquete en ESM y ejecutar ejemplos completos con sus resultados.
- Resolver problemas habituales y moverte por el manual.

## Explicación detallada paso a paso

### Requisitos previos
- **Node.js** (se recomienda `18+`; el paquete declara `engines.node >= 16`) y **npm**.
- **Git** para clonar el repositorio.
- Navegador moderno si deseas revisar el Playground web.

### Instalación y construcción
1. Clona el repositorio y entra a la carpeta del proyecto:
   ```bash
   git clone <url-del-repositorio> ChuspaNumeric
   cd ChuspaNumeric