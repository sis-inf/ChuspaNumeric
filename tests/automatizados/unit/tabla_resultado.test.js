import { formatearTablaIteraciones } from '../../../src/utils/tabla_resultado.js';

describe('formatearTablaIteraciones', () => {
  const tabla = [
    { i: 1, x: 1.23456789 },
    { i: 2, x: 2 },
  ];

  describe('entradas sin datos', () => {
    test('devuelve cadena vacía para un arreglo vacío', () => {
      expect(formatearTablaIteraciones([])).toBe('');
    });

    test('devuelve cadena vacía para null', () => {
      expect(formatearTablaIteraciones(null)).toBe('');
    });

    test.each([[undefined], ['texto'], [42], [{}]])(
      'devuelve cadena vacía cuando la entrada no es un arreglo (%p)',
      (entrada) => {
        expect(formatearTablaIteraciones(entrada)).toBe('');
      }
    );
  });

  describe('cabecera', () => {
    test('por defecto devuelve 3 líneas y la primera contiene i y x', () => {
      const lineas = formatearTablaIteraciones(tabla).split('\n');

      expect(lineas).toHaveLength(3);
      expect(lineas[0]).toContain('i');
      expect(lineas[0]).toContain('x');
    });

    test('la cabecera lista las columnas en el orden de las claves', () => {
      const [cabecera] = formatearTablaIteraciones(tabla).split('\n');

      expect(cabecera.trim().split(/\s+/)).toEqual(['i', 'x']);
    });

    test('con ancho por defecto cada línea mide 25 caracteres', () => {
      const lineas = formatearTablaIteraciones(tabla).split('\n');

      lineas.forEach((linea) => {
        expect(linea).toHaveLength(25);
      });
    });

    test('con cabecera: false devuelve 2 líneas y ninguna es de encabezado', () => {
      const resultado = formatearTablaIteraciones(tabla, { cabecera: false });
      const lineas = resultado.split('\n');

      expect(lineas).toHaveLength(2);
      expect(lineas[0]).toContain('1.000000');
      expect(resultado).not.toMatch(/[a-z]/i);
    });
  });

  describe('precisión de los números', () => {
    test('por defecto usa 6 decimales', () => {
      const lineas = formatearTablaIteraciones(tabla).split('\n');

      expect(lineas[1]).toMatch(/^\s+1\.000000\s+1\.234568$/);
      expect(lineas[2]).toMatch(/^\s+2\.000000\s+2\.000000$/);
    });

    test('con precision: 2 la segunda línea contiene 1.23 y no 1.234', () => {
      const lineas = formatearTablaIteraciones(tabla, { precision: 2 }).split(
        '\n'
      );

      expect(lineas[1]).toContain('1.23');
      expect(lineas[1]).not.toContain('1.234');
      expect(lineas[2]).toContain('2.00');
    });

    test('con precision: 0 redondea a enteros', () => {
      const lineas = formatearTablaIteraciones([{ x: 2.6 }], {
        precision: 0,
      }).split('\n');

      expect(lineas[1].trim()).toBe('3');
    });

    test('conserva el signo de los números negativos', () => {
      const lineas = formatearTablaIteraciones([{ x: -1.5 }], {
        precision: 2,
      }).split('\n');

      expect(lineas[1].trim()).toBe('-1.50');
    });
  });

  describe('ancho y alineación', () => {
    test('anchoColumna personalizado define el ancho de cada columna', () => {
      const lineas = formatearTablaIteraciones([{ n: 1, x: 1.5 }], {
        anchoColumna: 8,
        precision: 2,
      }).split('\n');

      lineas.forEach((linea) => {
        expect(linea).toHaveLength(17);
      });
      expect(lineas[0].trim().split(/\s+/)).toEqual(['n', 'x']);
      expect(lineas[1].trim().split(/\s+/)).toEqual(['1.00', '1.50']);
    });

    test('alinea el texto a la izquierda y los números a la derecha', () => {
      const lineas = formatearTablaIteraciones([
        { metodo: 'biseccion', n: 3 },
      ]).split('\n');

      expect(lineas[0].trim().split(/\s+/)).toEqual(['metodo', 'n']);
      expect(lineas[1]).toMatch(/^biseccion +3\.000000$/);
      expect(lineas[1]).toHaveLength(25);
    });

    test('muestra celdas vacías para valores null o ausentes', () => {
      const lineas = formatearTablaIteraciones([
        { a: 'u', b: 'v' },
        { a: 'w' },
        { a: 'z', b: null },
      ]).split('\n');

      expect(lineas).toHaveLength(4);
      lineas.forEach((linea) => {
        expect(linea).toHaveLength(25);
      });
      expect(lineas[2].trim()).toBe('w');
      expect(lineas[3].trim()).toBe('z');
    });

    test('toma las columnas de la primera fila e ignora claves extra', () => {
      const lineas = formatearTablaIteraciones([
        { a: 1 },
        { a: 2, b: 3 },
      ]).split('\n');

      expect(lineas[0].trim()).toBe('a');
      expect(lineas[2].trim()).toBe('2.000000');
      expect(lineas.join('\n')).not.toContain('3.000000');
    });
  });
});
