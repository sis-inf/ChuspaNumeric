# Guía de consumo con TypeScript y frameworks

## Preparación

Desde un clon de la rama dev, ejecutar `npm ci` y `npm run build` (usar npm install si no existe lockfile). Usar una versión de Node compatible con las dependencias de desarrollo. Rollup genera ESM, CJS y UMD en dist/. Para consumir desde otro proyecto, ejecutar `npm install /ruta/al/clon` después de construirlo. No se presupone publicación en npm.

## Node ESM

Guardar como ejemplo.mjs y ejecutar node ejemplo.mjs.

```js
import { biseccion } from 'chuspanumeric';
const f = x => x*x - 2;
const r = biseccion({ f, a: 1, b: 2, tolerancia: 1e-8, maxIter: 100 });
if (!r.convergio) throw new Error(r.mensaje);
console.log(r.resultado, r.iteraciones.length, r.meta.tiempo_ms);
```

La raíz esperada es aproximadamente 1.41421356. Comprobar también Math.abs(f(r.resultado)) < 1e-7.

## Node CommonJS

Guardar como ejemplo.cjs.

```js
const { biseccion } = require('chuspanumeric');
const r = biseccion({ f: x => x*x-2, a: 1, b: 2 });
console.log(r.convergio ? r.resultado : r.mensaje);
```

## TypeScript

En la revisión dev analizada no existe types/index.d.ts ni una condición types en exports. Cuando se incorpore, verificar que declare biseccion y su resultado y que el paquete incluya types/ antes de eliminar el adaptador local. Mientras tanto, crear chuspanumeric.d.ts en el proyecto consumidor (no en esta biblioteca):

```ts
declare module 'chuspanumeric' {
  export function biseccion(o: {
    f: (x: number) => number; a: number; b: number;
    tolerancia?: number; maxIter?: number; timeoutMs?: number | null;
  }): {
    resultado: number; convergio: boolean; mensaje: string;
    iteraciones: { n: number; a: number; b: number; c: number;
      fa: number; fb: number; fc: number; error: number }[];
    meta: { metodo: string; parametros: Record<string, unknown>; tiempo_ms: number };
    warnings?: string[];
  };
}
```

```ts
import { biseccion } from 'chuspanumeric';
const r = biseccion({ f: x => x*x-2, a: 1, b: 2 });
if (r.convergio) console.log(r.resultado.toFixed(6));
else console.error(r.mensaje);
```

Incluir el archivo de declaración en tsconfig y usar moduleResolution NodeNext para Node o Bundler para Vite. Ejecutar npx tsc --noEmit en el consumidor con TypeScript instalado.

## React/Vite

Crear un proyecto con npm create vite@latest (plantilla React), instalar la biblioteca local y reemplazar App.jsx:

```jsx
import { useState } from 'react';
import { biseccion } from 'chuspanumeric';
export default function App() {
  const [salida, setSalida] = useState('');
  function calcular() {
    try {
      const r = biseccion({ f: x => x*x-2, a: 1, b: 2 });
      setSalida(r.convergio ? String(r.resultado) : r.mensaje);
    } catch (e) { setSalida(String(e)); }
  }
  return <><button onClick={calcular}>Calcular</button><output>{salida}</output></>;
}
```

Ejecutar npm run dev y pulsar Calcular. Para Vue/Vite, el mismo import funciona en script setup; guardar el mensaje en ref('') y actualizar salida.value dentro del manejador de clic.

## Navegador UMD

Guardar el HTML en la raíz del clon después del build:

```html
<!doctype html>
<html lang="es"><meta charset="utf-8"><title>Ejemplo</title>
<output id="salida"></output>
<script src="./dist/chuspanumeric.umd.js"></script>
<script>
try {
  const r = ChuspaNumeric.biseccion({ f: x => x*x-2, a: 1, b: 2 });
  document.getElementById('salida').textContent =
    r.convergio ? String(r.resultado) : r.mensaje;
} catch (e) { document.getElementById('salida').textContent = String(e); }
</script></html>
```

## Contrato y diagnóstico

src/core/contrato.js define resultado, iteraciones, convergio, mensaje y meta (metodo, parametros, tiempo_ms); warnings, tiempoMs y toleranciaFinal son opcionales. El tipo de resultado depende del método. Capturar excepciones y no confundir convergencia con exactitud.

- ERR_REQUIRE_ESM: usar .cjs con el export require del paquete o import() dinámico.
- Cannot use import statement outside a module: usar .mjs o type: module.
- Module not found: comprobar instalación y archivos dist generados.
- ChuspaNumeric is not defined: comprobar ruta y orden de scripts UMD.
- TS7016: revisar declaraciones y resolución; no ocultar el error con any global.

Referencias: src/index.js, src/core/contrato.js, src/no-lineales/biseccion.js, package.json y rollup.config.mjs. Firmas contrastadas por inspección estática; ejecución de ejemplos y compilación TypeScript pendientes de comprobación en un entorno local.
