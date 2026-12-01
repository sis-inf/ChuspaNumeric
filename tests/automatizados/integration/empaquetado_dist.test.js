import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);

const distDir = fileURLToPath(
  new URL('../../../dist/', import.meta.url)
);

const archivoEsm = path.join(distDir, 'chuspanumeric.esm.js');
const archivoCjs = path.join(distDir, 'chuspanumeric.cjs');

const archivoUmd = existsSync(distDir)
  ? readdirSync(distDir).find((archivo) =>
      /\.umd(?:\.min)?\.(?:js|cjs|mjs)$/i.test(archivo)
    )
  : undefined;

const existeEsm = existsSync(archivoEsm);
const existeCjs = existsSync(archivoCjs);
const existeUmd = Boolean(archivoUmd);

if (!existsSync(distDir)) {
  console.warn(
    'No existe la carpeta dist/. Ejecuta "npm run build" antes de validar los bundles.'
  );
} else {
  if (!existeEsm) {
    console.warn('No se encontró el bundle ESM. Ejecuta "npm run build".');
  }

  if (!existeCjs) {
    console.warn('No se encontró el bundle CJS. Ejecuta "npm run build".');
  }

  if (!existeUmd) {
    console.warn(
      'No se encontró un bundle UMD en dist/. La configuración actual de Rollup no genera este formato.'
    );
  }
}

describe('Consumo real de bundles en dist', () => {
  const testBundle = existsSync(distDir) ? test : test.skip;

  testBundle('consume correctamente el bundle ESM', async () => {
    expect(existeEsm).toBe(true);
    const modulo = await import(pathToFileURL(archivoEsm).href);

    expect(typeof modulo.biseccion).toBe('function');
    expect(typeof modulo.gauss).toBe('function');

    const resultadoBiseccion = modulo.biseccion({
      f: (x) => x * x - 4,
      a: 0,
      b: 3,
      tolerancia: 1e-6,
    });

    expect(resultadoBiseccion.convergio).toBe(true);
    expect(resultadoBiseccion.resultado).toBeCloseTo(2, 5);

    const resultadoGauss = modulo.gauss({
      A: [[2, 1], [1, 3]],
      b: [5, 10],
    });

    expect(resultadoGauss.convergio).toBe(true);
    expect(resultadoGauss.resultado[0]).toBeCloseTo(1, 10);
    expect(resultadoGauss.resultado[1]).toBeCloseTo(3, 10);
  });

  testBundle('consume correctamente el bundle CJS', () => {
    expect(existeCjs).toBe(true);
    const modulo = require(archivoCjs);

    expect(typeof modulo.biseccion).toBe('function');
    expect(typeof modulo.gauss).toBe('function');

    const resultadoBiseccion = modulo.biseccion({
      f: (x) => x * x - 4,
      a: 0,
      b: 3,
      tolerancia: 1e-6,
    });

    expect(resultadoBiseccion.convergio).toBe(true);
    expect(resultadoBiseccion.resultado).toBeCloseTo(2, 5);

    const resultadoGauss = modulo.gauss({
      A: [[2, 1], [1, 3]],
      b: [5, 10],
    });

    expect(resultadoGauss.convergio).toBe(true);
    expect(resultadoGauss.resultado[0]).toBeCloseTo(1, 10);
    expect(resultadoGauss.resultado[1]).toBeCloseTo(3, 10);
  });

  testBundle('expone el objeto global ChuspaNumeric en UMD', () => {
    expect(existeUmd).toBe(true);
    const contenidoUmd = readFileSync(
      path.join(distDir, archivoUmd),
      'utf8'
    );

    const contexto = {
      console,
    };

    contexto.global = contexto;
    contexto.self = contexto;
    contexto.window = contexto;

    runInNewContext(contenidoUmd, contexto);

    expect(contexto.ChuspaNumeric).toBeDefined();
    expect(typeof contexto.ChuspaNumeric).toBe('object');
  });
});