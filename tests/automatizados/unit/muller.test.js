import { muller } from '../../../src/no-lineales/muller.js';
import {
  ErrorConvergencia,
  ErrorDivergencia,
  ErrorDominio,
  ErrorParametros,
} from '../../../src/core/errores.js';

const f = (x) => x * x - 4;
const TOL = 1e-8;

describe('muller', () => {
  test.each([
    [0, 1, 3],
    [-1, 0, 1],
    [3, 4, 5],
  ])('converge a una raíz de x^2 - 4 con x0=%p, x1=%p, x2=%p', (x0, x1, x2) => {
    const r = muller({ f, x0, x1, x2, tolerancia: TOL });

    expect(r.convergio).toBe(true);
    expect(Math.abs(Math.abs(r.resultado) - 2)).toBeLessThan(1e-6);
  });

  test('el error final está por debajo de la tolerancia', () => {
    const r = muller({ f, x0: 0, x1: 1, x2: 3, tolerancia: TOL });
    const ultima = r.iteraciones[r.iteraciones.length - 1];

    expect(r.convergio).toBe(true);
    expect(ultima.error).toBeLessThan(TOL);
  });

  test('lanza ErrorParametros si x0 === x1', () => {
    expect(() => muller({ f, x0: 1, x1: 1, x2: 3 })).toThrow(ErrorParametros);
  });

  test('lanza ErrorParametros si f no es función', () => {
    expect(() => muller({ f: 'no soy funcion', x0: 0, x1: 1, x2: 3 })).toThrow(ErrorParametros);
  });
});

// ---------------------------------------------------------------------------
// Tolerancias, tamanos de paso, orden de convergencia y errores relativos
// ---------------------------------------------------------------------------

const RAIZ_COS = 0.7390851332151607; // cos(x) = x
const casos = [
  ['cos(x) - x', (x) => Math.cos(x) - x, RAIZ_COS, [0, 0.5, 1]],
  ['exp(x) - 3', (x) => Math.exp(x) - 3, Math.log(3), [0, 0.5, 2]],
  ['x^3 - 2', (x) => x ** 3 - 2, Math.cbrt(2), [0, 1, 3]],
  ['x^5 - x - 1', (x) => x ** 5 - x - 1, 1.1673039782614187, [0, 1, 2]],
];

// Errores reales |x_n - raiz| de cada iteracion mientras sean medibles en doble precision.
function erroresReales(resultado, raiz) {
  return resultado.iteraciones
    .map((it) => Math.abs(it.xNuevo - raiz))
    .filter((error) => error > 1e-14);
}

// Orden observado p_k = ln(e_k / e_{k-1}) / ln(e_{k-1} / e_{k-2}).
function ordenesObservados(errores) {
  const ordenes = [];
  for (let k = 2; k < errores.length; k += 1) {
    ordenes.push(Math.log(errores[k] / errores[k - 1]) / Math.log(errores[k - 1] / errores[k - 2]));
  }
  return ordenes;
}

describe('muller - diferentes tolerancias', () => {
  describe.each(casos)('f(x) = %s', (_nombre, fn, raiz, [x0, x1, x2]) => {
    test.each([1e-2, 1e-4, 1e-6, 1e-8, 1e-10, 1e-12])(
      'con tolerancia %p el error real y el error relativo quedan por debajo de ella',
      (tolerancia) => {
        const r = muller({ f: fn, x0, x1, x2, tolerancia });
        const ultima = r.iteraciones[r.iteraciones.length - 1];

        expect(r.convergio).toBe(true);
        expect(ultima.error).toBeLessThan(tolerancia);
        expect(Math.abs(r.resultado - raiz)).toBeLessThan(tolerancia);
        expect(Math.abs(r.resultado - raiz) / Math.abs(raiz)).toBeLessThan(tolerancia);
      },
    );

    test('una tolerancia mas estricta nunca necesita menos iteraciones', () => {
      const tolerancias = [1e-2, 1e-4, 1e-6, 1e-8, 1e-10, 1e-12];
      const conteos = tolerancias.map(
        (tolerancia) => muller({ f: fn, x0, x1, x2, tolerancia }).iteraciones.length,
      );

      for (let i = 0; i < conteos.length - 1; i += 1) {
        expect(conteos[i + 1]).toBeGreaterThanOrEqual(conteos[i]);
      }
    });
  });

  test('con la tolerancia por defecto (1e-6) converge y reporta los parametros usados', () => {
    const r = muller({ f: (x) => Math.exp(x) - 3, x0: 0, x1: 0.5, x2: 2 });

    expect(r.convergio).toBe(true);
    expect(r.meta.parametros).toEqual({ x0: 0, x1: 0.5, x2: 2, tolerancia: 1e-6, maxIter: 100 });
    expect(Math.abs(r.resultado - Math.log(3))).toBeLessThan(1e-6);
  });

  test('una tolerancia 1e-12 llega al limite de la precision de maquina', () => {
    const r = muller({ f: (x) => Math.exp(x) - 3, x0: 0, x1: 0.5, x2: 2, tolerancia: 1e-12 });

    expect(Math.abs(r.resultado - Math.log(3))).toBeLessThan(1e-15);
  });
});

