import { describe, expect, it } from '@jest/globals';
import { calcularErrorRelativo, redondear } from '../../../src/utils/math.js';

describe('utils/math', () => {
  describe('calcularErrorRelativo', () => {
    it('calcula el error relativo porcentual con los ejemplos del JSDoc', () => {
      expect(calcularErrorRelativo(12, 10)).toBe(20);
      expect(calcularErrorRelativo(10, 0)).toBe(0);
    });

    it('devuelve el valor absoluto cuando el valor actual es menor que el anterior', () => {
      expect(calcularErrorRelativo(8, 10)).toBe(20);
    });
  });

  describe('redondear', () => {
    it('redondea a la cantidad de decimales indicada', () => {
      expect(redondear(3.14159, 2)).toBe(3.14);
      expect(redondear(5.678, 1)).toBe(5.7);
      expect(redondear(-2.5, 0)).toBe(Math.round(-2.5));
    });
  });
});
