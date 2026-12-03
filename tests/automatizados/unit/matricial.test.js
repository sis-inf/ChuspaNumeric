import { determinanteSarrus } from '../../../src/matricial/determinante_sarrus.js';
import {
    normaEuclideana,
    normaInfinita,
    normaFrobenius
} from '../../../src/matricial/norma_matriz.js';
import { det3x3 } from '../../../src/lineales/determinant.js';


describe('Funciones matriciales', () => {

    test('determinanteSarrus coincide con det3x3 para una matriz 3x3 conocida', () => {
        /*
         * Matriz:
         *
         * | 1  2  3 |
         * | 0  4  5 |
         * | 1  0  6 |
         *
         * Ambos métodos calculan el mismo determinante:
         *
         * det = 22
         */

        const matriz = [
            [1, 2, 3],
            [0, 4, 5],
            [1, 0, 6]
        ];

        const resultadoSarrus = determinanteSarrus(matriz);
        const resultadoDet3x3 = det3x3(matriz);

        expect(resultadoSarrus.resultado)
            .toBe(resultadoDet3x3.resultado);

        expect(resultadoSarrus.resultado)
            .toBe(22);

        expect(resultadoSarrus.convergio)
            .toBe(true);

        expect(resultadoSarrus.iteraciones)
            .toEqual([]);

        expect(resultadoSarrus.meta.metodo)
            .toBe('sarrus');
    });


    test('normaEuclideana calcula correctamente la norma de un vector', () => {
        /*
         * Vector:
         *
         * v = [3,4]
         *
         * ||v|| = sqrt(3² + 4²)
         * ||v|| = sqrt(9 + 16)
         * ||v|| = 5
         */

        const vector = [3, 4];

        const resultado = normaEuclideana(vector);

        expect(resultado.resultado)
            .toBe(5);

        expect(resultado.convergio)
            .toBe(true);

        expect(resultado.meta.metodo)
            .toBe('norma-euclideana');

        expect(resultado.meta.parametros)
            .toEqual({ longitud: 2 });
    });


    test('normaInfinita calcula correctamente el máximo valor absoluto', () => {
        /*
         * Vector:
         *
         * v = [-3,4,2]
         *
         * ||v||∞ = max(|-3|,|4|,|2|)
         * ||v||∞ = 4
         */

        const vector = [-3, 4, 2];

        const resultado = normaInfinita(vector);

        expect(resultado.resultado)
            .toBe(4);

        expect(resultado.convergio)
            .toBe(true);

        expect(resultado.meta.metodo)
            .toBe('norma-infinita');

        expect(resultado.meta.parametros)
            .toEqual({ longitud: 3 });
    });


    test('normaFrobenius calcula correctamente la norma de una matriz', () => {
        /*
         * Matriz:
         *
         * | 1 2 |
         * | 3 4 |
         *
         * ||A||F = sqrt(1² + 2² + 3² + 4²)
         * ||A||F = sqrt(30)
         */

        const matriz = [
            [1, 2],
            [3, 4]
        ];

        const resultado = normaFrobenius(matriz);

        expect(resultado.resultado)
            .toBeCloseTo(Math.sqrt(30), 10);

        expect(resultado.convergio)
            .toBe(true);

        expect(resultado.meta.metodo)
            .toBe('norma-frobenius');

        expect(resultado.meta.parametros)
            .toEqual({ filas: 2, columnas: 2 });
    });

});

/*
 * Pruebas de precisión, tolerancias, tamaños de paso y detección de entradas
 * inválidas (issue #1627).
 *
 * Los métodos de este archivo son de cálculo directo: no hay un proceso
 * iterativo que converja o diverja. Por eso:
 *  - "convergencia" se interpreta como el error relativo frente a valores
 *    exactos conocidos, con tolerancias cada vez más estrictas;
 *  - "tamaño de paso" se interpreta como el tamaño del vector o de la matriz,
 *    la escala de los datos y el paso h de una diferencia finita;
 *  - "no convergencia o divergencia" se interpreta como el rechazo de entradas
 *    que no permiten un resultado confiable (NaN, Infinity, formas inválidas).
 */