describe('muller - tamanos de paso entre los puntos iniciales', () => {
  test.each([1, 0.5, 0.1, 0.01, 1e-3, 1e-4, 1e-5])(
    'converge a ln(3) con puntos iniciales separados por h = %p',
    (h) => {
      const r = muller({ f: (x) => Math.exp(x) - 3, x0: 0, x1: h, x2: 2 * h, tolerancia: 1e-10 });

      expect(r.convergio).toBe(true);
      expect(Math.abs(r.resultado - Math.log(3))).toBeLessThan(1e-10);
      expect(r.iteraciones.length).toBeLessThanOrEqual(20);
    },
  );

  test('puntos iniciales muy juntos requieren mas iteraciones que puntos separados', () => {
    const f = (x) => x ** 3 - 2;
    const separados = muller({ f, x0: 0, x1: 1, x2: 2, tolerancia: 1e-10 });
    const juntos = muller({ f, x0: 0, x1: 1e-5, x2: 2e-5, tolerancia: 1e-10 });

    expect(juntos.iteraciones.length).toBeGreaterThan(separados.iteraciones.length);
    expect(Math.abs(juntos.resultado - Math.cbrt(2))).toBeLessThan(1e-10);
  });

  test('converge aunque los puntos iniciales esten muy lejos de la raiz', () => {
    const f = (x) => Math.cos(x) - x;

    [
      [-100, 0, 100],
      [1e6, 2e6, 3e6],
    ].forEach(([x0, x1, x2]) => {
      const r = muller({ f, x0, x1, x2, tolerancia: 1e-12 });
      expect(Math.abs(r.resultado - RAIZ_COS)).toBeLessThan(1e-12);
    });
  });

  test('el resultado no depende del orden en que se dan los tres puntos iniciales', () => {
    const f = (x) => Math.cos(x) - x;
    const permutaciones = [
      [0, 0.5, 1],
      [0, 1, 0.5],
      [0.5, 0, 1],
      [0.5, 1, 0],
      [1, 0, 0.5],
      [1, 0.5, 0],
    ];

    permutaciones.forEach(([x0, x1, x2]) => {
      const r = muller({ f, x0, x1, x2, tolerancia: 1e-12 });
      expect(Math.abs(r.resultado - RAIZ_COS)).toBeLessThan(1e-12);
    });
  });

  test('una funcion cuadratica se resuelve exactamente en a lo sumo 2 iteraciones', () => {
    [
      [0, 1, 3],
      [3, 1, 0],
      [1, 0, 3],
    ].forEach(([x0, x1, x2]) => {
      const r = muller({ f: (x) => x * x - 4, x0, x1, x2, tolerancia: 1e-12 });

      expect(r.iteraciones.length).toBeLessThanOrEqual(2);
      expect(r.resultado).toBeCloseTo(2, 12);
    });
  });
});

