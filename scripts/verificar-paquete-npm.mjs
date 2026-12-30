import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ejecutar = promisify(execFile);

const directorioProyecto = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..'
);

const archivosObligatorios = [
  'dist/chuspanumeric.esm.js',
  'dist/chuspanumeric.cjs',
  'README.md',
  'LICENSE',
  'src/cli/trazo-cli.js',
];

function archivosProhibidos(archivos) {
  return archivos.filter((archivo) => {
    const partes = archivo.replaceAll('\\', '/').split('/');

    return partes.some(
      (parte) =>
        parte === 'tests' ||
        parte === 'node_modules' ||
        parte.startsWith('.env')
    );
  });
}

async function verificarPaquete() {
  console.log('Verificando contenido del paquete npm...\n');

  let salida;

  try {
    const comando = process.platform === 'win32' ? 'cmd.exe' : 'npm';

    const argumentos = process.platform === 'win32'
        ? ['/d', '/s', '/c', 'npm pack --dry-run --json']
        : ['pack', '--dry-run', '--json'];

    ({ stdout: salida } = await ejecutar(
        comando,
        argumentos,
        {
            cwd: directorioProyecto,
            encoding: 'utf8',
            maxBuffer: 10 * 1024 * 1024,
            windowsHide: true
        }
    ));
  } catch (error) {
    console.error('ERROR: no se pudo ejecutar npm pack --dry-run --json.');

    if (error.stdout) {
      console.error('Salida:', error.stdout);
    }

    if (error.stderr) {
      console.error('Detalles:', error.stderr);
    }

    if (!error.stdout && !error.stderr) {
      console.error(error.message);
    }

    process.exitCode = 1;
    return;
  }

  let archivosPaquete;

  try {
    const inicioJSON = salida.indexOf('[');
    const finJSON = salida.lastIndexOf(']');

    if (inicioJSON === -1 || finJSON === -1) {
      throw new Error('No se encontró el JSON generado por npm pack.');
    }

    const resultado = JSON.parse(
      salida.slice(inicioJSON, finJSON + 1)
    );

    archivosPaquete = resultado[0]?.files?.map(
      (archivo) => archivo.path
    ) ?? [];
  } catch (error) {
    console.error('ERROR: no se pudo interpretar la respuesta JSON de npm pack.');
    console.error(error.message);
    process.exitCode = 1;
    return;
  }

  const faltantes = archivosObligatorios.filter(
    (archivo) => !archivosPaquete.includes(archivo)
  );

  const prohibidos = archivosProhibidos(archivosPaquete);

  if (faltantes.length > 0 || prohibidos.length > 0) {
    console.error('VERIFICACIÓN FALLIDA.');

    if (faltantes.length > 0) {
      console.error('\nArchivos obligatorios faltantes:');
      faltantes.forEach((archivo) => console.error(`- ${archivo}`));
    }

    if (prohibidos.length > 0) {
      console.error('\nArchivos o directorios prohibidos:');
      prohibidos.forEach((archivo) => console.error(`- ${archivo}`));
    }

    process.exitCode = 1;
    return;
  }

  console.log('VERIFICACIÓN EXITOSA.');
  console.log('\nArchivos obligatorios encontrados:');

  archivosObligatorios.forEach((archivo) => {
    console.log(`- ${archivo}`);
  });

  console.log('\nNo se encontraron archivos ni directorios prohibidos.');
}

await verificarPaquete();