function capturarError(fn) {
    try {
        fn();
    } catch (error) {
        return error;
    }
    return null;
}

describe('determinanteSarrus - precisión y tolerancias', () => {

    test('la matriz identidad y una matriz diagonal dan resultados exactos', () => {
        expect(determinanteSarrus([[1, 0, 0], [0, 1, 0], [0, 0, 1]]).resultado).toBe(1);
        expect(determinanteSarrus([[2, 0, 0], [0, 3, 0], [0, 0, 4]]).resultado).toBe(24);
    });

    test('una matriz singular (una fila es múltiplo de otra) tiene determinante 0', () => {
        const singular = [
            [1, 2, 3],
            [2, 4, 6],
            [7, 8, 9]
        ];

        expect(determinanteSarrus(singular).resultado).toBe(0);
    });

    test('intercambiar dos filas cambia el signo del determinante', () => {
        const A = [[1, 2, 3], [0, 4, 5], [1, 0, 6]];
        const B = [[0, 4, 5], [1, 2, 3], [1, 0, 6]];

        expect(determinanteSarrus(A).resultado).toBe(22);
        expect(determinanteSarrus(B).resultado).toBe(-22);
    });

    test('la matriz transpuesta tiene el mismo determinante', () => {
        const A = [[1, 2, 3], [0, 4, 5], [1, 0, 6]];
        const At = [[1, 0, 1], [2, 4, 0], [3, 5, 6]];

        expect(determinanteSarrus(At).resultado).toBe(determinanteSarrus(A).resultado);
    });

    test('multiplicar una fila por k multiplica el determinante por k', () => {
        const filaTriple = [[3, 6, 9], [0, 4, 5], [1, 0, 6]];

        expect(determinanteSarrus(filaTriple).resultado).toBe(3 * 22);
    });

    test('multiplicar toda la matriz por k multiplica el determinante por k^3', () => {
        const doble = [[2, 4, 6], [0, 8, 10], [2, 0, 12]];

        expect(determinanteSarrus(doble).resultado).toBe(8 * 22);
    });

    test.each([[1e-6], [1e-9], [1e-12]])(
        'con decimales, el error relativo es menor que la tolerancia %s',
        (tolerancia) => {
            // 0.1 * [[1,2,3],[0,4,5],[1,0,6]] => det = 0.1^3 * 22 = 0.022
            const matriz = [
                [0.1, 0.2, 0.3],
                [0, 0.4, 0.5],
                [0.1, 0, 0.6]
            ];
            const esperado = 0.022;
            const calculado = determinanteSarrus(matriz).resultado;
            const errorRelativo = Math.abs(calculado - esperado) / Math.abs(esperado);

            expect(errorRelativo).toBeLessThan(tolerancia);
        }
    );

    test.each([[1e-6], [1e-3], [1], [1e3], [1e6]])(
        'escala %s: det(s*A) = s^3 * det(A) con error relativo menor que 1e-12',
        (s) => {
            const matriz = [
                [1 * s, 2 * s, 3 * s],
                [0 * s, 4 * s, 5 * s],
                [1 * s, 0 * s, 6 * s]
            ];
            const esperado = 22 * s ** 3;
            const calculado = determinanteSarrus(matriz).resultado;

            expect(Math.abs(calculado - esperado) / Math.abs(esperado)).toBeLessThan(1e-12);
        }
    );

    test('una matriz casi singular conserva un determinante pequeño pero distinto de 0', () => {
        // det = epsilon * (1*5 - 2*4) = -3 * epsilon
        const epsilon = 1e-9;
        const casiSingular = [
            [1, 2, 3],
            [4, 5, 6],
            [7, 8, 9 + epsilon]
        ];
        const calculado = determinanteSarrus(casiSingular).resultado;

        expect(calculado).not.toBe(0);
        expect(calculado).toBeCloseTo(-3 * epsilon, 10);
    });

    test.each([
        [[[2, -1, 0], [-1, 2, -1], [0, -1, 2]]],
        [[[4, 3, 2], [1, 5, 7], [9, 8, 6]]],
        [[[0.5, -1.25, 2], [3, 0.75, -4], [1.5, 2.5, -0.5]]]
    ])('coincide con det3x3 en la matriz %j', (matriz) => {
        expect(determinanteSarrus(matriz).resultado)
            .toBeCloseTo(det3x3(matriz).resultado, 10);
    });

});