describe('muller - orden de convergencia', () => {
  test('el orden observado es superlineal (aprox. 1.84) en exp(x) - 3', () => {
    const r = muller({
      f: (x) => Math.exp(x) - 3,
      x0: 0,
      x1: 0.5,
      x2: 2,
      tolerancia: 1e-15,
      maxIter: 50,
    });
    const ordenes = ordenesObservados(erroresReales(r, Math.log(3)));
    const promedio = ordenes.reduce((suma, p) => suma + p, 0) / ordenes.length;

    expect(ordenes.length).toBeGreaterThanOrEqual(2);
    expect(promedio).toBeGreaterThan(1.5);
    expect(promedio).toBeLessThan(2.5);
  });

  test('el orden observado es superlineal en cos(x) - x', () => {
    const r = muller({
      f: (x) => Math.cos(x) - x,
      x0: 0,
      x1: 0.5,
      x2: 1,
      tolerancia: 1e-15,
      maxIter: 50,
    });
    const ordenes = ordenesObservados(erroresReales(r, RAIZ_COS));

    expect(ordenes.length).toBeGreaterThanOrEqual(1);
    ordenes.forEach((p) => {
      expect(p).toBeGreaterThan(1.5);
      expect(p).toBeLessThan(2.2);
    });
  });

  test.each(casos)('f(x) = %s: cada error es menor que el anterior elevado a 1.5', (
    _nombre,
    fn,
    raiz,
    [x0, x1, x2],
  ) => {
    const r = muller({ f: fn, x0, x1, x2, tolerancia: 1e-15, maxIter: 50 });
    const errores = erroresReales(r, raiz);

    // Solo se evalua la zona asintotica (error anterior < 1e-2); antes el metodo aun se acerca.
    for (let k = 1; k < errores.length; k += 1) {
      if (errores[k - 1] < 1e-2) {
        expect(errores[k]).toBeLessThan(errores[k - 1] ** 1.5);
      }
    }
  });

  test('el orden observado no alcanza el orden cubico', () => {
    const r = muller({
      f: (x) => Math.exp(x) - 3,
      x0: 0,
      x1: 0.5,
      x2: 2,
      tolerancia: 1e-15,
      maxIter: 50,
    });
    const ordenes = ordenesObservados(erroresReales(r, Math.log(3)));

    ordenes.forEach((p) => expect(p).toBeLessThan(3));
  });
});

describe('muller - errores relativos con raices de distinta magnitud', () => {
  test.each([1e-3, 1, 1e3, 1e6])(
    'resuelve cos(x / s) = x / s con s = %p con error relativo menor que 1e-12',
    (escala) => {
      const r = muller({
        f: (x) => Math.cos(x / escala) - x / escala,
        x0: 0,
        x1: 0.5 * escala,
        x2: escala,
        tolerancia: 1e-12 * escala,
      });
      const errorRelativo = Math.abs(r.resultado / escala - RAIZ_COS) / RAIZ_COS;

      expect(r.convergio).toBe(true);
      expect(errorRelativo).toBeLessThan(1e-12);
    },
  );

  test('el residuo |f(raiz)| es del orden del redondeo', () => {
    const f = (x) => Math.exp(x) - 3;
    const r = muller({ f, x0: 0, x1: 0.5, x2: 2, tolerancia: 1e-12 });

    expect(Math.abs(f(r.resultado))).toBeLessThan(1e-14);
  });
});

