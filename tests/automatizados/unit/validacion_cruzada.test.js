import {
  calcularMetricasRegresion,
  generarFolds,
} from '../../../src/ml/validacion_cruzada.js';
import { ErrorParametros } from '../../../src/core/errores.js';

describe('calcularMetricasRegresion', () => {
  describe('cálculo de métricas', () => {
    test('calcula MSE, MAE, RMSE y R² para una predicción conocida', () => {
      const yReal = [1, 2, 3];
      const yPred = [1, 2, 4];

      const resultado = calcularMetricasRegresion(yReal, yPred);

      expect(resultado.mse).toBeCloseTo(1 / 3, 12);
      expect(resultado.mae).toBeCloseTo(1 / 3, 12);
      expect(resultado.rmse).toBeCloseTo(Math.sqrt(1 / 3), 12);
      expect(resultado.r2).toBeCloseTo(0.5, 12);
    });

    test('devuelve métricas perfectas cuando las predicciones coinciden con los valores reales', () => {
      const valores = [1, 2, 3];

      const resultado = calcularMetricasRegresion(valores, valores);

      expect(resultado.mse).toBe(0);
      expect(resultado.mae).toBe(0);
      expect(resultado.rmse).toBe(0);
      expect(resultado.r2).toBe(1);
    });
  });

  describe('validación de entradas', () => {
    test.each([
      ['yReal vacío', [], [1, 2]],
      ['yPred vacío', [1, 2], []],
      ['yReal que no es un arreglo', 'datos', [1, 2]],
      ['yPred que no es un arreglo', [1, 2], 'datos'],
      ['longitudes diferentes', [1, 2, 3], [1, 2]],
      ['yReal con NaN', [1, NaN], [1, 2]],
      ['yPred con Infinity', [1, 2], [1, Infinity]],
      ['yReal con valores no numéricos', [1, '2'], [1, 2]],
    ])('rechaza %s', (_caso, yReal, yPred) => {
      expect(() => calcularMetricasRegresion(yReal, yPred)).toThrow(
        ErrorParametros
      );
    });
  });
});

describe('generarFolds', () => {
  test('divide cinco elementos en dos bloques de prueba [0, 1, 2] y [3, 4]', () => {
    const folds = generarFolds(5, 2);

    expect(folds).toHaveLength(2);
    expect(folds[0].prueba).toEqual([0, 1, 2]);
    expect(folds[1].prueba).toEqual([3, 4]);
  });

  test('genera bloques de entrenamiento que son complementos de los bloques de prueba', () => {
    const n = 5;
    const folds = generarFolds(n, 2);

    expect(folds[0].entrenamiento).toEqual([3, 4]);
    expect(folds[1].entrenamiento).toEqual([0, 1, 2]);

    for (const fold of folds) {
      const indices = [...fold.entrenamiento, ...fold.prueba].sort(
        (a, b) => a - b
      );

      expect(indices).toEqual([0, 1, 2, 3, 4]);
      expect(fold.entrenamiento).toHaveLength(n - fold.prueba.length);
    }
  });

  test('todos los bloques de prueba son disjuntos y cubren los índices', () => {
    const n = 7;
    const folds = generarFolds(n, 3);
    const indicesPrueba = folds.flatMap((fold) => fold.prueba);

    expect(indicesPrueba).toHaveLength(n);
    expect([...indicesPrueba].sort((a, b) => a - b)).toEqual([
      0, 1, 2, 3, 4, 5, 6,
    ]);
  });

  test.each([
    ['k igual a 1', 5, 1],
    ['k mayor que n', 5, 6],
    ['n no entero', 5.5, 2],
    ['k no entero', 5, 2.5],
    ['n igual a cero', 0, 2],
    ['n negativo', -5, 2],
  ])('rechaza %s', (_caso, n, k) => {
    expect(() => generarFolds(n, k)).toThrow(ErrorParametros);
  });
});
