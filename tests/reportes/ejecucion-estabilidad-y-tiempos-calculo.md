# Informe de ejecución de pruebas de rendimiento: estabilidad y tiempos de cálculo

## 1. Datos generales

- **Issue de ejecución:** #2055.
- **Issue de planificación:** #1867.
- **PR de planificación:** #2056.
- **Autor del plan:** RumoRybak.
- **Ejecutor:** Howbiie.
- **Fecha de ejecución:** 27 de diciembre de 2026.
- **Rama base:** `dev`.
- **Rama de trabajo:** `test/ejecucion-rendimiento-numeric`.
- **SHA probado:** `d42636300d4a68d23f5966497861d52ac1b70e26`.
- **Plan de referencia:** [Estabilidad y tiempos de cálculo](../casos/no-funcionales/rendimiento/estabilidad-y-tiempos-calculo.md).

El plan se encuentra fusionado en `dev` mediante el commit `7f9ef42`.
La ejecución fue realizada por una persona distinta al autor de la planificación,
cumpliendo la regla de independencia establecida en el issue.

## 2. Entorno de ejecución

| Componente | Especificación |
|---|---|
| Sistema operativo | Microsoft Windows 11 Home |
| Versión | 10.0.26300 |
| Compilación | 26300 |
| Arquitectura | 64 bits |
| CPU | AMD Ryzen 7 7445HS w/ Radeon 740M Graphics |
| Núcleos físicos | 6 |
| Procesadores lógicos | 12 |
| RAM registrada | 15.23 GB |
| Node.js | v24.21.0 |
| npm | 11.19.0 |
| Git | 2.55.0.windows.5 |
| Terminal de ejecución | Git Bash desde PowerShell |
| SHA de dev probado | `d42636300d4a68d23f5966497861d52ac1b70e26` |

**Evidencia:** [Registro del entorno](../manuales/evidencias/estabilidad-y-tiempos-calculo/00-entorno.txt).

## 3. Verificación de precondiciones

| Precondición | Resultado | Evidencia |
|---|---|---|
| Node.js 18 o superior | Cumple | [Entorno](../manuales/evidencias/estabilidad-y-tiempos-calculo/00-entorno.txt) |
| Instalación de dependencias | Exitosa, código 0 | [npm install](../manuales/evidencias/estabilidad-y-tiempos-calculo/00-npm-install.txt) |
| Arranque del CLI | Exitoso, código 0 | [CLI](../manuales/evidencias/estabilidad-y-tiempos-calculo/00-cli.txt) |
| Compilación del bundle | Exitosa, código 0 | [Build](../manuales/evidencias/estabilidad-y-tiempos-calculo/00-build.txt) |
| Existencia del bundle UMD | Confirmada | [Build](../manuales/evidencias/estabilidad-y-tiempos-calculo/00-build.txt) |
| Carga del Playground | Correcta | [Captura](../manuales/evidencias/estabilidad-y-tiempos-calculo/00-playground.png) |
| Git Bash disponible | Confirmado | [Evidencias de ejecución](../manuales/evidencias/estabilidad-y-tiempos-calculo/) |

La rama de trabajo se creó directamente desde `upstream/dev`.
Antes de las pruebas, la comparación entre ambas referencias fue `0 0`.

Los comandos de los casos se extrajeron del plan original y se ejecutaron
mediante Git Bash, sin modificar sus entradas, semillas ni operaciones.

Los casos NUM-PERF-08 y NUM-PERF-09 utilizaron los archivos temporales
indicados en el plan. Ambos archivos fueron eliminados al finalizar.

## 4. Registro de resultados

