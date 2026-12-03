import { calcularNumeroCondicion } from '../../../src/matricial/numero_condicion.js';
import { ErrorParametros } from '../../../src/core/errores.js';


describe('calcularNumeroCondicion', () => {

    test('cond(I) = n para la matriz identidad', () => {
        /*
         * Matriz identidad 3x3:
         *
         * | 1 0 0 |
         * | 0 1 0 |
         * | 0 0 1 |
         *
         * I^-1 = I
         *
         * ||I||F = sqrt(3) (tres unos en la diagonal)
         * cond(I) = ||I||F * ||I^-1||F = sqrt(3) * sqrt(3) = 3
         */

        const identidad = [
            [1, 0, 0],
            [0, 1, 0],
            [0, 0, 1]
        ];

        expect(calcularNumeroCondicion(identidad, identidad).resultado)
            .toBeCloseTo(3, 10);
    });


    test('calcula correctamente el número de condición de una matriz diagonal conocida', () => {
        /*
         * Matriz:
         *
         * | 2 0 |
         * | 0 1 |
         *
         * Inversa:
         *
         * | 0.5 0 |
         * | 0   1 |
         *
         * ||A||F = sqrt(2² + 1²) = sqrt(5)
         * ||A^-1||F = sqrt(0.5² + 1²) = sqrt(1.25)
         * cond(A) = sqrt(5) * sqrt(1.25) = sqrt(6.25) = 2.5
         */

        const matriz = [
            [2, 0],
            [0, 1]
        ];

        const inversa = [
            [0.5, 0],
            [0, 1]
        ];

        expect(calcularNumeroCondicion(matriz, inversa).resultado)
            .toBeCloseTo(2.5, 10);
    });


    test('devuelve el resultado estructurado con sus metadatos', () => {
        const identidad = [
            [1, 0],
            [0, 1]
        ];

        const salida = calcularNumeroCondicion(identidad, identidad);

        expect(salida.resultado).toBeCloseTo(2, 10);
        expect(salida.convergio).toBe(true);
        expect(salida.iteraciones).toEqual([]);
        expect(salida.meta.metodo).toBe('numero-condicion');
        expect(salida.meta.parametros).toEqual({ filas: 2, columnas: 2 });
        expect(typeof salida.meta.tiempo_ms).toBe('number');
    });

    test('arroja Error si A no es una matriz', () => {
        const inversa = [
            [1, 0],
            [0, 1]
        ];

        expect(() => calcularNumeroCondicion('no es matriz', inversa))
            .toThrow(ErrorParametros);
    });


    test('arroja Error si inversaA no es una matriz', () => {
        const matriz = [
            [1, 0],
            [0, 1]
        ];

        expect(() => calcularNumeroCondicion(matriz, null))
            .toThrow(ErrorParametros);
    });

});

// ---------------------------------------------------------------------------
// Precisión, escalado, mal condicionamiento y detección de entradas inválidas
// ---------------------------------------------------------------------------

const matrizIdentidad = (n) =>
    Array.from({ length: n }, (_, i) =>
        Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
    );

const matrizDiagonal = (valores) =>
    valores.map((v, i) => valores.map((_, j) => (i === j ? v : 0)));

const errorRelativo = (obtenido, esperado) =>
    Math.abs(obtenido - esperado) / Math.abs(esperado);

