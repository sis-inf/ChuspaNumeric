

import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.resolve("data");
const errores = [];
const advertencias = [];

function error(archivo, ubicacion, mensaje) {
  errores.push(`${archivo} -> ${ubicacion}: ${mensaje}`);
}

function esValorNoFinito(valor) {
  return (
    (typeof valor === "number" && !Number.isFinite(valor)) ||
    (typeof valor === "string" &&
      ["NaN", "Infinity", "-Infinity"].includes(valor.trim()))
  );
}

function normalizarNumero(valor) {
  if (typeof valor === "number") {
    return Number.isFinite(valor) ? valor : null;
  }

  if (typeof valor === "string" && valor.trim() !== "") {
    const numero = Number(valor.trim());
    return Number.isFinite(numero) ? numero : null;
  }

  return null;
}

function validarValores(valor, archivo, ubicacion = "$") {
  if (esValorNoFinito(valor)) {
    error(archivo, ubicacion, `Valor no finito: ${valor}`);
    return;
  }

  if (Array.isArray(valor)) {
    valor.forEach((elemento, indice) =>
      validarValores(elemento, archivo, `${ubicacion}[${indice}]`)
    );
  } else if (valor && typeof valor === "object") {
    for (const [clave, contenido] of Object.entries(valor)) {
      validarValores(contenido, archivo, `${ubicacion}.${clave}`);
    }
  }
}

function validarMatriz(matriz, archivo, ubicacion) {
  if (!Array.isArray(matriz) || matriz.length === 0) {
    error(archivo, ubicacion, "La matriz debe ser un arreglo no vacío.");
    return;
  }

  if (!matriz.every((fila) => Array.isArray(fila))) {
    error(archivo, ubicacion, "La matriz debe contener arreglos como filas.");
    return;
  }

  const columnas = matriz[0].length;

  matriz.forEach((fila, indice) => {
    if (fila.length !== columnas) {
      error(
        archivo,
        `${ubicacion}[${indice}]`,
        "La fila tiene una longitud diferente a las demás."
      );
    }
  });

  if (matriz.length !== columnas) {
    error(
      archivo,
      ubicacion,
      `La matriz no es cuadrada: ${matriz.length} filas y ${columnas} columnas.`
    );
  }
}

function validarMatrices(datos, archivo) {
  if (!datos || typeof datos !== "object") return;
  if (!Array.isArray(datos.matrices)) return;

  datos.matrices.forEach((elemento, indice) => {
    if (!elemento || typeof elemento !== "object") {
      error(
        archivo,
        `matrices[${indice}]`,
        "El elemento de la colección de matrices no es válido."
      );
      return;
    }

    validarMatriz(elemento.A, archivo, `matrices[${indice}].A`);
  });
}

function validarSeriesInterpolacion(valor, archivo, ubicacion = "$") {
  if (Array.isArray(valor)) {
    const esRutaInterpolacion =
      /interpol|nodos|puntos/i.test(ubicacion);

    if (esRutaInterpolacion && valor.length > 0) {
      const coordenadas = valor.map((punto) => {
        if (Array.isArray(punto)) return punto[0];
        if (punto && typeof punto === "object") return punto.x;
        return undefined;
      });

      const tieneCoordenadasX = coordenadas.every(
        (x) => x !== undefined && x !== null
      );

      if (tieneCoordenadasX) {
        const vistos = new Set();

        coordenadas.forEach((x, indice) => {
          const numero = normalizarNumero(x);
          const clave = numero === null ? String(x).trim() : numero;

          if (vistos.has(clave)) {
            error(
              archivo,
              `${ubicacion}[${indice}]`,
              `Nodo x duplicado: ${x}`
            );
          }

          vistos.add(clave);
        });
      }
    }

    valor.forEach((elemento, indice) =>
      validarSeriesInterpolacion(
        elemento,
        archivo,
        `${ubicacion}[${indice}]`
      )
    );
  } else if (valor && typeof valor === "object") {
    for (const [clave, contenido] of Object.entries(valor)) {
      validarSeriesInterpolacion(
        contenido,
        archivo,
        `${ubicacion}.${clave}`
      );
    }
  }
}

