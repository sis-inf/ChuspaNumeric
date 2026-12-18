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
```

### Capturas de referencia y verificación
![Salida de npm run build y verificación de node -v y npm -v](./docs-01-inicio-rapido-instalacion-captura-01.png.png)
Muestra la compilación con Rollup (`dist/chuspanumeric.cjs`, `dist/chuspanumeric.esm.js`, `dist/chuspanumeric.umd.js`) y las versiones `v26.13.1` / `11.20.0`.

![Ejemplo de bisección en ESM](./docs-01-inicio-rapido-instalacion-captura-02.png.png)
Muestra `biseccion` sobre `x**3 - x - 2` en `[1, 2]` (`resultado: 1.5213804244995117`, `convergio: true`, `iteraciones: 20`).

![Ejemplo de eliminación gaussiana en ESM](./docs-01-inicio-rapido-instalacion-captura-03.png.png)
Muestra `gauss` para `[[2, 1], [1, -1]]` y `[5, 1]` (`resultado: [ 2, 1 ]`, `convergio: true`).

## Ejemplos completos de principio a fin

### Ejemplo 1: `biseccion` (ESM)
```bash
node --input-type=module -e "import { biseccion } from './src/index.js'; const res = biseccion({ f: (x) => x ** 3 - x - 2, a: 1, b: 2, tolerancia: 1e-6 }); console.log({ resultado: res.resultado, convergio: res.convergio, iteraciones: res.iteraciones.length, error: res.error, mensaje: res.mensaje });"
```
Resultado obtenido: `resultado: 1.5213804244995117`, `convergio: true`, `iteraciones: 20`, `mensaje: 'Convergió en 20 iteraciones.'`.

### Ejemplo 2: `gauss` (ESM)
```bash
node --input-type=module -e "import { gauss } from './src/index.js'; const res = gauss({ A: [[2, 1], [1, -1]], b: [5, 1] }); console.log({ resultado: res.resultado, convergio: res.convergio, error: res.error, mensaje: res.mensaje });"
```
Resultado obtenido: `resultado: [ 2, 1 ]`, `convergio: true`, `mensaje: 'El sistema de ecuaciones se resolvió con éxito.'`.

## Errores frecuentes y consejos prácticos

| Problema | Causa | Solución |
| --- | --- | --- |
| `ERR_MODULE_NOT_FOUND` en `dist/` | Falta compilar el bundle | Ejecuta `npm run build` |
| Fallo en `npm install` o `npm run build` | Dependencias incompletas o caché | Reintenta `npm install` y `npm run build` |
| Versión antigua de Node.js | Entorno desactualizado | Instala o activa Node.js 18+ |

## Navegación del manual
- Índice general: [README.md](../README.md)
- Capítulo anterior: [Índice del manual](../README.md)
- Capítulo siguiente: [Capítulo 02 — Manual del Playground Web](../02-manual-del-playground-web/README.md)