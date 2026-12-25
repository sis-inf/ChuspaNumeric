import { descensoGradiente } from '../../../src/ml/descenso_gradiente.js';
import { ErrorDivergencia, ErrorParametros, ErrorTamano } from '../../../src/core/errores.js';

describe('descensoGradiente', () => {
  // f(x) = (x − 3)², con mínimo exacto en x = 3 y valor 0.
  const escalar = {
    f: (x) => (x - 3) ** 2,
    grad: (x) => 2 * (x - 3),
    x0: 0,
    tasaAprendizaje: 0.1,
  };

  // f(x, y) = x² + y², con mínimo exacto en (0, 0) y valor 0.
  const vectorial = {
    f: ([x, y]) => x * x + y * y,
    grad: ([x, y]) => [2 * x, 2 * y],
    x0: [1, -2],
    tasaAprendizaje: 0.1,
  };

  describe('mínimos conocidos', () => {
    test('converge al mínimo de (x − 3)² desde x0 = 0', () => {
      const res = descensoGradiente(escalar);

      expect(res.convergio).toBe(true);
      expect(res.resultado.x).toBeCloseTo(3, 4);
      expect(res.resultado.valor).toBeCloseTo(0, 8);
    });

    test('converge al mínimo de x² + y² desde x0 = [1, −2]', () => {
      const res = descensoGradiente(vectorial);

      expect(res.convergio).toBe(true);
      expect(res.resultado.x).toHaveLength(2);
      expect(res.resultado.x[0]).toBeCloseTo(0, 4);
      expect(res.resultado.x[1]).toBeCloseTo(0, 4);
      expect(res.resultado.valor).toBeCloseTo(0, 8);
    });
  });

  test('no converge cuando se agota maxIter', () => {
    const res = descensoGradiente({ ...escalar, maxIter: 2 });

    expect(res.convergio).toBe(false);
    expect(res.iteraciones).toHaveLength(2);
    // Cada paso es x ← x − 0.1 · 2(x − 3): 0 → 0.6 → 1.08.
    expect(res.resultado.x).toBeCloseTo(1.08, 10);
  });

  describe('validación de entradas', () => {
    test('lanza ErrorParametros cuando f no es una función', () => {
      expect(() => descensoGradiente({ ...escalar, f: null })).toThrow(ErrorParametros);
    });

    test('lanza ErrorParametros cuando grad no es una función', () => {
      expect(() => descensoGradiente({ ...escalar, grad: 5 })).toThrow(ErrorParametros);
    });

    test.each([0, -0.1])('lanza ErrorParametros con tasaAprendizaje = %p', (tasaAprendizaje) => {
      expect(() => descensoGradiente({ ...escalar, tasaAprendizaje })).toThrow(ErrorParametros);
    });

    test('lanza ErrorTamano cuando el gradiente no tiene la dimensión de x0', () => {
      expect(() => descensoGradiente({ ...vectorial, grad: ([x]) => [2 * x] })).toThrow(
        ErrorTamano
      );
    });

    test('lanza ErrorDivergencia cuando f no devuelve un número finito', () => {
      expect(() => descensoGradiente({ ...escalar, f: () => Infinity })).toThrow(ErrorDivergencia);
    });
  });
});
