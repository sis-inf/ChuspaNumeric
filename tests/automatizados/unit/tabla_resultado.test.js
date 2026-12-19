import { describe, expect, it } from '@jest/globals';
import { formatearTablaIteraciones } from '../../../src/utils/tabla_resultado.js';

describe('utils/tabla_resultado', () => {
  it('devuelve cadena vacía para arreglos vacíos o entradas no válidas', () => {
    expect(formatearTablaIteraciones([])).toBe('');
    expect(formatearTablaIteraciones(null)).toBe('');
  });

  it('incluye cabecera y alinea filas de iteración', () => {
    const salida = formatearTablaIteraciones([
      { i: 1, x: 1.23456789 },
      { i: 2, x: 2 },
    ]);
    const lineas = salida.split('\n');

    expect(lineas).toHaveLength(3);
    expect(lineas[0]).toContain('i');
    expect(lineas[0]).toContain('x');
  });

  it('respeta la precisión decimal configurada', () => {
    const salida = formatearTablaIteraciones(
      [
        { i: 1, x: 1.23456789 },
        { i: 2, x: 2 },
      ],
      { precision: 2 },
    );
    const lineas = salida.split('\n');

    expect(lineas[1]).toContain('1.23');
    expect(lineas[1]).not.toContain('1.234');
  });

  it('omite la cabecera cuando cabecera es false', () => {
    const salida = formatearTablaIteraciones(
      [
        { i: 1, x: 1.23456789 },
        { i: 2, x: 2 },
      ],
      { cabecera: false },
    );

    expect(salida.split('\n')).toHaveLength(2);
  });
});
