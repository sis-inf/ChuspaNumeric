import { biseccion } from '../../../src/no-lineales/biseccion.js';
import { falsaPosicion } from '../../../src/no-lineales/falsa-posicion.js';
import { gauss } from '../../../src/lineales/gauss.js';
import { gaussJordan } from '../../../src/lineales/gauss-jordan.js';
import { trapecio } from '../../../src/integracion/trapecio.js';
import { simpson13 } from '../../../src/integracion/simpson-13.js';
import { euler } from '../../../src/edo/euler.js';
import { rungeKutta4 } from '../../../src/edo/runge_kutta_4.js';
import { lagrange } from '../../../src/interpolacion/lagrange.js';
import { newtonDD } from '../../../src/interpolacion/newton-dd.js';
import { determinanteSarrus } from '../../../src/matricial/determinante_sarrus.js';
import { regresionLineal } from '../../../src/analisis/ajuste_minimos_cuadrados.js';

const casos = [
  {
    categoria: 'no-lineales',
    metodo: 'biseccion',
    ejecutar: () => biseccion({
      f: (x) => x * x - 2,
      a: 1,
      b: 2,
    }),
  },
  {
    categoria: 'no-lineales',
    metodo: 'falsaPosicion',
    ejecutar: () => falsaPosicion({
      f: (x) => x * x - 2,
      a: 1,
      b: 2,
    }),
  },
  {
    categoria: 'lineales',
    metodo: 'gauss',
    ejecutar: () => gauss({
      A: [[2, 1], [1, 3]],
      b: [3, 4],
    }),
  },
  {
    categoria: 'lineales',
    metodo: 'gaussJordan',
    ejecutar: () => gaussJordan({
      A: [[2, 1], [1, 3]],
      b: [3, 4],
    }),
  },
  {
    categoria: 'integracion',
    metodo: 'trapecio',
    ejecutar: () => trapecio({
      f: (x) => x * x,
      a: 0,
      b: 1,
      n: 10,
    }),
  },
  {
    categoria: 'integracion',
    metodo: 'simpson13',
    ejecutar: () => simpson13({
      f: (x) => x * x,
      a: 0,
      b: 1,
      n: 10,
    }),
  },
  {
    categoria: 'edo',
    metodo: 'euler',
    ejecutar: () => euler({
      f: (x, y) => y,
      x0: 0,
      y0: 1,
      h: 0.1,
      xFinal: 0.2,
    }),
  },
  {
    categoria: 'edo',
    metodo: 'rungeKutta4',
    ejecutar: () => rungeKutta4({
      f: (x, y) => y,
      x0: 0,
      y0: 1,
      h: 0.1,
      xFinal: 0.2,
    }),
  },
  {
    categoria: 'interpolacion',
    metodo: 'lagrange',
    ejecutar: () => lagrange({
      puntos: [[0, 1], [1, 3], [2, 5]],
      x: 0.5,
    }),
  },
  {
    categoria: 'interpolacion',
    metodo: 'newtonDD',
    ejecutar: () => newtonDD({
      puntos: [[0, 1], [1, 3], [2, 5]],
      x: 0.5,
    }),
  },
  {
    categoria: 'matricial',
    metodo: 'determinanteSarrus',
    ejecutar: () => determinanteSarrus([
      [1, 2, 3],
      [0, 1, 4],
      [5, 6, 0],
    ]),
  },
  {
    categoria: 'analisis',
    metodo: 'regresionLineal',
    ejecutar: () => regresionLineal(
      [1, 2, 3],
      [3, 5, 7],
    ),
  },
];

describe('Contrato uniforme global de ChuspaNumeric', () => {
  test('cubre al menos 10 métodos de las siete categorías requeridas', () => {
    const categorias = new Set(casos.map((caso) => caso.categoria));

    expect(casos.length).toBeGreaterThanOrEqual(10);
    expect(categorias).toEqual(new Set([
      'no-lineales',
      'lineales',
      'integracion',
      'edo',
      'interpolacion',
      'matricial',
      'analisis',
    ]));
  });

  test.each(casos)(
    '$categoria: $metodo devuelve el contrato uniforme',
    ({ ejecutar }) => {
      const salida = ejecutar();

      expect(salida).toBeDefined();
      expect(salida).not.toBeNull();
      expect(typeof salida).toBe('object');

      // Campos obligatorios del contrato.
      expect(salida).toHaveProperty('resultado');
      expect(salida).toHaveProperty('iteraciones');
      expect(salida).toHaveProperty('convergio');
      expect(salida).toHaveProperty('mensaje');
      expect(salida).toHaveProperty('meta');

      // resultado admite número, array, objeto o null.
      const resultadoValido =
        salida.resultado === null ||
        typeof salida.resultado === 'number' ||
        Array.isArray(salida.resultado) ||
        (
          typeof salida.resultado === 'object' &&
          !Array.isArray(salida.resultado)
        );

      expect(resultadoValido).toBe(true);

      expect(Array.isArray(salida.iteraciones)).toBe(true);
      expect(typeof salida.convergio).toBe('boolean');
      expect(typeof salida.mensaje).toBe('string');

      // Metadatos normalizados.
      expect(salida.meta).not.toBeNull();
      expect(typeof salida.meta).toBe('object');
      expect(Array.isArray(salida.meta)).toBe(false);

      expect(typeof salida.meta.metodo).toBe('string');
      expect(salida.meta.metodo.trim().length).toBeGreaterThan(0);

      expect(typeof salida.meta.tiempo_ms).toBe('number');
      expect(Number.isFinite(salida.meta.tiempo_ms)).toBe(true);
      expect(salida.meta.tiempo_ms).toBeGreaterThanOrEqual(0);
    },
  );
});