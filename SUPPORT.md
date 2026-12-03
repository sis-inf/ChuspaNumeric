# Guía Oficial de Soporte — ChuspaNumeric

Bienvenido a **ChuspaNumeric**. Esta guía estandariza dónde buscar respuestas antes de abrir una consulta, qué información mínima incluir al reportar problemas o divergencias numéricas y cuáles son los canales oficiales de ayuda.

---

## 1. Dónde revisar primero

Antes de abrir un nuevo *issue* o solicitud de soporte, verifica los siguientes recursos del repositorio:

* **Documentación de usuario (`docs/usuario/`)**: revisa el [Manual de Usuario y guías de uso](docs/usuario/) para consultar ejemplos prácticos, formatos de entrada, opciones de tolerancia/iteraciones y manejo de errores (`ErrorParametros` y `crearResultado`).
* **FAQ matemáticas y notas de precisión**: consulta las secciones de preguntas frecuentes matemáticas y criterios de convergencia en la documentación de usuario (`docs/usuario/`) y las referencias de métodos en `docs/` para verificar dominios de validez (continuidad, signos opuestos en intervalos, condicionamiento de matrices, tolerancias y criterios de parada).
* **Issues existentes**: busca en el listado de [Issues de ChuspaNumeric](../../issues) si tu consulta o caso numérico ya fue reportado o resuelto.

---

## 2. Datos mínimos para reproducir un problema o divergencia numérica

Cuando un método no converge, arroja un resultado inesperado o presenta una divergencia numérica, incluye siempre los siguientes datos mínimos para poder reproducir el caso de forma exacta:

1. **Función exacta y expresión matemática**: código o definición literal de la función $f(x)$, sistema $Ax = b$, tabla de puntos $(x_i, y_i)$ o matriz utilizada.
2. **Método invocado y parámetros completos**: nombre exacto de la función de **ChuspaNumeric**, intervalo $[a, b]$ o valor inicial $x_0$, tolerancia (`tol`), número máximo de iteraciones (`maxIter`) y cualquier opción adicional.
3. **Entorno de ejecución**:
   * Versión de **ChuspaNumeric** instalada.
   * Versión de **Node.js** (`node -v`) o **navegador** y sistema operativo donde se ejecutó.
4. **Resultado obtenido vs. resultado esperado**: salida completa devuelta por la librería (incluyendo mensajes de error o estructura de resultado) y el valor analítico o de referencia esperado.

### Ejemplo mínimo reproducible

```javascript
import { biseccion } from 'chuspanumeric';

const f = (x) => x ** 3 - x - 2;
const resultado = biseccion(f, 1, 2, { tol: 1e-8, maxIter: 100 });

console.log(resultado);
// Entorno: Node.js v20.x | ChuspaNumeric vX.Y.Z
// Obtenido: ...
// Esperado: ~1.5213797068