# Capítulo 01 — Instalación e inicio rápido

## 1. Introducción

ChuspaNumeric es una librería de JavaScript que implementa métodos numéricos para resolver problemas matemáticos y de ingeniería.

Este capítulo explica cómo preparar el entorno, obtener el código fuente, instalar las dependencias, compilar la librería y ejecutar un primer ejemplo.

## 2. Requisitos previos

Antes de comenzar, necesitas:

- Node.js 16 o superior.
- npm, incluido con Node.js.
- Git para clonar el repositorio.
- Un editor de código.

Para comprobar las versiones instaladas, ejecuta:

```bash
node --version
npm --version
git --version
```

## 3. Obtener el proyecto

Clona el repositorio oficial:

```bash
git clone https://github.com/sis-inf/ChuspaNumeric.git
```

Ingresa al directorio:

```bash
cd ChuspaNumeric
```

## 4. Instalar dependencias

Ejecuta el siguiente comando:

```bash
npm install
```

Esto instala las dependencias necesarias para trabajar con el proyecto.

## 5. Compilar la librería

Para generar los archivos distribuibles, ejecuta:

```bash
npm run build
```

La compilación genera los siguientes archivos en el directorio `dist/`:

- `chuspanumeric.cjs`: versión CommonJS.
- `chuspanumeric.esm.js`: versión ES Modules.
- `chuspanumeric.umd.js`: versión UMD.

## 6. Primer ejemplo: método de bisección

El método de bisección permite aproximar una raíz de una función dentro de un intervalo.

En este ejemplo se resolverá:

```text
f(x) = x² - 4
```

La raíz positiva es 2.

Crea un archivo llamado `ejemplo.js` en el directorio del proyecto y escribe:

```javascript
import { biseccion } from './dist/chuspanumeric.esm.js';

const resultado = biseccion({
  f: x => x * x - 4,
  a: 0,
  b: 3,
  tolerancia: 0.0001
});

console.log('Raíz aproximada:', resultado.resultado);
console.log('Iteraciones:', resultado.iteraciones);
console.log('¿Convergió?:', resultado.convergio);
console.log('Mensaje:', resultado.mensaje);
```

Ejecuta el ejemplo:

```bash
node ejemplo.js
```

El resultado será una aproximación de 2. El número de iteraciones y el mensaje pueden variar según la tolerancia utilizada.

## 7. Estructura del resultado

Los métodos de la librería devuelven un objeto con información sobre el cálculo realizado.

Entre sus propiedades principales se encuentran:

- `resultado`: valor aproximado o solución calculada.
- `iteraciones`: registro del proceso iterativo.
- `convergio`: indica si se alcanzó el criterio de convergencia.
- `mensaje`: descripción del resultado.
- `meta`: información del método y sus parámetros.

## 8. Ejecutar las pruebas

Para ejecutar las pruebas automatizadas del proyecto:

```bash
npm test
```

## 9. Comandos principales

| Comando | Descripción |
|---|---|
| `npm install` | Instala las dependencias. |
| `npm run build` | Compila la librería. |
| `npm test` | Ejecuta las pruebas automatizadas. |
| `npm run lint` | Analiza el código con ESLint. |

## 10. Recursos adicionales

Para profundizar en el uso de ChuspaNumeric, consulta:

- [README principal](../../../README.md).
- [Guía de uso de la librería](../../guia-uso-libreria.md).
- [Índice general de documentación](../../indice-general.md).