| ID | Resultado real | Estado (Pasa/Falla/Bloqueado) | Evidencia | Bug (#) |
|----|----------------|-------------------------------|-----------|---------|
| NUM-PERF-01 | Matriz 50x50: dominante=true, 0.72 ms. Matriz 100x100: dominante=true, 2.72 ms. Dimensiones correctas. | Pasa | [NUM-PERF-01.txt](../manuales/evidencias/estabilidad-y-tiempos-calculo/NUM-PERF-01.txt) | No aplica |
| NUM-PERF-02 | simetrica=true, reproducible=true, tiempo_ms=4.38. | Pasa | [NUM-PERF-02.txt](../manuales/evidencias/estabilidad-y-tiempos-calculo/NUM-PERF-02.txt) | No aplica |
| NUM-PERF-03 | tipo=Float64Array, longitud=10000, identica=true, A[57][13]=true, tiempo_ms=0.92. | Pasa | [NUM-PERF-03.txt](../manuales/evidencias/estabilidad-y-tiempos-calculo/NUM-PERF-03.txt) | No aplica |
| NUM-PERF-04 | H00=1, H99_99=0.005025125628140704, igual al esperado, finitos=true, tiempo_ms=1.06. | Pasa | [NUM-PERF-04.txt](../manuales/evidencias/estabilidad-y-tiempos-calculo/NUM-PERF-04.txt) | No aplica |
| NUM-PERF-05 | Tres ejecuciones con errores absolutos de 2.06e-4, 3.77e-4 y 7.30e-4; errores estándar inferiores a 0.005 y tiempos de 10.416, 9.7123 y 9.9461 ms. | Pasa | [NUM-PERF-05.txt](../manuales/evidencias/estabilidad-y-tiempos-calculo/NUM-PERF-05.txt) | No aplica |
| NUM-PERF-06 | resultado=1.49911669441581, error_abs=8.83e-4, reproducible=true, tiempo_ms=7.3144. | Pasa | [NUM-PERF-06.txt](../manuales/evidencias/estabilidad-y-tiempos-calculo/NUM-PERF-06.txt) | No aplica |
| NUM-PERF-07 | sin_memo_ms=101.9, con_memo_ms=2.2, llamadas_reales=1, entradas=1, evaluacionesReales=1. | Pasa | [NUM-PERF-07.txt](../manuales/evidencias/estabilidad-y-tiempos-calculo/NUM-PERF-07.txt) | No aplica |
| NUM-PERF-08 | resultados=[1,2,3,4], ticks_hilo_principal=11, tiempo_ms=156. | Pasa | [NUM-PERF-08.txt](../manuales/evidencias/estabilidad-y-tiempos-calculo/NUM-PERF-08.txt) | No aplica |
| NUM-PERF-09 | tarea_fallida -> RangeError: fallo controlado; maxWorkers=0 -> Error; lista_vacia -> []. | Pasa | [NUM-PERF-09.txt](../manuales/evidencias/estabilidad-y-tiempos-calculo/NUM-PERF-09.txt) | No aplica |
| NUM-PERF-10 | matrizDiagonalDominante(0) -> ErrorDominio; crearMatrizTyped(0, 3) -> ErrorParametros; desdeArreglo([[1, 2], [3]]) -> ErrorParametros; integracionMonteCarlo(x => x, 0, 1, 1) -> ErrorParametros. | Pasa | [NUM-PERF-10.txt](../manuales/evidencias/estabilidad-y-tiempos-calculo/NUM-PERF-10.txt) | No aplica |
| NUM-PERF-11 | Identidad 1000x1000: longitud=1000000, tiempo_ms=48. Monte Carlo: resultado=0.7468, tiempo_ms=91.8687. Sin desbordamiento de pila ni agotamiento de memoria observado. | Pasa | [NUM-PERF-11.txt](../manuales/evidencias/estabilidad-y-tiempos-calculo/NUM-PERF-11.txt) | No aplica |

## 5. Detalle de mediciones

### 5.1. Tiempos de ejecución

| Caso | Operación | Tiempo real (ms) | Límite (ms) |
|---|---|---:|---:|
| NUM-PERF-01 | Matriz 50x50 | 0.72 | 500 |
| NUM-PERF-01 | Matriz 100x100 | 2.72 | 500 |
| NUM-PERF-02 | Matriz simétrica definida positiva | 4.38 | 1000 |
| NUM-PERF-03 | Conversión Float64Array | 0.92 | 500 |
| NUM-PERF-04 | Matriz de Hilbert | 1.06 | 500 |
| NUM-PERF-05 | Monte Carlo 1D, ejecución 1 | 10.416 | 2000 |
| NUM-PERF-05 | Monte Carlo 1D, ejecución 2 | 9.7123 | 2000 |
| NUM-PERF-05 | Monte Carlo 1D, ejecución 3 | 9.9461 | 2000 |
| NUM-PERF-06 | Monte Carlo 3D | 7.3144 | 2000 |
| NUM-PERF-07 | Función sin memoización | 101.9 | No aplica |
| NUM-PERF-07 | Función con memoización | 2.2 | 10.19 |
| NUM-PERF-08 | Ejecución paralela | 156 | 30000 |
| NUM-PERF-11 | Conversión de identidad 1000x1000 | 48 | 5000 |
| NUM-PERF-11 | Monte Carlo con 1000000 de muestras | 91.8687 | 10000 |

Los casos NUM-PERF-09 y NUM-PERF-10 no establecen un límite numérico
de tiempo. Ambos finalizaron con código de salida 0 y los errores
esperados por el plan.

### 5.2. Monte Carlo 1D

| Ejecución | Resultado | Error absoluto | Error estándar | Tiempo (ms) |
|---|---:|---:|---:|---:|
| 1 | 0.33353972230823936 | 2.06e-4 | 0.0009401099195583168 | 10.416 |
| 2 | 0.33295633860799434 | 3.77e-4 | 0.0009409067177432266 | 9.7123 |
| 3 | 0.3340635017372769 | 7.30e-4 | 0.0009442872755759246 | 9.9461 |

El tiempo promedio de las tres ejecuciones fue de 10.0248 ms.
Todos los errores y tiempos se encuentran dentro de los límites del plan.

### 5.3. Memoización

- Tiempo sin memoización: 101.9 ms.
- Tiempo con memoización: 2.2 ms.
- Relación de tiempos: aproximadamente 46.32 veces.
- Reducción del tiempo: aproximadamente 97.84 %.
- Llamadas reales a la función: 1 de 50.
- Entradas almacenadas: 1.
- Evaluaciones reales: 1.

El tiempo con memoización representa aproximadamente el 2.16 % del
tiempo sin memoización, inferior al máximo del 10 % establecido.

### 5.4. Ejecución paralela

Las cuatro tareas devolvieron los resultados en el orden esperado.
El temporizador del hilo principal registró 11 ticks durante la ejecución,
lo que confirma que continuó funcionando mientras se procesaban las tareas.

El tiempo registrado fue de 156 ms, inferior al límite de 30000 ms.

### 5.5. Estabilidad con entradas grandes

La conversión de una matriz identidad de 1000x1000 produjo un
Float64Array de 1000000 de elementos en 48 ms.

La integración Monte Carlo con 1000000 de muestras obtuvo un resultado
de 0.7468 en 91.8687 ms.

No se observaron errores de desbordamiento de pila ni agotamiento de
memoria durante estas operaciones.

## 6. Resumen de ejecución

| Estado | Cantidad | Porcentaje |
|---|---:|---:|
| Pasa | 11 | 100 % |
| Falla | 0 | 0 % |
| Bloqueado | 0 | 0 % |
| Total | 11 | 100 % |

Todos los casos finalizaron con código de salida 0.

## 7. Incidencias y observaciones del entorno

No se identificaron fallos en los casos ejecutados, por lo que no fue
necesario abrir issues de tipo bug asociados a estas pruebas.

Durante la preparación del entorno se observaron las siguientes advertencias:

- PowerShell bloqueó inicialmente `npm.ps1`. Se utilizó `npm.cmd` sin
  modificar las políticas de seguridad del sistema.
- npm informó que `glob@10.5.0` está obsoleto.
- npm reportó 24 vulnerabilidades: 20 moderadas, 3 altas y 1 crítica.
- npm informó advertencias relacionadas con scripts de instalación de
  `@parcel/watcher` y `unrs-resolver`.
- Rollup informó una advertencia por combinar exportaciones nombradas
  y predeterminadas.
- La salida del CLI presentó problemas de representación de caracteres
  acentuados en la consola.

Estas observaciones no impidieron completar la instalación, compilación
ni ejecución de los casos. No se realizaron actualizaciones de dependencias
ni correcciones fuera del alcance del issue.

Las vulnerabilidades reportadas corresponden a la salida de npm install;
no fueron investigadas como parte de estas pruebas de rendimiento.

## 8. Evidencias

Las evidencias se encuentran en el directorio
[estabilidad-y-tiempos-calculo](../manuales/evidencias/estabilidad-y-tiempos-calculo/).

Se incluyen 16 archivos:

- `00-entorno.txt`
- `00-npm-install.txt`
- `00-cli.txt`
- `00-build.txt`
- `00-playground.png`
- `NUM-PERF-01.txt`
- `NUM-PERF-02.txt`
- `NUM-PERF-03.txt`
- `NUM-PERF-04.txt`
- `NUM-PERF-05.txt`
- `NUM-PERF-06.txt`
- `NUM-PERF-07.txt`
- `NUM-PERF-08.txt`
- `NUM-PERF-09.txt`
- `NUM-PERF-10.txt`
- `NUM-PERF-11.txt`

Las evidencias de los casos contienen el identificador, la fecha,
el SHA probado, el código ejecutado, la salida real y el código de salida.

## 9. Conclusiones

Los 11 casos definidos en el plan de rendimiento fueron ejecutados
satisfactoriamente sobre el SHA de dev registrado en este informe.

Las operaciones con matrices, la integración Monte Carlo, la memoización
y la ejecución paralela cumplieron los criterios funcionales y los límites
de rendimiento establecidos.

Las entradas inválidas fueron rechazadas mediante los errores esperados.
No se observaron bloqueos ni desbordamientos durante las pruebas
con entradas grandes.

Los resultados corresponden al equipo, las versiones y las condiciones
de ejecución registrados. No constituyen una garantía de rendimiento
para otros equipos o configuraciones.

No se modificó el código fuente, el plan original ni los archivos
de configuración del proyecto.
