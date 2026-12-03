import { biseccion } from '../../../src/no-lineales/biseccion.js';
import { gauss } from '../../../src/lineales/gauss.js';

import { exportarCSV } from '../../../src/io/exportar_csv.js';
import { exportarJSON } from '../../../src/io/exportar_json.js';
import { exportarMarkdown } from '../../../src/io/exportar_markdown.js';

describe('Integración de exportadores con resultados numéricos', () => {
  const resultadoBiseccion = biseccion({
    f: (x) => x * x - 4,
    a: 0,
    b: 3,
    tolerancia: 1e-6,
  });

  const resultadoGauss = gauss({
    A: [
      [2, 1],
      [1, 3],
    ],
    b: [5, 10],
  });

  describe('exportarCSV', () => {
    test('exporta las iteraciones reales de bisección con encabezados y filas', () => {
      const csv = exportarCSV(resultadoBiseccion.iteraciones);
      const filas = csv.split('\n');

      expect(filas[0]).toBe('n,a,b,c,fa,fb,fc,error');
      expect(filas).toHaveLength(resultadoBiseccion.iteraciones.length + 1);
      expect(resultadoBiseccion.iteraciones.length).toBeGreaterThan(1);
    });

    test('exporta las iteraciones reales de Gauss', () => {
      const csv = exportarCSV(resultadoGauss.iteraciones);
      const filas = csv.split('\n');

      expect(filas[0]).toContain('n,paso,descripcion');
      expect(filas).toHaveLength(resultadoGauss.iteraciones.length + 1);
      expect(resultadoGauss.iteraciones.length).toBeGreaterThan(1);
    });

    test('devuelve una cadena vacía cuando no hay iteraciones', () => {
      expect(exportarCSV([])).toBe('');
    });

    test('devuelve una cadena vacía para una entrada inválida', () => {
      expect(exportarCSV(null)).toBe('');
      expect(exportarCSV('texto')).toBe('');
    });
  });

  describe('exportarJSON', () => {
    test('genera JSON válido a partir del resultado de bisección', () => {
      const exportacion = exportarJSON(resultadoBiseccion.resultado, {
        metodo: resultadoBiseccion.meta.metodo,
        parametros: resultadoBiseccion.meta.parametros,
        iteraciones: resultadoBiseccion.iteraciones,
      });

      const json = JSON.parse(JSON.stringify(exportacion));

      expect(json.resultado).toBeCloseTo(2, 5);
      expect(json.metodo).toBe(resultadoBiseccion.meta.metodo);
      expect(json.iteraciones).toHaveLength(resultadoBiseccion.iteraciones.length);
      expect(json.timestamp).toBeDefined();
    });

    test('genera JSON válido a partir del resultado de Gauss', () => {
      const exportacion = exportarJSON(resultadoGauss.resultado, {
        metodo: resultadoGauss.meta.metodo,
        parametros: resultadoGauss.meta.parametros,
        iteraciones: resultadoGauss.iteraciones,
      });

      const json = JSON.parse(JSON.stringify(exportacion));

      expect(json.resultado).toEqual([1, 3]);
      expect(json.iteraciones).toHaveLength(resultadoGauss.iteraciones.length);
    });

    test('conserva una lista de iteraciones vacía', () => {
      const exportacion = exportarJSON(resultadoBiseccion.resultado, {
        iteraciones: [],
      });

      const json = JSON.parse(JSON.stringify(exportacion));

      expect(json.iteraciones).toEqual([]);
    });

    test('permite serializar un resultado nulo', () => {
      const exportacion = exportarJSON(null);
      const json = JSON.parse(JSON.stringify(exportacion));

      expect(json.resultado).toBeNull();
    });
  });

  describe('exportarMarkdown', () => {
    test('genera una tabla Markdown con las iteraciones de bisección', () => {
      const markdown = exportarMarkdown(resultadoBiseccion);

      expect(markdown).toContain('## Tabla de iteraciones');
      expect(markdown).toContain('| n | a | b | c | fa | fb | fc | error |');
      expect(markdown).toContain('| --- |');
      expect(resultadoBiseccion.iteraciones.length).toBeGreaterThan(1);
    });

    test('genera una tabla Markdown con las iteraciones de Gauss', () => {
      const markdown = exportarMarkdown(resultadoGauss);

      expect(markdown).toContain('## Tabla de iteraciones');
      expect(markdown).toContain('| n | paso | descripcion |');
      expect(resultadoGauss.iteraciones.length).toBeGreaterThan(1);
    });

    test('indica cuando no existen iteraciones', () => {
      const resultadoSinIteraciones = {
        ...resultadoBiseccion,
        iteraciones: [],
      };

      const markdown = exportarMarkdown(resultadoSinIteraciones);

      expect(markdown).toContain('_No hay iteraciones registradas._');
    });

    test('rechaza resultados inválidos', () => {
      expect(() => exportarMarkdown(null)).toThrow(
        'exportarMarkdown: resultado debe ser un objeto válido de ChuspaNumeric.'
      );

      expect(() => exportarMarkdown('texto')).toThrow(
        'exportarMarkdown: resultado debe ser un objeto válido de ChuspaNumeric.'
      );
    });
  });
});