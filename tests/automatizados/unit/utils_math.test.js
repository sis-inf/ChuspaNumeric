import { describe, test, expect } from '@jest/globals';
import { calcularErrorRelativo, redondear } from '../../../src/utils/math.js';

describe('utils/math.js', () => {
  describe('calcularErrorRelativo', () => {
    test('cubre ejemplos del JSDoc y caso de división por cero', () => {
      expect(calcularErrorRelativo(12, 10)).toBe(20);
      expect(calcularErrorRelativo(10, 0)).toBe(0);
    });

    test('calcula el error relativo usando valor absoluto', () => {
      expect(calcularErrorRelativo(8, 10)).toBe(20);
    });
  });

  describe('redondear', () => {
    test('cubre ejemplos del JSDoc', () => {
      expect(redondear(3.14159, 2)).toBe(3.14);
      expect(redondear(5.678, 1)).toBe(5.7);
    });

    test('sigue el comportamiento de Math.round en bordes negativos', () => {
      expect(redondear(-2.5, 0)).toBe(Math.round(-2.5));
    });
  });
});
