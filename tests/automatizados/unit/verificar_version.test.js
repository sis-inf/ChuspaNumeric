import { afterEach, describe, expect, jest, test } from '@jest/globals';
import { verificarVersion } from '../../../src/cli/verificar_version.js';

const fetchOriginal = globalThis.fetch;
const consoleLogOriginal = console.log;
const consoleErrorOriginal = console.error;
const setTimeoutOriginal = globalThis.setTimeout;
const clearTimeoutOriginal = globalThis.clearTimeout;

function restaurarGlobales() {
    globalThis.fetch = fetchOriginal;
    console.log = consoleLogOriginal;
    console.error = consoleErrorOriginal;
    globalThis.setTimeout = setTimeoutOriginal;
    globalThis.clearTimeout = clearTimeoutOriginal;
}

afterEach(() => {
    restaurarGlobales();
    jest.clearAllTimers();
    jest.useRealTimers();
});

describe('verificarVersion', () => {
    test('imprime un mensaje cuando el CLI está actualizado', async () => {
        globalThis.fetch = jest.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ version: '1.0.0' }),
        });

        console.log = jest.fn();

        await verificarVersion();

        expect(console.log).toHaveBeenCalledWith(
            'El CLI de chuspanumeric está actualizado.'
        );
    });

    test('imprime un mensaje cuando existe una nueva versión', async () => {
        globalThis.fetch = jest.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ version: '2.0.0' }),
        });

        console.log = jest.fn();

        await verificarVersion();

        expect(console.log).toHaveBeenCalledWith(
            'Hay una nueva versión de chuspanumeric disponible: 2.0.0'
        );
    });

    test('no imprime nada cuando la respuesta no es correcta', async () => {
        globalThis.fetch = jest.fn().mockResolvedValue({
            ok: false,
            json: async () => ({ version: '2.0.0' }),
        });

        console.log = jest.fn();

        await verificarVersion();

        expect(console.log).not.toHaveBeenCalled();
    });

    test('no lanza una excepción cuando fetch rechaza la promesa', async () => {
        jest.useFakeTimers();

        globalThis.fetch = jest.fn().mockRejectedValue(
            new Error('Error de conexión')
        );

        console.log = jest.fn();

        await expect(verificarVersion()).resolves.toBeUndefined();

        expect(console.log).not.toHaveBeenCalled();
    });

    test('restaura fetch y console.log', () => {
        globalThis.fetch = jest.fn();
        console.log = jest.fn();

        restaurarGlobales();

        expect(globalThis.fetch).toBe(fetchOriginal);
        expect(console.log).toBe(consoleLogOriginal);
    });

    test.each(['1.0.1', '1.1.0', '2.0.0'])(
        'detecta una nueva versión: %s',
        async (version) => {
            globalThis.fetch = jest.fn().mockResolvedValue({
                ok: true,
                json: async () => ({ version }),
            });

            console.log = jest.fn();

            await verificarVersion();

            expect(console.log).toHaveBeenCalledWith(
                `Hay una nueva versión de chuspanumeric disponible: ${version}`
            );
        }
    );

    test('no imprime nada cuando ocurre un error al leer el JSON', async () => {
        globalThis.fetch = jest.fn().mockResolvedValue({
            ok: true,
            json: async () => {
                throw new Error('JSON inválido');
            },
        });

        console.log = jest.fn();

        await expect(verificarVersion()).resolves.toBeUndefined();

        expect(console.log).not.toHaveBeenCalled();
    });

    test('solicita la versión latest del paquete npm', async () => {
        globalThis.fetch = jest.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ version: '1.0.0' }),
        });

        await verificarVersion();

        expect(globalThis.fetch).toHaveBeenCalledWith(
            'https://registry.npmjs.org/chuspanumeric/latest',
            expect.objectContaining({
                signal: expect.any(AbortSignal),
            })
        );
    });

    test('limpia el temporizador después de completar la solicitud', async () => {
        jest.useFakeTimers();

        globalThis.fetch = jest.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ version: '1.0.0' }),
        });

        await verificarVersion();

        expect(jest.getTimerCount()).toBe(0);
    });
});