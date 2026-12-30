import { lagrange } from '../../../src/interpolacion/lagrange.js';
import { newtonDD } from '../../../src/interpolacion/newton-dd.js';
import { lagrangeBaricentrica } from '../../../src/interpolacion/lagrange_barycentrica.js';
import { splines } from '../../../src/interpolacion/splines.js';
import { linearInterpolation } from '../../../src/interpolacion/linear.js';
import { ErrorNumerico, ErrorParametros } from '../../../src/core/errores.js';

describe('Interpolación de Lagrange', () => {
  test('reproduce exactamente un punto de interpolación', () => {
    const puntos = [
      [0, 1],
      [1, 3],
      [2, 5]
    ];

    const res = lagrange({ puntos, x: 1 });

    expect(res.resultado).toBeCloseTo(3, 10);
    expect(res.convergio).toBe(true);
  });

  test('evalúa correctamente una parábola', () => {
    const puntos = [
      [0, 0],
      [1, 1],
      [2, 4]
    ];

    const res = lagrange({ puntos, x: 3 });

    expect(res.resultado).toBeCloseTo(9, 10);
  });

  test('lanza error con menos de dos puntos', () => {
    expect(() =>
      lagrange({
        puntos: [[0, 1]],
        x: 0
      })
    ).toThrow();
  });
});

describe('Interpolación de Newton DD', () => {
  test('reproduce exactamente un punto de interpolación', () => {
    const puntos = [
      [0, 1],
      [1, 3],
      [2, 5]
    ];

    const res = newtonDD({ puntos, x: 2 });

    expect(res.resultado).toBeCloseTo(5, 10);
    expect(res.convergio).toBe(true);
  });

  test('evalúa correctamente una parábola', () => {
    const puntos = [
      [0, 0],
      [1, 1],
      [2, 4]
    ];

    const res = newtonDD({ puntos, x: 3 });

    expect(res.resultado).toBeCloseTo(9, 10);
  });

  test('lanza error cuando existen x repetidas', () => {
    expect(() =>
      newtonDD({
        puntos: [
          [1, 2],
          [1, 3]
        ],
        x: 1
      })
    ).toThrow();
  });
});

// ---------------------------------------------------------------------------
// Utilidades de las pruebas de precisión y convergencia
// ---------------------------------------------------------------------------

// Puntos de sin(x) con n nodos equiespaciados en [0, π]
const puntosSeno = (n) =>
  Array.from({ length: n }, (_, i) => {
    const xi = (i * Math.PI) / (n - 1);
    return [xi, Math.sin(xi)];
  });

// Función de Runge y sus puntos equiespaciados en [-1, 1]
const runge = (x) => 1 / (1 + 25 * x * x);
const puntosRunge = (n) =>
  Array.from({ length: n }, (_, i) => {
    const xi = -1 + (2 * i) / (n - 1);
    return [xi, runge(xi)];
  });

const errorAbsoluto = (metodo, puntos, x, real) =>
  Math.abs(metodo({ puntos, x }).resultado - real);

describe('Precisión: reproducción exacta de polinomios', () => {
  const p = (x) => 2 * x ** 3 - x ** 2 + 3 * x - 5;
  const nodos = [-1, 0, 1, 2];
  const puntos = nodos.map((xi) => [xi, p(xi)]);
  const valores = nodos.map(p);

  test.each([0.5, 3, -2.5])(
    'los tres métodos reproducen un cúbico con 4 nodos en x = %p',
    (x) => {
      const esperado = p(x);

      expect(lagrange({ puntos, x }).resultado).toBeCloseTo(esperado, 10);
      expect(newtonDD({ puntos, x }).resultado).toBeCloseTo(esperado, 10);
      expect(
        lagrangeBaricentrica({ nodos, valores, x }).resultado
      ).toBeCloseTo(esperado, 10);
    }
  );

  test('el error relativo con una parábola es menor que 1e-12', () => {
    const parabola = [
      [0, 1],
      [1, 2],
      [2, 5]
    ]; // y = x² + 1
    const real = 2.5 ** 2 + 1;

    for (const metodo of [lagrange, newtonDD]) {
      const { resultado } = metodo({ puntos: parabola, x: 2.5 });
      expect(Math.abs(resultado - real) / Math.abs(real)).toBeLessThan(1e-12);
    }
  });

  test('Lagrange y Newton DD coinciden entre sí con tolerancia estricta', () => {
    const pts = puntosSeno(7);
    const x = 1.234;

    const a = lagrange({ puntos: pts, x }).resultado;
    const b = newtonDD({ puntos: pts, x }).resultado;

    expect(Math.abs(a - b)).toBeLessThan(1e-10);
  });

  test('newtonDD: evaluar(x) coincide con resultado y es exacto en los nodos', () => {
    const pts = [
      [0, 1],
      [1, 3],
      [2, 5]
    ];
    const res = newtonDD({ puntos: pts, x: 1.5 });

    expect(res.evaluar(1.5)).toBeCloseTo(res.resultado, 12);
    expect(res.evaluar(2)).toBe(5);
  });
});