describe('determinanteSarrus - tamaño de paso h (diferencia finita)', () => {

    // det(diag(1, 1, 1 + h)) = 1 + h, así que d(det)/dh = 1.
    // El error de redondeo de la pendiente es del orden de eps / h.
    test.each([[1e-1], [1e-2], [1e-3], [1e-4]])(
        'h = %s: la pendiente numérica del determinante tiende a 1',
        (h) => {
            const det = (paso) =>
                determinanteSarrus([[1, 0, 0], [0, 1, 0], [0, 0, 1 + paso]]).resultado;
            const pendiente = (det(h) - det(0)) / h;

            expect(Math.abs(pendiente - 1)).toBeLessThan((10 * Number.EPSILON) / h);
        }
    );

    test('al reducir h el determinante se acerca a 1 con error del orden de h', () => {
        const pasos = [1e-1, 1e-2, 1e-3, 1e-4];
        const errores = pasos.map((h) =>
            Math.abs(determinanteSarrus([[1, 0, 0], [0, 1, 0], [0, 0, 1 + h]]).resultado - 1)
        );

        for (let i = 1; i < errores.length; i++) {
            expect(errores[i]).toBeLessThan(errores[i - 1]);
        }
        expect(errores[errores.length - 1]).toBeLessThan(2e-4);
    });

});

describe('determinanteSarrus - detección de entradas inválidas', () => {

    test.each([
        ['null', null],
        ['una cadena', 'abc'],
        ['un número', 5],
        ['una matriz 2x2', [[1, 2], [3, 4]]],
        ['una matriz de 4 filas', [[1, 2, 3], [4, 5, 6], [7, 8, 9], [1, 1, 1]]],
        ['filas que no son arreglos', [1, 2, 3]],
        ['una fila con menos elementos', [[1, 2, 3], [4, 5], [7, 8, 9]]],
        ['una fila con más elementos', [[1, 2, 3], [4, 5, 6, 7], [7, 8, 9]]],
        ['un NaN', [[1, 2, 3], [4, NaN, 6], [7, 8, 9]]],
        ['un Infinity', [[1, 2, 3], [4, Infinity, 6], [7, 8, 9]]],
        ['un -Infinity', [[1, 2, 3], [4, -Infinity, 6], [7, 8, 9]]],
        ['un elemento de texto', [[1, 2, 3], [4, '5', 6], [7, 8, 9]]],
        ['un elemento null', [[1, 2, 3], [4, null, 6], [7, 8, 9]]]
    ])('rechaza %s con ErrorParametros', (_descripcion, entrada) => {
        const error = capturarError(() => determinanteSarrus(entrada));

        expect(error).not.toBeNull();
        expect(error.name).toBe('ErrorParametros');
        expect(error.message).toContain('determinanteSarrus');
    });

});

