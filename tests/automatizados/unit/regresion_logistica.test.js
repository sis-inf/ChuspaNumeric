import {
  sigmoide,
  regresionLogistica,
} from '../../../src/ml/regresion_logistica.js';
import {
  ErrorParametros,
  ErrorTamano,
} from '../../../src/core/errores.js';

describe('sigmoide', () => {
  test('devuelve 0.5 cuando z es 0', () => {
    expect(sigmoide(0)).toBe(0.5);
  });

  test('devuelve un valor mayor que 0.99 para z = 10', () => {
    expect(sigmoide(10)).toBeGreaterThan(0.99);
  });

  test('devuelve un valor menor que 0.01 para z = -10', () => {
    expect(sigmoide(-10)).toBeLessThan(0.01);
  });
});

describe('regresionLogistica', () => {
  const X = [[0], [1], [2], [3], [4], [5]];
  const y = [0, 0, 0, 1, 1, 1];

  describe('entrenamiento y predicciones', () => {
    test('clasifica correctamente observaciones de ambas clases', () => {
      const res = regresionLogistica({ X, y });

      expect(res.resultado.predecir([0])).toBeLessThan(0.5);
      expect(res.resultado.predecir([5])).toBeGreaterThan(0.5);
    });
  });

  describe('validacion de entradas', () => {
    test('lanza ErrorParametros cuando las etiquetas no son binarias', () => {
      expect(() =>
        regresionLogistica({
          X,
          y: [0, 0, 0, 1, 1, 2],
        })
      ).toThrow(ErrorParametros);
    });

    test('lanza ErrorTamano cuando X e y tienen longitudes distintas', () => {
      expect(() =>
        regresionLogistica({
          X,
          y: [0, 0, 0],
        })
      ).toThrow(ErrorTamano);
    });
  });
});