function analizarCSV(contenido, archivo) {
  const filas = [];
  let fila = [];
  let campo = "";
  let entreComillas = false;

  contenido = contenido.replace(/^\uFEFF/, "");

  for (let i = 0; i < contenido.length; i++) {
    const caracter = contenido[i];

    if (caracter === '"') {
      if (entreComillas && contenido[i + 1] === '"') {
        campo += '"';
        i++;
      } else {
        entreComillas = !entreComillas;
      }
    } else if (caracter === "," && !entreComillas) {
      fila.push(campo);
      campo = "";
    } else if (
      (caracter === "\n" || caracter === "\r") &&
      !entreComillas
    ) {
      if (caracter === "\r" && contenido[i + 1] === "\n") i++;

      fila.push(campo);

      if (fila.some((valor) => valor.trim() !== "")) {
        filas.push(fila);
      }

      fila = [];
      campo = "";
    } else {
      campo += caracter;
    }
  }

  if (entreComillas) {
    error(archivo, "CSV", "Campo con comillas sin cerrar.");
    return;
  }

  fila.push(campo);

  if (fila.some((valor) => valor.trim() !== "")) {
    filas.push(fila);
  }

  if (filas.length === 0) {
    advertencias.push(`${archivo}: archivo CSV vacío.`);
    return;
  }

  const columnas = filas[0].length;

  filas.forEach((registro, indice) => {
    if (registro.length !== columnas) {
      error(
        archivo,
        `fila ${indice + 1}`,
        "Cantidad de columnas inconsistente."
      );
    }

    registro.forEach((valor, columna) => {
      if (/^(NaN|[-+]?Infinity)$/i.test(valor.trim())) {
        error(
          archivo,
          `fila ${indice + 1}, columna ${columna + 1}`,
          `Valor no finito: ${valor}`
        );
      }
    });
  });

  if (/matriz|matrix/i.test(path.basename(archivo))) {
    const primeraFilaEsEncabezado = !filas[0].every(
      (valor) => normalizarNumero(valor) !== null
    );

    const datosMatriz = primeraFilaEsEncabezado
      ? filas.slice(1)
      : filas;

    if (datosMatriz.length === 0) {
      error(archivo, "CSV", "No hay datos para validar la matriz.");
    } else {
      const columnasMatriz = datosMatriz[0].length;

      datosMatriz.forEach((registro, indice) => {
        if (registro.length !== columnasMatriz) {
          error(
            archivo,
            `fila ${indice + (primeraFilaEsEncabezado ? 2 : 1)}`,
            "Dimensiones inconsistentes en la matriz CSV."
          );
        }
      });

      if (datosMatriz.length !== columnasMatriz) {
        error(
          archivo,
          "CSV",
          `La matriz no es cuadrada: ${datosMatriz.length} filas y ${columnasMatriz} columnas.`
        );
      }
    }
  }

  if (/interpol/i.test(path.basename(archivo))) {
    const encabezados = filas[0].map((valor) =>
      valor.trim().toLowerCase()
    );

    const indiceX = encabezados.indexOf("x");

    if (indiceX !== -1) {
      const vistos = new Set();

      filas.slice(1).forEach((registro, indice) => {
        const x = registro[indiceX];

        if (x === undefined || x.trim() === "") return;

        const numero = normalizarNumero(x);
        const clave = numero === null ? x.trim() : numero;

        if (vistos.has(clave)) {
          error(
            archivo,
            `fila ${indice + 2}`,
            `Nodo x duplicado: ${x}`
          );
        }

        vistos.add(clave);
      });
    }
  }
}

function obtenerArchivos(directorio) {
  const archivos = [];

  for (const entrada of fs.readdirSync(directorio, {
    withFileTypes: true
  })) {
    const ruta = path.join(directorio, entrada.name);

    if (entrada.isDirectory()) {
      archivos.push(...obtenerArchivos(ruta));
    } else if (/\.(json|csv)$/i.test(entrada.name)) {
      archivos.push(ruta);
    }
  }

  return archivos;
}

function validarArchivo(ruta) {
  const archivo = path.relative(process.cwd(), ruta);

  try {
    const contenido = fs.readFileSync(ruta, "utf8");

    if (ruta.toLowerCase().endsWith(".json")) {
      let datos;

      try {
        datos = JSON.parse(contenido);
      } catch (e) {
        error(archivo, "JSON", `No se puede analizar: ${e.message}`);
        return;
      }

      validarValores(datos, archivo);
      validarMatrices(datos, archivo);
      validarSeriesInterpolacion(datos, archivo);
    } else {
      analizarCSV(contenido, archivo);
    }
  } catch (e) {
    error(archivo, "lectura", `No se pudo leer: ${e.message}`);
  }
}

if (!fs.existsSync(DATA_DIR)) {
  console.error("ERROR: No existe el directorio data/.");
  process.exit(1);
}

const archivos = obtenerArchivos(DATA_DIR);

if (archivos.length === 0) {
  advertencias.push("No se encontraron archivos JSON o CSV.");
}

for (const archivo of archivos) {
  validarArchivo(archivo);
}

console.log("\n=== VALIDACIÓN DE DATASETS NUMÉRICOS ===");
console.log(`Archivos revisados: ${archivos.length}`);

if (advertencias.length > 0) {
  console.log("\nAdvertencias:");
  advertencias.forEach((mensaje) => console.log(`- ${mensaje}`));
}

if (errores.length > 0) {
  console.error(`\nSe encontraron ${errores.length} errores:`);
  errores.forEach((mensaje) => console.error(`- ${mensaje}`));
  console.error("\nValidación finalizada con errores.");
  process.exitCode = 1;
} else {
  console.log("\nNo se encontraron errores.");
  console.log("Validación finalizada correctamente.");
  process.exitCode = 0;
}