describe('normas de vectores - precisión, escalas y tamaños', () => {

    test('normaEuclideana da resultados exactos cuando la norma es entera', () => {
        expect(normaEuclideana([1, 2, 2]).resultado).toBe(3);
        expect(normaEuclideana([2, 3, 6]).resultado).toBe(7);
        expect(normaEuclideana([-5]).resultado).toBe(5);
        expect(normaEuclideana([0, 0, 0]).resultado).toBe(0);
    });

    test.each([[1e-100], [1e-50], [1], [1e50], [1e100]])(
        'normaEuclideana de [3, 4] escalado por %s tiene error relativo menor que 1e-12',
        (s) => {
            const calculado = normaEuclideana([3 * s, 4 * s]).resultado;
            const esperado = 5 * s;

            expect(Math.abs(calculado - esperado) / esperado).toBeLessThan(1e-12);
        }
    );

    test('normaEuclideana cumple la homogeneidad: ||k*v|| = |k| * ||v||', () => {
        const v = [1, -2, 3, -4];
        const k = -3.5;
        const kv = v.map((x) => k * x);

        expect(normaEuclideana(kv).resultado)
            .toBeCloseTo(Math.abs(k) * normaEuclideana(v).resultado, 12);
    });

    test('normaEuclideana cumple la desigualdad triangular', () => {
        const u = [1, 2, 3];
        const v = [-4, 5, -6];
        const suma = u.map((x, i) => x + v[i]);

        expect(normaEuclideana(suma).resultado)
            .toBeLessThanOrEqual(normaEuclideana(u).resultado + normaEuclideana(v).resultado);
    });

    test.each([
        [[3, 4]],
        [[-3, 4, 2]],
        [[1, 1, 1, 1]],
        [[0.5, -0.25, 8, 0, -1]]
    ])('para %j se cumple ||v||inf <= ||v||2 <= sqrt(n) * ||v||inf', (v) => {
        const infinita = normaInfinita(v).resultado;
        const euclideana = normaEuclideana(v).resultado;
        const holgura = 1 + 1e-12;

        expect(infinita).toBeLessThanOrEqual(euclideana * holgura);
        expect(euclideana).toBeLessThanOrEqual(Math.sqrt(v.length) * infinita * holgura);
    });

    test('normaInfinita ignora el signo y devuelve el máximo valor absoluto', () => {
        expect(normaInfinita([-7, 3, 5]).resultado).toBe(7);
        expect(normaInfinita([-1e-300, 1e-310]).resultado).toBe(1e-300);
        expect(normaInfinita([0, 0, 0]).resultado).toBe(0);
        expect(normaInfinita([-2.5]).resultado).toBe(2.5);
    });

    test.each([[1], [10], [100], [1000], [10000]])(
        'vector de %i unos: euclideana = sqrt(n) e infinita = 1',
        (n) => {
            const v = new Array(n).fill(1);

            expect(normaEuclideana(v).resultado).toBe(Math.sqrt(n));
            expect(normaInfinita(v).resultado).toBe(1);
            expect(normaEuclideana(v).meta.parametros).toEqual({ longitud: n });
        }
    );

    // El error de la suma ingenua de n términos está acotado por (n + 3) * eps
    // en términos relativos; se verifica con tolerancias que dependen de n.
    test.each([[10], [1e2], [1e3], [1e4], [1e5], [1e6]])(
        'n = %i: el error relativo de ||0.1 * 1|| no supera (n + 3) * eps',
        (n) => {
            const v = new Array(n).fill(0.1);
            const esperado = 0.1 * Math.sqrt(n);
            const calculado = normaEuclideana(v).resultado;
            const errorRelativo = Math.abs(calculado - esperado) / esperado;

            expect(errorRelativo).toBeLessThanOrEqual((n + 3) * Number.EPSILON);
        }
    );

    test('el resultado se mantiene finito con un millón de elementos', () => {
        const v = new Array(1e6).fill(1);
        const resultado = normaEuclideana(v).resultado;

        expect(Number.isFinite(resultado)).toBe(true);
        expect(resultado).toBe(1000);
    });

});

