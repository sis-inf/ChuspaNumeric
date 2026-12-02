# Evaluación heurística de Nielsen del Playground

## Alcance y escala

Inspección estática de playground/index.html, playground/playground.js y playground/comparacion.js. No constituye una prueba con usuarios ni una auditoría de accesibilidad ejecutada. Severidad: 0 sin problema observado; 1 cosmético; 2 menor; 3 mayor; 4 crítico. Las puntuaciones son estimaciones basadas en impacto, frecuencia probable y persistencia.

| N.º | Heurística | Evidencia y problema | Severidad | Mejora |
| --- | --- | --- | --- | --- |
| 1 | Visibilidad del estado | #bundle-status informa carga del UMD; #run-button no tiene indicador explícito de cálculo en HTML. | 3 | Mostrar estado de ejecución y anunciar finalización con aria-live. |
| 2 | Correspondencia con el mundo real | #method-select y #method-description orientan al estudiante; #raw-output presenta JSON técnico. | 2 | Mostrar raíz, convergencia y unidades en un resumen legible. |
| 3 | Control y libertad | #example-button permite recuperar ejemplos; no hay botón explícito de cancelar. | 3 | Añadir reinicio y cancelación mediante Worker para cálculos largos. |
| 4 | Consistencia y estándares | #param-form genera campos; comparacion.js usa #comparison-tolerance y #comparison-max con su propia adaptación de firmas. | 2 | Unificar etiquetas y parámetros; comprobar maxIter frente a maxIteraciones. |
| 5 | Prevención de errores | #param-form recoge entradas y la ejecución captura excepciones; un error de JSON llega a la salida. | 3 | Validar campos antes de calcular y limitar iteraciones. |
| 6 | Reconocimiento antes que recuerdo | #example-button y #method-description ofrecen ayuda contextual. | 1 | Mostrar fórmula y ejemplo junto a cada campo. |
| 7 | Flexibilidad y eficiencia | comparacion.js genera #comparison-run-button y tablas paralelas, pero index.html no incluye ese script. | 3 | Integrar el panel después de verificar firmas y ofrecer ejemplos reutilizables. |
| 8 | Diseño estético y minimalista | #raw-output y #result-table pueden mostrar información extensa simultáneamente. | 2 | Priorizar resumen y permitir expandir JSON e historial. |
| 9 | Reconocer y recuperarse de errores | playground.js muestra error.stack o String(error) en #raw-output. | 3 | Mensajes en español con campo, causa y acción; detalle técnico opcional. |
| 10 | Ayuda y documentación | #method-description y Cargar ejemplo ofrecen apoyo, sin enlace explícito a una guía en index.html. | 2 | Añadir ayuda sobre tolerancia, intervalos y lectura de resultados. |

## Cinco mejoras prioritarias

| Orden | Cambio | Impacto | Esfuerzo | Verificación propuesta |
| --- | --- | --- | --- | --- |
| 1 | Validación previa de campos y límites | Alto | Bajo/medio | Intervalo invertido o JSON inválido señala el campo sin ejecutar. |
| 2 | Mensajes de error comprensibles | Alto | Bajo | Error de dominio indica cómo corregir entrada; no muestra stack por defecto. |
| 3 | Resumen de resultado y convergencia | Alto | Bajo | Se distingue resultado válido de no convergencia sin leer JSON. |
| 4 | Estado accesible de ejecución | Alto | Medio | Teclado y lector de pantalla reciben estado; evitar doble ejecución. |
| 5 | Habilitar comparación con firmas correctas | Alto | Medio | Dos métodos compatibles muestran tablas y errores con los mismos parámetros. |

## Validación posterior

Construir con npm run build, abrir playground/index.html desde un servidor local y comprobar carga UMD. Seleccionar bisección, cargar ejemplo, ejecutar y revisar #result-table. Repetir con datos inválidos, navegar solo con teclado y probar ancho de 360 px. Para comparación verificar primero que se carga comparacion.js, que sus métodos existen y que el límite solicitado llega al método. Revisar contraste y anuncios de estado con herramientas de accesibilidad. Registrar capturas y resultados reales en una evaluación posterior.

No se modifica código en este issue. La integración del panel y las mejoras son propuestas, no funcionalidades entregadas.
