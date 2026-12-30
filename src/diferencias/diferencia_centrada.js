import { crearResultado, medirTiempo } from "../core/contrato.js";
import { ErrorParametros } from "../core/errores.js";

const METODO_PRIMERA = "diferenciaCentrada";
const METODO_SEGUNDA = "diferenciaCentradaSegundaDerivada";

/**
 * Valida los parámetros de entrada.
 */
function validarEntradas(f, x, h, metodo) {
    const prefijo = `ChuspaNumeric.${metodo}:`;

    if (typeof f !== "function") {
        throw new ErrorParametros(
            `${prefijo} 'f' debe ser una función.`
        );
    }

    if (typeof x !== "number" || !Number.isFinite(x)) {
        throw new ErrorParametros(
            `${prefijo} 'x' debe ser un número finito.`
        );
    }

    if (typeof h !== "number" || !Number.isFinite(h) || h === 0) {
        throw new ErrorParametros(
            `${prefijo} 'h' debe ser un número finito distinto de cero.`
        );
    }
}

/**
 * Valida los puntos de evaluación.
 */
function validarPuntos(x, puntos, metodo) {
    const prefijo = `ChuspaNumeric.${metodo}:`;

    for (const [nombre, punto] of puntos) {
        if (!Number.isFinite(punto) || punto === x) {
            throw new ErrorParametros(
                `${prefijo} el punto de evaluación '${nombre}' no es válido.`
            );
        }
    }
}

/**
 * Evalúa la función y comprueba que produzca un número finito.
 */
function evaluarFuncion(f, punto, metodo) {
    const valor = f(punto);

    if (typeof valor !== "number" || !Number.isFinite(valor)) {
        throw new ErrorParametros(
            `ChuspaNumeric.${metodo}: f(${punto}) debe producir un número finito.`
        );
    }

    return valor;
}

/**
 * Calcula la primera derivada mediante diferencias centradas.
 *
 * Fórmula:
 * f'(x) ≈ (f(x+h) - f(x-h)) / (2h)
 *
 * @returns {Object} Resultado estructurado de ChuspaNumeric.
 */
export function diferenciaCentrada(f, x, h = 1e-5) {
    validarEntradas(f, x, h, METODO_PRIMERA);

    const xMasH = x + h;
    const xMenosH = x - h;

    validarPuntos(x, [
        ["x+h", xMasH],
        ["x-h", xMenosH],
    ], METODO_PRIMERA);

    const { valor, tiempo_ms } = medirTiempo(() => {
        const denominador = 2 * h;

        if (!Number.isFinite(denominador) || denominador === 0) {
            throw new ErrorParametros(
                `ChuspaNumeric.${METODO_PRIMERA}: denominador no válido.`
            );
        }

        const fMas = evaluarFuncion(f, xMasH, METODO_PRIMERA);
        const fMenos = evaluarFuncion(f, xMenosH, METODO_PRIMERA);

        const resultado = (fMas - fMenos) / denominador;

        if (!Number.isFinite(resultado)) {
            throw new ErrorParametros(
                `ChuspaNumeric.${METODO_PRIMERA}: resultado no finito.`
            );
        }

        return resultado;
    });

    return crearResultado({
        resultado: valor,
        iteraciones: [],
        convergio: true,
        mensaje: "Diferencia centrada de primera derivada calculada correctamente.",
        meta: {
            metodo: METODO_PRIMERA,
            parametros: { x, h },
            tiempo_ms,
        },
    });
}

/**
 * Calcula la segunda derivada mediante diferencias centradas.
 *
 * Fórmula:
 * f''(x) ≈ (f(x+h) - 2f(x) + f(x-h)) / h²
 *
 * @returns {Object} Resultado estructurado de ChuspaNumeric.
 */
export function diferenciaCentradaSegundaDerivada(f, x, h = 1e-5) {
    validarEntradas(f, x, h, METODO_SEGUNDA);

    const xMasH = x + h;
    const xMenosH = x - h;

    validarPuntos(x, [
        ["x+h", xMasH],
        ["x-h", xMenosH],
    ], METODO_SEGUNDA);

    const { valor, tiempo_ms } = medirTiempo(() => {
        const denominador = h ** 2;

        if (!Number.isFinite(denominador) || denominador === 0) {
            throw new ErrorParametros(
                `ChuspaNumeric.${METODO_SEGUNDA}: denominador no válido.`
            );
        }

        const fMas = evaluarFuncion(f, xMasH, METODO_SEGUNDA);
        const fCentro = evaluarFuncion(f, x, METODO_SEGUNDA);
        const fMenos = evaluarFuncion(f, xMenosH, METODO_SEGUNDA);

        const resultado =
            (fMas - 2 * fCentro + fMenos) / denominador;

        if (!Number.isFinite(resultado)) {
            throw new ErrorParametros(
                `ChuspaNumeric.${METODO_SEGUNDA}: resultado no finito.`
            );
        }

        return resultado;
    });

    return crearResultado({
        resultado: valor,
        iteraciones: [],
        convergio: true,
        mensaje: "Diferencia centrada de segunda derivada calculada correctamente.",
        meta: {
            metodo: METODO_SEGUNDA,
            parametros: { x, h },
            tiempo_ms,
        },
    });
}
