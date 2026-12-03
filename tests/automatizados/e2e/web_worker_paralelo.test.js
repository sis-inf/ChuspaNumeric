import { ejecutarParalelo } from '../../../src/utils/ejecutar_paralelo.js';

describe('Ejecución paralela con Worker Threads', () => {
  function procesarTarea(tarea) {
    return {
      id: tarea.id,
      resultado: tarea.valor * tarea.factor,
      descripcion: `Tarea ${tarea.id}`
    };
  }

  test('produce resultados exactamente iguales a la ejecución secuencial', async () => {
    const tareas = [
      { id: 1, valor: 10, factor: 2 },
      { id: 2, valor: 15, factor: 3 },
      { id: 3, valor: 20, factor: 4 },
      { id: 4, valor: 25, factor: 5 },
      { id: 5, valor: 30, factor: 6 },
      { id: 6, valor: 35, factor: 7 }
    ];

    const resultadoSecuencial = tareas.map(procesarTarea);

    const resultadoParalelo = await ejecutarParalelo(
      tareas,
      procesarTarea,
      { maxWorkers: 3 }
    );

    expect(resultadoParalelo).toEqual(resultadoSecuencial);
  });

  test('conserva el orden original de las tareas', async () => {
    const tareas = [
      { id: 5, valor: 50 },
      { id: 2, valor: 20 },
      { id: 8, valor: 80 },
      { id: 1, valor: 10 },
      { id: 4, valor: 40 }
    ];

    function procesarConDemora(tarea) {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            id: tarea.id,
            resultado: tarea.valor * 2
          });
        }, tarea.id * 10);
      });
    }

    const resultados = await ejecutarParalelo(
      tareas,
      procesarConDemora,
      { maxWorkers: 3 }
    );

    expect(resultados.map((resultado) => resultado.id))
      .toEqual(tareas.map((tarea) => tarea.id));

    expect(resultados).toEqual(
      tareas.map((tarea) => ({
        id: tarea.id,
        resultado: tarea.valor * 2
      }))
    );
  });

  test('propaga el error cuando una tarea falla, aunque existan tareas exitosas', async () => {
    const tareas = [
      { id: 1, fallar: false },
      { id: 2, fallar: true },
      { id: 3, fallar: false },
      { id: 4, fallar: false }
    ];

    function procesarConError(tarea) {
      if (tarea.fallar) {
        throw new TypeError(`Error en la tarea ${tarea.id}`);
      }

      return tarea.id * 10;
    }

    await expect(
      ejecutarParalelo(tareas, procesarConError, { maxWorkers: 2 })
    ).rejects.toMatchObject({
      name: 'TypeError',
      message: 'Error en la tarea 2'
    });
  });

  test('resuelve correctamente un lote vacío sin crear workers', async () => {
    const resultado = await ejecutarParalelo(
      [],
      procesarTarea,
      { maxWorkers: 2 }
    );

    expect(resultado).toEqual([]);
  });
});