describe('muller - deteccion de no convergencia y divergencia', () => {
  const f = (x) => Math.exp(x) - 3;

  test('maxIter insuficiente lanza ErrorConvergencia', () => {
    const operacion = () => muller({ f, x0: 0, x1: 0.5, x2: 2, tolerancia: 1e-12, maxIter: 2 });

    expect(operacion).toThrow(ErrorConvergencia);
    expect(operacion).toThrow(/no convergió en 2 iteraciones/);
  });

  test('el limite exacto: con maxIter = N iteraciones converge, con N - 1 no', () => {
    const base = { f, x0: 0, x1: 0.5, x2: 2, tolerancia: 1e-12 };
    const necesarias = muller({ ...base, maxIter: 100 }).iteraciones.length;

    expect(muller({ ...base, maxIter: necesarias }).convergio).toBe(true);
    expect(() => muller({ ...base, maxIter: necesarias - 1 })).toThrow(ErrorConvergencia);
  });

  test('una tolerancia inalcanzable (1e-300) se detecta como estancamiento', () => {
    const operacion = () =>
      muller({ f: (x) => x ** 5 - x - 1, x0: 0, x1: 1, x2: 2, tolerancia: 1e-300, maxIter: 60 });

    expect(operacion).toThrow(ErrorConvergencia);
    expect(operacion).toThrow(/se estancó/);
  });

  test.each([
    ['x^2 + 1 (sin raices reales)', (x) => x * x + 1, [0, 1, 2]],
    ['exp(x) (sin raices)', (x) => Math.exp(x), [0, 1, 2]],
    ['x^5 - x - 1 con puntos iniciales muy juntos', (x) => x ** 5 - x - 1, [0, 0.1, 0.2]],
  ])('%s lanza ErrorDominio por discriminante negativo', (_nombre, fn, [x0, x1, x2]) => {
    const operacion = () => muller({ f: fn, x0, x1, x2 });

    expect(operacion).toThrow(ErrorDominio);
    expect(operacion).toThrow(/discriminante negativo/);
  });

  test('una funcion constante lanza ErrorDominio por denominador nulo', () => {
    const operacion = () => muller({ f: () => 1, x0: 0, x1: 1, x2: 2 });

    expect(operacion).toThrow(ErrorDominio);
    expect(operacion).toThrow(/denominador nulo/);
  });

  test('una raiz doble no se resuelve: la parabola pierde la raiz real', () => {
    const operacion = () =>
      muller({ f: (x) => (x - 1) ** 2 * Math.exp(x), x0: 0, x1: 0.5, x2: 2, maxIter: 200 });

    expect(operacion).toThrow(ErrorDominio);
  });

  test('un desbordamiento en la nueva aproximacion lanza ErrorDivergencia', () => {
    const operacion = () =>
      muller({ f: (x) => Math.atan(x) * 1e300, x0: 1, x1: 2, x2: 3 });

    expect(operacion).toThrow(ErrorDivergencia);
    expect(operacion).toThrow(/divergencia numérica/);
  });

  test.each([
    ['NaN', () => NaN, [0, 1, 2]],
    ['Infinity', () => Infinity, [0, 1, 2]],
    ['un valor infinito (1/x en x = 0)', (x) => 1 / x, [-1, 0, 1]],
    ['un desbordamiento (1e308 * (x - 1))', (x) => 1e308 * (x - 1), [0, 2, 3]],
  ])('si f produce %s lanza ErrorParametros', (_nombre, fn, [x0, x1, x2]) => {
    const operacion = () => muller({ f: fn, x0, x1, x2 });

    expect(operacion).toThrow(ErrorParametros);
    expect(operacion).toThrow(/debe ser un número finito/);
  });
});

describe('muller - validacion de parametros', () => {
  const base = { f: (x) => Math.exp(x) - 3, x0: 0, x1: 0.5, x2: 2 };

  test.each([0, -1e-6, NaN, Infinity, '1e-6', null])(
    'una tolerancia invalida (%p) lanza ErrorParametros',
    (tolerancia) => {
      expect(() => muller({ ...base, tolerancia })).toThrow(ErrorParametros);
    },
  );

  test.each([0, -1, 1.5, NaN, '10', Infinity, 2 ** 60])(
    'un maxIter invalido (%p) lanza ErrorParametros',
    (maxIter) => {
      expect(() => muller({ ...base, maxIter })).toThrow(ErrorParametros);
    },
  );

  test.each([
    ['x0', NaN],
    ['x1', Infinity],
    ['x2', '2'],
  ])('un punto inicial invalido (%s = %p) lanza ErrorParametros', (campo, valor) => {
    expect(() => muller({ ...base, [campo]: valor })).toThrow(ErrorParametros);
  });

  test('puntos iniciales repetidos lanzan ErrorParametros', () => {
    expect(() => muller({ ...base, x0: 2 })).toThrow(ErrorParametros);
    expect(() => muller({ ...base, x1: 0 })).toThrow(ErrorParametros);
  });

  test.each([undefined, [], null, 'texto'])(
    'opciones invalidas (%p) lanzan ErrorParametros',
    (opciones) => {
      expect(() => muller(opciones)).toThrow(ErrorParametros);
    },
  );

  test('es determinista: dos ejecuciones iguales producen las mismas iteraciones', () => {
    const a = muller({ ...base, tolerancia: 1e-10 });
    const b = muller({ ...base, tolerancia: 1e-10 });

    expect(a.iteraciones).toEqual(b.iteraciones);
    expect(a.resultado).toBe(b.resultado);
    expect(a.meta.metodo).toBe('Müller');
    expect(typeof a.meta.tiempo_ms).toBe('number');
  });
});