describe('normaFrobenius - precisión, escalas y tamaños', () => {

    test.each([[2], [5], [10], [50]])(
        'la identidad de orden %i tiene norma de Frobenius sqrt(n)',
        (n) => {
            const identidad = Array.from({ length: n }, (_, i) =>
                Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
            );
            const resultado = normaFrobenius(identidad);

            expect(resultado.resultado).toBe(Math.sqrt(n));
            expect(resultado.meta.parametros).toEqual({ filas: n, columnas: n });
        }
    );

    test('una matriz rectangular 2x3 con norma entera da un resultado exacto', () => {
        const resultado = normaFrobenius([[1, 2, 2], [0, 0, 0]]);

        expect(resultado.resultado).toBe(3);
        expect(resultado.meta.parametros).toEqual({ filas: 2, columnas: 3 });
    });

    test('coincide con la norma euclideana de la matriz aplanada', () => {
        const A = [[1.5, -2.25, 3], [0.5, 4, -1], [2, 0, -3.5]];

        expect(normaFrobenius(A).resultado)
            .toBeCloseTo(normaEuclideana(A.flat()).resultado, 12);
    });

    test('la matriz transpuesta tiene la misma norma de Frobenius', () => {
        const A = [[1, -2, 3], [4, 5, -6]];
        const At = [[1, 4], [-2, 5], [3, -6]];

        expect(normaFrobenius(At).resultado).toBeCloseTo(normaFrobenius(A).resultado, 12);
    });

    test.each([[1e-100], [1], [1e100]])(
        'escala %s: ||s*A||F = s * ||A||F con error relativo menor que 1e-12',
        (s) => {
            const A = [[1 * s, 2 * s], [3 * s, 4 * s]];
            const esperado = s * Math.sqrt(30);
            const calculado = normaFrobenius(A).resultado;

            expect(Math.abs(calculado - esperado) / esperado).toBeLessThan(1e-12);
        }
    );

});

describe('normas - contrato de resultado y detección de entradas inválidas', () => {

    test.each([
        ['normaEuclideana', () => normaEuclideana([1, 2, 3])],
        ['normaInfinita', () => normaInfinita([1, 2, 3])],
        ['normaFrobenius', () => normaFrobenius([[1, 2], [3, 4]])]
    ])('%s es de cálculo directo: converge sin iteraciones y con tiempo medido', (_nombre, calcular) => {
        const resultado = calcular();

        expect(resultado.convergio).toBe(true);
        expect(resultado.iteraciones).toEqual([]);
        expect(Number.isFinite(resultado.resultado)).toBe(true);
        expect(typeof resultado.meta.tiempo_ms).toBe('number');
        expect(resultado.meta.tiempo_ms).toBeGreaterThanOrEqual(0);
    });

    describe.each([
        ['normaEuclideana', normaEuclideana],
        ['normaInfinita', normaInfinita]
    ])('%s - vectores inválidos', (nombre, funcion) => {

        test.each([
            ['un vector vacío', []],
            ['null', null],
            ['una cadena', 'abc'],
            ['un número', 7],
            ['un NaN', [1, NaN, 3]],
            ['un Infinity', [1, Infinity, 3]],
            ['un -Infinity', [1, -Infinity, 3]],
            ['un elemento de texto', [1, '2', 3]],
            ['un elemento null', [1, null, 3]]
        ])('rechaza %s con ErrorParametros', (_descripcion, entrada) => {
            const error = capturarError(() => funcion(entrada));

            expect(error).not.toBeNull();
            expect(error.name).toBe('ErrorParametros');
            expect(error.message).toContain(nombre);
        });

    });

    test.each([
        ['una matriz vacía', []],
        ['filas vacías', [[]]],
        ['null', null],
        ['una cadena', 'abc'],
        ['filas de distinta longitud', [[1, 2], [3]]],
        ['un NaN', [[1, NaN], [3, 4]]],
        ['un Infinity', [[1, 2], [Infinity, 4]]],
        ['un elemento de texto', [[1, '2'], [3, 4]]]
    ])('normaFrobenius rechaza %s con ErrorParametros', (_descripcion, entrada) => {
        const error = capturarError(() => normaFrobenius(entrada));

        expect(error).not.toBeNull();
        expect(error.name).toBe('ErrorParametros');
        expect(error.message).toContain('normaFrobenius');
    });

});
