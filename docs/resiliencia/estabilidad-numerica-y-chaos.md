# Estabilidad numérica y escenarios de estrés

## Objetivo y procedimiento

Evaluar errores de redondeo, condicionamiento, dominio y límites de recursos. Ejecutar cada caso por separado desde la raíz del repositorio en Node ESM. Importar:

```js
import { biseccion, newtonRaphson, gauss, diferenciaCentrada } from './src/index.js';
```

Registrar entrada, resultado, convergio, mensaje, warnings si existen, iteraciones.length, meta.tiempo_ms y nombre de excepción. Las respuestas siguientes son expectativas de prueba, no mediciones realizadas.

| Caso | Entrada exacta | Fenómeno | Respuesta segura y mitigación |
| --- | --- | --- | --- |
| 1 | H de 8x8 con H[i][j]=1/(i+j+1), índices desde cero; b=sumas de filas; gauss({A:H,b}) | Mal condicionamiento | Comparar con vector de unos y residuo; no asumir precisión por convergio. Usar pivoteo y mayor precisión si procede. |
| 2 | diferenciaCentrada(Math.sin,1,1e-12) | Cancelación al restar valores próximos | Comparar con cos(1); barrer h=1e-3,1e-5,1e-8,1e-12. Elegir paso por error, no el menor posible. |
| 3 | biseccion({f:x=>x*x-2,a:1,b:2,tolerancia:1e-30,maxIter:1000000000,timeoutMs:20}) | Estancamiento y memoria por historial | Esperar ErrorTimeout o terminación controlada; ejecutar en proceso aislado con límite externo. Reducir maxIter a 100. |
| 4 | biseccion({f:x=>Math.exp(x)-2,a:0,b:1000}) | Overflow exp(1000) | ErrorParametros por extremo no finito; acotar intervalo o reformular como x-log(2). |
| 5 | newtonRaphson({f:x=>x<1.8?NaN:x*x-2,df:x=>2*x,x0:2}) | NaN durante iteración | ErrorDivergencia al producir aproximación no finita; validar dominio en cada evaluación. |
| 6 | gauss({A:[[1,2],[2,4]],b:[3,6]}) | Matriz singular | ErrorDominio; no devolver solución única. Revisar rango y consistencia. |
| 7 | newtonRaphson({f:x=>x*x+1,df:x=>2*x,x0:0}) | Derivada nula | ErrorDominio; cambiar método o comprobar existencia de raíz real. |
| 8 | diferenciaCentrada(Math.sin,1,1e-20) | Paso menor que resolución representable | ErrorParametros porque x+h coincide con x; aumentar h. |
| 9 | gauss({A:[[1e-11,1],[1,1]],b:[1+1e-11,2]}) | Pivote pequeño | Revisar warnings y error respecto a [1,1]; preferir gaussPivoteoParcial. |
| 10 | biseccion({f:x=>x*x-2,a:1,b:2,maxIter:1,tolerancia:1e-12}) | Presupuesto insuficiente | convergio=false y mensaje; no presentar aproximación como solución validada. |
| 11 | biseccion({f:x=>x===1.5?NaN:x*x-2,a:1,b:2}) | NaN interior | Debería rechazarse evaluación no finita. La implementación revisada valida extremos, no cada fc; registrar como riesgo y envolver f con validación. |

## Reproducción de Hilbert

```js
const H = Array.from({length:8}, (_,i) =>
  Array.from({length:8}, (_,j)=>1/(i+j+1)));
const b = H.map(row=>row.reduce((s,v)=>s+v,0));
const r = gauss({A:H,b});
const x = r.resultado;
const error = Math.max(...x.map(v=>Math.abs(v-1)));
const residuo = Math.max(...H.map((row,i)=>
  Math.abs(row.reduce((s,v,j)=>s+v*x[j],0)-b[i])));
console.log({error,residuo,warnings:r.warnings ?? []});
```

Un residuo pequeño no garantiza error directo pequeño en una matriz mal condicionada. Para raíces registrar |f(x)| además del criterio de parada. Para derivadas usar error absoluto frente a cos(1). Si la referencia no es cero, calcular también error relativo.

## Contención

El timeout de bisección se comprueba cada diez iteraciones y el de Newton cada cinco; no interrumpe una función de usuario bloqueada. Para el caso 3 usar un proceso hijo con límite de tiempo y memoria, nunca ejecutar sin supervisión en el Playground. Registrar versión de Node, commit, tolerancia y límite; repetir casos y distinguir errores esperados de defectos. No serializar NaN como null sin registrar la causa.

## Módulos de referencia

- src/core/errores.js: ErrorParametros, ErrorDominio, ErrorDivergencia, ErrorTimeout.
- src/core/contrato.js: contrato y medición.
- src/no-lineales/biseccion.js y newton-raphson.js: límites y convergencia.
- src/diferencias/diferencia_centrada.js: validación de puntos y denominador.
- src/lineales/gauss.js: umbral de pivote y warnings.
- src/lineales/gauss-pivoteo-parcial.js: alternativa con pivoteo.

La revisión es estática; ejecutar los casos en un entorno controlado antes de afirmar resultados empíricos.