describe('Convergencia: el error baja al refinar el mallado', () => {
  const x = 1; // no coincide con ningún nodo de las mallas usadas
  const real = Math.sin(x);

  test.each([
    ['lagrange', lagrange],
    ['newtonDD', newtonDD]
  ])('%s: con más nodos el error de sin(x) disminuye', (_nombre, metodo) => {
    const error3 = errorAbsoluto(metodo, puntosSeno(3), x, real);
    const error9 = errorAbsoluto(metodo, puntosSeno(9), x, real);

    expect(error3).toBeGreaterThan(1e-3);
    expect(error9).toBeLessThan(1e-5);
    expect(error9).toBeLessThan(error3);
  });

  test('splines: el error de sin(x) con 17 nodos es menor que con 5', () => {
    const error5 = Math.abs(
      splines({ puntos: puntosSeno(5), x }).resultado - real
    );
    const error17 = Math.abs(
      splines({ puntos: puntosSeno(17), x }).resultado - real
    );

    expect(error17).toBeLessThan(1e-4);
    expect(error17).toBeLessThan(error5);
  });

  test.each([0, 1, 2, 3, 4])(
    'splines pasan por el nodo %p de sin(x) con 5 nodos',
    (i) => {
      const pts = puntosSeno(5);
      const res = splines({ puntos: pts, x: pts[i][0] });

      expect(res.resultado).toBeCloseTo(pts[i][1], 10);
      expect(res.convergio).toBe(true);
    }
  );

  test.each([0.5, 0.25, 0.125])(
    'interpolación lineal: error en el punto medio = h²/4 con h = %p',
    (h) => {
      // f(x) = x², recta entre (0, 0) y (h, h²), evaluada en h/2
      const aproximado = linearInterpolation(0, 0, h, h * h, h / 2).resultado;
      const error = Math.abs(aproximado - (h / 2) ** 2);

      expect(error).toBeCloseTo((h * h) / 4, 12);
    }
  );

  test('interpolación lineal: al dividir h a la mitad el error se divide por 4', () => {
    const errorPaso = (h) =>
      Math.abs(linearInterpolation(0, 0, h, h * h, h / 2).resultado - (h / 2) ** 2);

    expect(errorPaso(0.5) / errorPaso(0.25)).toBeCloseTo(4, 8);
    expect(errorPaso(0.25) / errorPaso(0.125)).toBeCloseTo(4, 8);
  });
});

describe('Divergencia: fenómeno de Runge con nodos equiespaciados', () => {
  test('el error cerca del borde crece al aumentar el número de nodos', () => {
    const x = 0.95;
    const real = runge(x);

    const error11 = errorAbsoluto(newtonDD, puntosRunge(11), x, real);
    const error21 = errorAbsoluto(newtonDD, puntosRunge(21), x, real);

    expect(error21).toBeGreaterThan(error11);
    expect(error21).toBeGreaterThan(1);
  });
});

describe('Detección de entradas inválidas y valores no finitos', () => {
  const puntosOk = [
    [0, 0],
    [1, 1],
    [2, 4]
  ];

  test('lagrange rechaza ordenadas NaN con ErrorParametros', () => {
    expect(() =>
      lagrange({
        puntos: [
          [0, NaN],
          [1, 1]
        ],
        x: 0.5
      })
    ).toThrow(ErrorParametros);
  });

  test('lagrange rechaza x infinito con ErrorParametros', () => {
    expect(() => lagrange({ puntos: puntosOk, x: Infinity })).toThrow(
      ErrorParametros
    );
  });

  test('lagrange lanza ErrorNumerico si la diferencia x - xj no es finita', () => {
    expect(() =>
      lagrange({
        puntos: [
          [-1e308, 1],
          [0, 2]
        ],
        x: 1e308
      })
    ).toThrow(ErrorNumerico);
  });

  test('newtonDD lanza ErrorParametros si una diferencia dividida desborda', () => {
    expect(() =>
      newtonDD({
        puntos: [
          [0, 1e308],
          [1, -1e308]
        ],
        x: 0.5
      })
    ).toThrow(ErrorParametros);
  });

  test('newtonDD avisa de la extrapolación en warnings', () => {
    const fuera = newtonDD({ puntos: puntosOk, x: 5 });
    const dentro = newtonDD({ puntos: puntosOk, x: 1.5 });

    expect(fuera.convergio).toBe(true);
    expect(fuera.warnings).toHaveLength(1);
    expect(dentro.warnings).toBeUndefined();
  });

  test('lagrangeBaricentrica rechaza longitudes distintas y nodos repetidos', () => {
    expect(() =>
      lagrangeBaricentrica({ nodos: [0, 1], valores: [1], x: 0.5 })
    ).toThrow(ErrorParametros);

    expect(() =>
      lagrangeBaricentrica({ nodos: [1, 1], valores: [1, 2], x: 0.5 })
    ).toThrow(ErrorParametros);
  });

  test('splines rechaza x fuera del rango, abscisas no crecientes y pocos puntos', () => {
    expect(() => splines({ puntos: puntosOk, x: 5 })).toThrow(ErrorParametros);

    expect(() =>
      splines({
        puntos: [
          [0, 0],
          [2, 1],
          [1, 4]
        ],
        x: 1.5
      })
    ).toThrow(ErrorParametros);

    expect(() =>
      splines({
        puntos: [
          [0, 0],
          [1, 1]
        ],
        x: 0.5
      })
    ).toThrow(ErrorParametros);
  });

  test('interpolación lineal rechaza x fuera del rango y abscisas repetidas', () => {
    expect(() =>
      linearInterpolation(
        [
          [0, 0],
          [1, 1]
        ],
        2
      )
    ).toThrow(ErrorParametros);

    expect(() => linearInterpolation(1, 0, 1, 5, 1)).toThrow(ErrorParametros);
  });
});
