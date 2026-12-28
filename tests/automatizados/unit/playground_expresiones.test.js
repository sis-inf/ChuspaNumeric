import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const codigo = readFileSync(
  new URL('../../../playground/playground.js', import.meta.url),
  'utf8'
);

/**
 * Carga playground.js sin DOM, con un alert que registra sus llamadas.
 *
 * @returns {{ compileExpression: Function, llamadas: Array }} Función a probar y llamadas a alert.
 */
function cargarPlayground() {
  const llamadas = [];
  const alert = (mensaje) => llamadas.push(mensaje);
  const contexto = { module: { exports: {} }, alert, window: { alert } };

  vm.runInNewContext(codigo, contexto);

  return {
    compileExpression: contexto.module.exports.compileExpression,
    llamadas
  };
}

describe('compileExpression del Playground', () => {
  test.each(['alert(1)', 'window.alert(1)', 'x + window.alert(1)'])(
    'rechaza "%s" sin ejecutar código (NUM-SEC-05)',
    (expresion) => {
      const { compileExpression, llamadas } = cargarPlayground();

      expect(() => compileExpression(expresion)(1)).toThrow(
        /Expresión inválida/
      );
      expect(llamadas).toEqual([]);
    }
  );

  test.each([
    ['x^2 - 2', 3, 7],
    ['sin(x) + pi', 0, Math.PI]
  ])('evalúa la fórmula válida "%s"', (expresion, x, esperado) => {
    const { compileExpression } = cargarPlayground();

    expect(compileExpression(expresion)(x)).toBeCloseTo(esperado, 10);
  });
});
