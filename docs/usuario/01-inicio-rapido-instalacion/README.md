# Capítulo 01 — Instalación e inicio rápido

## Propósito y qué aprenderás en este capítulo
Guía de instalación y primer uso de **ChuspaNumeric** para usuario final, sin detalles internos de implementación.

Al terminar este capítulo sabrás:
- Comprobar `Node.js` (`>= 16`, recomendado `18+`) y `npm`.
- Clonar el repositorio, instalar dependencias (`npm install`) y compilar (`npm run build`).
- Ejecutar ejemplos ESM (`biseccion` y `gauss`) y revisar sus resultados.
- Resolver errores frecuentes y navegar por el manual.

## Explicación detallada paso a paso

### Requisitos previos
- **Node.js** (`>= 16`, recomendado `18+`) y **npm**.
- **Git** para clonar el repositorio.

### Instalación y construcción
```bash
git clone <url-del-repositorio> ChuspaNumeric
cd ChuspaNumeric
node -v && npm -v
npm install
npm run build