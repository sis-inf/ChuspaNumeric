# Uso del Playground Interactivo

El Playground de ChuspaNumeric es una página web (`playground/index.html`) que permite ejecutar métodos numéricos de la biblioteca directamente en el navegador. Muestra el resultado completo y la tabla de iteraciones del método elegido.

La página carga el bundle `dist/chuspanumeric.umd.js` y el script `playground/playground.js`. No necesita servidor ni dependencias adicionales para funcionar: solo el bundle compilado.

## Métodos disponibles

| Categoría | Métodos |
| --- | --- |
| Ecuaciones no lineales | Bisección, Newton-Raphson, Secante |
| Sistemas lineales | Eliminación Gaussiana |
| Polinomios | Horner |
| Integración numérica | Regla del Trapecio |
| Ecuaciones diferenciales | Euler mejorado |

## Requisitos

- Navegador actualizado.
- Para usarlo en local: Node.js y el repositorio clonado con sus dependencias instaladas (`npm ci`), ya que el bundle `dist/` no se versiona y hay que generarlo.
- Para usarlo en GitHub Pages: solo conexión a internet.

## Cómo abrirlo

### En local

1. Instalar dependencias y generar el bundle desde la raíz del repositorio:

   ```bash
   npm ci
   npm run build
   ```

   Esto crea `dist/chuspanumeric.umd.js`, que el playground necesita.

2. Abrir `playground/index.html` en el navegador (doble clic sobre el archivo, o arrastrarlo a una pestaña). La página usa rutas relativas, por lo que funciona sin servidor.

3. Comprobar el mensaje de estado en la parte superior:
   - `Bundle UMD cargado correctamente desde ../dist/chuspanumeric.umd.js.` indica que todo está listo.
   - `No se detectó el bundle UMD...` indica que falta ejecutar `npm run build`.

### En GitHub Pages

El flujo de trabajo `.github/workflows/pages.yml` compila el bundle y publica la carpeta `playground/` cada vez que se hace push a `main`. La página principal del sitio redirige automáticamente a `playground/`. Abre la URL de GitHub Pages del repositorio y el playground se cargará directamente.

## Ejemplo real: Bisección para `x^2 - 4` en `[0, 3]`

1. En el selector **Método**, elegir **Bisección**.
2. Completar los campos del formulario:

   | Campo | Valor |
   | --- | --- |
   | f(x) | `x^2 - 4` |
   | a | `0` |
   | b | `3` |
   | Tolerancia | `0.0001` |
   | Máx. iteraciones | `50` |

   La potencia se escribe con `^`; el playground la convierte internamente a `**`.

3. Pulsar **Ejecutar**.

### Resultado esperado

La sección **Resultado** muestra el objeto devuelto por `biseccion`, con estos valores principales:

- `resultado`: `1.999969482421875` (aproximación de la raíz exacta `x = 2`).
- `convergio`: `true`.
- `mensaje`: `Convergió en 15 iteraciones.`

La sección **Tabla de iteraciones** lista una fila por iteración, con las columnas `n`, `a`, `b`, `c`, `fa`, `fb`, `fc` y `error`. Las dos primeras filas son:

| n | a | b | c | fa | fb | fc | error |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 0 | 3 | 1.5 | -4 | 5 | -1.75 | 1.5 |
| 2 | 1.5 | 3 | 2.25 | -1.75 | 5 | 1.0625 | 0.75 |

El error se reduce a la mitad en cada iteración. La última fila (iteración 15) tiene `error = 0.000091552734375`, que ya es menor que la tolerancia `0.0001`, y por eso el método se detiene.

## Botón «Cargar ejemplo»

**Cargar ejemplo** restaura los valores por defecto del método seleccionado (por ejemplo, para Bisección: `x^3 - x - 2` en `[1, 2]`) y limpia la salida. Cambiar de método tiene el mismo efecto. Para repetir el ejemplo de este documento hay que escribir los valores a mano, como se indica arriba.

## Problemas frecuentes

- **«No se detectó el bundle UMD»**: ejecutar `npm run build` en la raíz del repositorio y recargar la página.
- **Error al evaluar la expresión**: revisar que la función use `x` como variable y los operadores `+ - * / ^`.

## Más información

Para una guía detallada de cada método y de la interfaz, consultar el [manual del Playground web](../usuario/02-manual-del-playground-web/README.md).