import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const CLI_PATH = resolve('src/cli/trazo-cli.js');

const fetchSimulado = `--import=data:text/javascript,${encodeURIComponent(
  'globalThis.fetch = async () => ({ ok: true, json: async () => ({ version: "1.0.0" }) });'
)}`;

function ejecutarCLI(argumentos) {
  return spawnSync(process.execPath, [CLI_PATH, ...argumentos], {
    cwd: process.cwd(),
    encoding: 'utf8',
    timeout: 30000,
    env: {
      ...process.env,
      NODE_OPTIONS: fetchSimulado,
    },
  });
}

describe('Integración de ChuspaNumeric CLI por subproceso', () => {
  describe('Ayuda y versión', () => {
    test('muestra la ayuda con --help', () => {
      const resultado = ejecutarCLI(['--help']);

      expect(resultado.status).toBe(0);
      expect(resultado.stdout).toContain('ChuspaNumeric CLI');
      expect(resultado.stdout).toContain('Métodos disponibles:');
      expect(resultado.stderr).toBe('');
    });

    test('--version muestra la ayuda con el comportamiento actual', () => {
      const resultado = ejecutarCLI(['--version']);

      expect(resultado.status).toBe(0);
      expect(resultado.stdout).toContain('ChuspaNumeric CLI');
      expect(resultado.stdout).toContain('Métodos disponibles:');
      expect(resultado.stderr).toBe('');
    });
  });

  describe('Cálculos numéricos', () => {
    test('ejecuta correctamente el método de bisección', () => {
      const resultado = ejecutarCLI([
        'biseccion',
        '--f',
        'x^2-4',
        '--a',
        '0',
        '--b',
        '3',
        '--tol',
        '0.0001',
      ]);

      expect(resultado.status).toBe(0);
      expect(resultado.stdout).toContain('"resultado"');
      expect(resultado.stdout).toContain('"iteraciones"');
      expect(resultado.stderr).toBe('');
    });

    test('ejecuta correctamente el método de Newton-Raphson', () => {
      const resultado = ejecutarCLI([
        'newtonRaphson',
        '--f',
        'x^2-4',
        '--df',
        '2*x',
        '--x0',
        '3',
        '--tol',
        '0.0001',
      ]);

      expect(resultado.status).toBe(0);
      expect(resultado.stdout).toContain('"resultado"');
      expect(resultado.stdout).toContain('"iteraciones"');
      expect(resultado.stderr).toBe('');
    });
  });

  describe('Gráfico ASCII', () => {
    test('muestra el gráfico ASCII cuando se utiliza --grafico', () => {
      const resultado = ejecutarCLI([
        'biseccion',
        '--f',
        'x^2-4',
        '--a',
        '0',
        '--b',
        '3',
        '--tol',
        '0.0001',
        '--grafico',
      ]);

      expect(resultado.status).toBe(0);
      expect(resultado.stdout).toContain('"resultado"');
      expect(resultado.stdout).toContain('Gráfico ASCII de convergencia');
      expect(resultado.stdout).toContain('Iteración | Error');
      expect(resultado.stderr).toBe('');
    });
  });

  describe('Argumentos inválidos', () => {
    test('rechaza un método no soportado', () => {
      const resultado = ejecutarCLI(['metodo-invalido']);

      expect(resultado.status).not.toBe(0);
      expect(resultado.stdout).toContain('ChuspaNumeric CLI');
      expect(resultado.stderr).toContain(
        'Método "metodo-invalido" no soportado.'
      );
    });

    test('rechaza argumentos obligatorios incompletos', () => {
      const resultado = ejecutarCLI([
        'biseccion',
        '--f',
        'x^2-4',
        '--a',
        '0',
      ]);

      expect(resultado.status).not.toBe(0);
      expect(resultado.stdout).toContain('actualizado');
      expect(resultado.stderr).toContain(
        'Error: Debe proporcionar --f, --a y --b.'
      );
    });

    test('rechaza una expresión matemática inválida', () => {
      const resultado = ejecutarCLI([
        'biseccion',
        '--f',
        'x^^2',
        '--a',
        '0',
        '--b',
        '3',
      ]);

      expect(resultado.status).not.toBe(0);
      expect(resultado.stdout).toContain('actualizado');
      expect(resultado.stderr).toContain(
        'Error: Expresión matemática inválida en --f.'
      );
    });
  });
});