describe('calcularNumeroCondicion - precisión con valores analíticos', () => {

    test.each([1, 2, 3, 5, 10])(
        'cond(I) = n para la identidad de orden %p',
        (n) => {
            const I = matrizIdentidad(n);
            const salida = calcularNumeroCondicion(I, I);

            expect(salida.resultado).toBeCloseTo(n, 10);
            expect(salida.convergio).toBe(true);
            expect(salida.iteraciones).toEqual([]);
            expect(salida.meta.parametros).toEqual({ filas: n, columnas: n });
        }
    );

    test.each([1, 2, 3, 4, 5, 6])(
        'matriz diagonal [1, 10^%p]: cond = 10^k + 10^-k con error relativo < 1e-12',
        (k) => {
            const d = 10 ** k;
            const salida = calcularNumeroCondicion(
                matrizDiagonal([1, d]),
                matrizDiagonal([1, 1 / d])
            );

            expect(errorRelativo(salida.resultado, d + 1 / d)).toBeLessThan(1e-12);
        }
    );

    test('matriz simétrica [[2,1],[1,1]]: cond = 7 y cond(A) = cond(A^-1)', () => {
        const A = [[2, 1], [1, 1]];
        const inversa = [[1, -1], [-1, 2]];

        const directo = calcularNumeroCondicion(A, inversa).resultado;
        const intercambiado = calcularNumeroCondicion(inversa, A).resultado;

        expect(directo).toBeCloseTo(7, 12);
        expect(intercambiado).toBe(directo);
    });

    test('con la norma de Frobenius cond(A) >= n', () => {
        const A = [[2, 1], [1, 1]];
        const inversa = [[1, -1], [-1, 2]];

        expect(calcularNumeroCondicion(A, inversa).resultado).toBeGreaterThanOrEqual(2);
    });

    test('matriz de Hilbert 3x3: coincide con el valor calculado a partir de sus normas', () => {
        const H = [
            [1, 1 / 2, 1 / 3],
            [1 / 2, 1 / 3, 1 / 4],
            [1 / 3, 1 / 4, 1 / 5]
        ];
        const inversa = [
            [9, -36, 30],
            [-36, 192, -180],
            [30, -180, 180]
        ];
        // ||H||F^2 = 1 + 2/4 + 3/9 + 2/16 + 1/25 ; ||H^-1||F^2 = 138537
        const esperado = Math.sqrt((1 + 2 / 4 + 3 / 9 + 2 / 16 + 1 / 25) * 138537);

        const { resultado } = calcularNumeroCondicion(H, inversa);

        expect(errorRelativo(resultado, esperado)).toBeLessThan(1e-12);
        expect(resultado).toBeGreaterThan(500);
    });

    test('no modifica las matrices de entrada', () => {
        const A = [[1, 1], [0, 1]];
        const inversa = [[1, -1], [0, 1]];
        const copiaA = JSON.parse(JSON.stringify(A));
        const copiaInversa = JSON.parse(JSON.stringify(inversa));

        calcularNumeroCondicion(A, inversa);

        expect(A).toEqual(copiaA);
        expect(inversa).toEqual(copiaInversa);
    });
});

describe('calcularNumeroCondicion - escalado y mal condicionamiento', () => {

    test.each([1e-6, 1e-3, 0.5, 10, 1e6])(
        'invariancia al escalado: cond(cA, A^-1/c) = 3 con c = %p',
        (c) => {
            const A = [[1, 1], [0, 1]].map((fila) => fila.map((v) => v * c));
            const inversa = [[1, -1], [0, 1]].map((fila) => fila.map((v) => v / c));

            const { resultado } = calcularNumeroCondicion(A, inversa);

            expect(errorRelativo(resultado, 3)).toBeLessThan(1e-12);
        }
    );

    // A = [[1, 1], [1, 1 + e]]  ->  cond_F(A) = ((1 + e)^2 + 3) / e  (≈ 4 / e)
    const condicionMalCondicionada = (e) => {
        const A = [[1, 1], [1, 1 + e]];
        const inversa = [
            [(1 + e) / e, -1 / e],
            [-1 / e, 1 / e]
        ];
        return calcularNumeroCondicion(A, inversa).resultado;
    };

    test.each([1e-1, 1e-2, 1e-3, 1e-4])(
        'matriz casi singular con e = %p: coincide con la fórmula cerrada',
        (e) => {
            const esperado = ((1 + e) ** 2 + 3) / e;

            expect(errorRelativo(condicionMalCondicionada(e), esperado)).toBeLessThan(1e-10);
        }
    );

    test('al dividir e entre 10 el número de condición crece aproximadamente 10 veces', () => {
        for (const e of [1e-1, 1e-2, 1e-3]) {
            const razon = condicionMalCondicionada(e / 10) / condicionMalCondicionada(e);

            expect(razon).toBeGreaterThan(9);
            expect(razon).toBeLessThan(11);
        }
    });
});

describe('calcularNumeroCondicion - detección de entradas inválidas', () => {
    const I2 = [[1, 0], [0, 1]];

    test.each([
        ['NaN en A', [[1, NaN], [0, 1]], I2],
        ['Infinity en A', [[1, Infinity], [0, 1]], I2],
        ['NaN en inversaA', I2, [[NaN, 0], [0, 1]]],
        ['-Infinity en inversaA', I2, [[1, 0], [0, -Infinity]]],
        ['elemento de texto en A', [[1, '2'], [0, 1]], I2],
        ['filas de distinta longitud en inversaA', I2, [[1, 0], [0]]]
    ])('%s lanza ErrorParametros', (_caso, A, inversa) => {
        expect(() => calcularNumeroCondicion(A, inversa)).toThrow(ErrorParametros);
    });

    test('A no cuadrada lanza ErrorParametros', () => {
        expect(() => calcularNumeroCondicion([[1, 2, 3], [4, 5, 6]], I2))
            .toThrow(/cuadrada/);
    });

    test('A e inversaA con dimensiones distintas lanzan ErrorParametros', () => {
        expect(() => calcularNumeroCondicion(I2, matrizIdentidad(3)))
            .toThrow(/mismas dimensiones/);
    });
});
