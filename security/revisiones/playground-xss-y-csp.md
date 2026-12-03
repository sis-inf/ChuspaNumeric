# Revisión de seguridad del Playground: XSS y política CSP

## 1. Objetivo

Auditar el Playground web de ChuspaNumeric contra XSS reflejado, almacenado y basado en DOM, verificando cada punto en que el código inserta contenido en la página, e identificar cualquier uso riesgoso de `innerHTML`. A partir de los hallazgos, proponer una política `Content-Security-Policy` concreta, sin `unsafe-eval` y sin scripts externos innecesarios, e indicar qué cambios exigiría adoptarla.

**Resumen:** no se encontró un vector de XSS reflejado ni almacenado, y todos los datos que llegan al DOM se insertan con `textContent` o con una plantilla HTML fija. El hallazgo relevante es otro: el contenido del campo `f(x)` se ejecuta como código JavaScript con `new Function`, lo que permite que lo escrito por el usuario ejecute código arbitrario en la página (auto-XSS) y hace que la política CSP propuesta bloquee esa función.

## 2. Alcance

Se revisaron los siguientes archivos de la rama `dev` (commit `2aefe78`):

| Archivo | Líneas |
|---|---:|
| `playground/index.html` | 57 |
| `playground/playground.js` | 599 |
| `playground/comparacion.js` | 809 |
| `playground/playground.css` | 180 |

Como apoyo para evaluar el bundle que carga la página, se consultaron `rollup.config.mjs`, `package.json` y el directorio `src/`.

La revisión fue estática, basada en el código fuente. No se realizaron pruebas dinámicas en un navegador ni se aplicó la política CSP propuesta. La única comprobación ejecutada fue una reproducción aislada en Node de `compileExpression` (sección 5 y sección 8), sin tocar ningún archivo del repositorio.

**Escala de riesgo usada:** *Ninguno* (el dato no interviene), *Bajo* (contenido fijo en el código), *Medio* (puede ejecutar código elegido por quien usa la página).

## 3. Inventario de inserciones al DOM

### 3.1. Escrituras con `textContent`

`textContent` no interpreta HTML, por lo que el contenido nunca se ejecuta aunque contenga etiquetas.

| Ubicación | Qué se escribe | Origen del dato | Riesgo |
|---|---|---|---|
| `playground.js:189`, `192` | Estado del bundle (`bundleStatus`) | Texto literal | Ninguno |
| `playground.js:294` | Texto de cada `<option>`: `` `${method.label} — ${method.category}` `` | Arreglo `methods` definido en el código (`playground.js:39`) | Ninguno |
| `playground.js:315` | Descripción del método | `method.description`, del mismo arreglo | Ninguno |
| `playground.js:324` | Etiqueta de cada campo | `field.label`, del mismo arreglo | Ninguno |
| `playground.js:474` | Resultado completo, con `JSON.stringify` | Resultado devuelto por la librería | Ninguno |
| `playground.js:501`, `513`, `526` | Celdas y encabezados de la tabla de iteraciones | Resultado devuelto por la librería | Ninguno |
| `playground.js:549` | Mensaje "No se encontró el método…" con `method.label` | Arreglo `methods` | Ninguno |
| `playground.js:561` | Error mostrado con `error.stack` | Excepciones del navegador o de la librería | Ninguno |
| `playground.js:573` | "Ejemplo cargado…" | Texto literal | Ninguno |
| `comparacion.js:389` | Título de cada tabla | `metodo.label` de `metodosCompatibles` (`comparacion.js:43`) | Ninguno |
| `comparacion.js:394` | "El resultado no incluye tabla…" | Texto literal | Ninguno |
| `comparacion.js:411`, `424` | Encabezados y celdas de la tabla | Resultado devuelto por la librería | Ninguno |
| `comparacion.js:559` | Contenido del `<style>` inyectado | Texto CSS fijo | Bajo (ver sección 6) |
| `comparacion.js:625` | Texto de cada `<option>` | `metodo.label` | Ninguno |
| `comparacion.js:769` | Estado de la comparación con ambas etiquetas | `metodo.label` | Ninguno |
| `comparacion.js:771` | Mensaje de error con `error.message` | Excepciones del navegador o de la librería | Ninguno |

### 3.2. Usos de `innerHTML`

| Ubicación | Uso | Riesgo |
|---|---|---|
| `playground.js:316` | `paramForm.innerHTML = ""` (vaciar el formulario) | Ninguno |
| `playground.js:494`, `495` | `thead.innerHTML = ""`, `tbody.innerHTML = ""` (vaciar la tabla) | Ninguno |
| `comparacion.js:386` | `contenedor.innerHTML = ''` (vaciar el contenedor) | Ninguno |
| `comparacion.js:772`, `773` | `tableA.innerHTML = ''`, `tableB.innerHTML = ''` (vaciar tablas) | Ninguno |
| `comparacion.js:651-708` | `panel.innerHTML = ` con plantilla del panel de comparación | Bajo |

**Hallazgo:** las seis asignaciones que vacían un contenedor reciben una cadena vacía, por lo que no intervienen datos y no hay riesgo.

**Hallazgo:** la única asignación con contenido es `comparacion.js:651-708`. La plantilla es texto fijo: entre las líneas 651 y 708 no hay ninguna interpolación `${...}`, por lo que no entra ningún dato del usuario ni de la librería. Hoy no es explotable, pero es el único lugar donde HTML se construye como cadena y un cambio futuro que interpole una variable abriría un vector de XSS.

### 3.3. Otras APIs que insertan contenido o código

| Ubicación | Mecanismo | Origen del dato | Riesgo |
|---|---|---|---|
| `playground.js:323` | `label.setAttribute("for", field.name)` | `field.name` del arreglo `methods` | Ninguno |
| `playground.js:330-332` | `input.id`, `input.name` e `input.value` como propiedades (no se interpretan como HTML) | `field.name` y `field.value` del arreglo `methods` | Ninguno |
| `playground.js:595-598` | `<script src="./comparacion.js" defer>` creado dinámicamente | Ruta fija del mismo origen | Ninguno |
| `comparacion.js:558`, `612` | `<style>` creado y agregado a `document.head` | Texto CSS fijo | Bajo |
| `comparacion.js:464`, `497-499`, `505`, `508` | `ctx.fillText(...)` sobre el `<canvas>` | Etiquetas de `metodosCompatibles` y valores numéricos | Ninguno |

**Hallazgo:** el texto escrito en el `<canvas>` con `fillText` se dibuja como píxeles y no se interpreta como HTML.

**Hallazgo:** en los tres archivos no aparecen `outerHTML`, `insertAdjacentHTML`, `document.write`, `DOMParser` ni `createContextualFragment`.

### 3.4. `index.html`

| Ubicación | Elemento | Observación |
|---|---|---|
| `index.html:7` | `<link rel="stylesheet" href="./playground.css" />` | Mismo origen |
| `index.html:54` | `<script src="../dist/chuspanumeric.umd.js"></script>` | Mismo origen |
| `index.html:55` | `<script src="./playground.js"></script>` | Mismo origen |

**Hallazgo:** la página no tiene scripts ni estilos en línea, no carga recursos de otros orígenes y no declara ninguna meta-etiqueta `Content-Security-Policy`. En `playground.js` y `comparacion.js` no hay atributos `style=` ni asignaciones a `.style.` o `cssText`.

## 4. Fuentes de entrada

| Fuente | Resultado de la búsqueda |
|---|---|
| `location`, `URLSearchParams`, `hash`, `history.` | 0 coincidencias |
| `document.referrer` | 0 coincidencias |
| `localStorage`, `sessionStorage` | 0 coincidencias |
| `postMessage` | 0 coincidencias |
| `fetch(`, `XMLHttpRequest`, `WebSocket` | 0 coincidencias |
| `@import` y `url(` en `playground.css` | 0 coincidencias |

**Hallazgo:** no hay lectura de la URL, de parámetros, del almacenamiento ni de la red. Por eso no existe un vector de XSS reflejado ni almacenado: ningún dato externo llega a la página.

La única entrada es lo que la persona escribe en el formulario:

| Entrada | Dónde se lee | Tratamiento |
|---|---|---|
| Campos numéricos | `playground.js:363`, `comparacion.js:753-756` | `Number(...)`: solo produce un número |
| Campo JSON | `playground.js:365` | `JSON.parse(value)`: devuelve datos, nunca ejecuta código |
| Expresión `f(x)` | `playground.js:367`, `comparacion.js:752` | `compileExpression`: se ejecuta como código (ver sección 5) |

**Hallazgo:** los valores leídos se muestran después con `textContent` (sección 3.1). Solo la expresión `f(x)` se trata como código.

## 5. Evaluación de código (`new Function`)

### 5.1. Dónde ocurre

| Ubicación | Función |
|---|---|
| `playground.js:216` | `compileExpression` |
| `comparacion.js:155` | `compileExpression` |

Ambas siguen el mismo patrón: `normalizeExpression` reemplaza `^` por `**` (`playground.js:203-205`, `comparacion.js:142-144`) y el resultado se inserta, sin ningún otro filtro, dentro del cuerpo de una función:

```js
return new Function("x", "y", `
  "use strict";
  const sin = Math.sin;
  ...
  return (${normalized});
`);
```

**Hallazgo:** `normalizeExpression` solo hace `String(expression).replace(/\^/g, "**")`. No valida ni limita los caracteres, de modo que lo escrito en `f(x)` no es una expresión matemática acotada sino código JavaScript.

### 5.2. Comprobación

Se reprodujo en Node una copia de estas funciones y se probó una entrada que no es una expresión matemática:

| Entrada en `f(x)` | Resultado |
|---|---|
| `x^2 - 2` con `x = 3` | `7` (uso normal) |
| `0) \|\| (globalThis.marca = 'EJECUTADO') \|\| (0` | Se ejecuta la asignación |
| `typeof globalThis` | Devuelve `object`: el código tiene acceso al ámbito global |

**Hallazgo:** el `"use strict"` y los alias a `Math` no aíslan la expresión. En el navegador, `new Function` tiene acceso a `window` y `document`, así que lo escrito en `f(x)` puede leer o modificar toda la página.

### 5.3. Impacto

| Aspecto | Evaluación |
|---|---|
| Quién controla la entrada | Solo quien escribe en el formulario (no hay URL, almacenamiento ni red) |
| Tipo de riesgo | Auto-XSS: ejecuta código en la sesión de quien lo escribe |
| Vector remoto | No se encontró. Un tercero tendría que convencer a la persona de pegar una expresión maliciosa |
| Riesgo | **Medio** |
| Compatibilidad con CSP sin `unsafe-eval` | **Incompatible**: la política bloquearía `new Function` |

### 5.4. Bundle

En `index.html:54` y `playground.js:189` el playground espera `../dist/chuspanumeric.umd.js`.

**Hallazgo:** ese archivo no está en el repositorio y `rollup.config.mjs` solo genera `dist/chuspanumeric.cjs` y `dist/chuspanumeric.esm.js`; no hay ninguna configuración que produzca un `.umd.js`. Por eso no se pudo inspeccionar el bundle y **no se verificó** si contiene `eval(` o `new Function`.

En el código fuente, las únicas apariciones de `new Function` en `src/` están en `src/no-lineales/buscar_raices.js:192` y `src/utils/ejecutar_paralelo.js:13`, y `src/index.js` no importa `buscar_raices.js`. Que un bundle generado desde `src/index.js` las incluya sigue **no verificado**.

## 6. Política CSP propuesta

```html
<meta http-equiv="Content-Security-Policy"
      content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'">
```

La etiqueta debe ir dentro de `<head>`, antes del `<link>` y de los `<script>`, porque solo afecta a lo que se carga después de ella.

### 6.1. Qué hace cada directiva

| Directiva | Valor | Motivo |
|---|---|---|
| `default-src` | `'none'` | Bloquea por defecto todo lo que no se permita expresamente |
| `script-src` | `'self'` | Solo scripts del mismo origen (`index.html:54-55` y `playground.js:596`). No incluye `unsafe-eval` ni `unsafe-inline` |
| `style-src` | `'self'` | Solo hojas de estilo del mismo origen (`index.html:7`) |
| `img-src` | `'self' data:` | No hay imágenes hoy; deja margen para imágenes locales o `data:` |
| `connect-src` | `'none'` | El playground no usa `fetch`, XHR ni WebSocket (sección 4) |
| `base-uri` | `'none'` | Impide que una etiqueta `<base>` inyectada cambie las rutas relativas |
| `form-action` | `'none'` | El formulario nunca se envía (`index.html:32` no tiene acción y los botones son `type="button"`) |
| `object-src` | `'none'` | No se usan `<object>`, `<embed>` ni `<applet>` |

No hay scripts de otros orígenes, por lo que no se necesitan excepciones ni hashes.

### 6.2. Qué dejaría de funcionar con esta política

| Elemento | Ubicación | Efecto |
|---|---|---|
| `compileExpression` | `playground.js:216`, `comparacion.js:155` | `new Function` queda bloqueado: los campos `f(x)` dejan de funcionar |
| `<style>` inyectado | `comparacion.js:557-613` | Los estilos del panel de comparación quedan bloqueados por `style-src 'self'` |

**Hallazgo:** esta política no se puede aplicar tal cual sin romper el playground. Primero hay que reemplazar la evaluación de expresiones y mover los estilos a `playground.css` (sección 7). Por eso este documento la propone, pero no la aplica.

### 6.3. Limitaciones de la meta-etiqueta

La meta-etiqueta no admite `frame-ancestors`, `report-uri` ni `sandbox`, que solo funcionan como cabecera HTTP. Si el sitio se publica en GitHub Pages, que no permite cabeceras personalizadas, la meta-etiqueta es la opción disponible y esas tres directivas no se pueden aplicar.

## 7. Recomendaciones

| Prioridad | Recomendación | Ubicación |
|---|---|---|
| Alta | Reemplazar `new Function` por un evaluador de expresiones propio (un *parser*) que acepte solo números, `x`, `y`, operadores y las funciones permitidas (`sin`, `cos`, `tan`, `exp`, `log`, `sqrt`, `abs`, `pow`, `pi`, `e`). Elimina el auto-XSS y permite adoptar la política CSP | `playground.js:216`, `comparacion.js:155` |
| Alta | Mover los estilos del panel de comparación a `playground.css` y quitar `inyectarEstilos` | `comparacion.js:557-613`, `645` |
| Media | Agregar la meta-etiqueta CSP de la sección 6 una vez resueltas las dos anteriores, y verificar el playground en el navegador con la consola abierta | `playground/index.html` |
| Media | Construir el panel de comparación con `createElement` en lugar de `innerHTML`, para que no exista ninguna asignación con contenido | `comparacion.js:651-708` |
| Baja | Usar `replaceChildren()` en lugar de `innerHTML = ''` y agregar una regla de lint que prohíba `innerHTML`, para que no se introduzca una inserción insegura sin avisar | `playground.js:316`, `494`, `495`; `comparacion.js:386`, `772`, `773` |
| Baja | Mostrar `error.message` en lugar de `error.stack` para no exponer rutas internas | `playground.js:561` |
| Informativa | Corregir la inconsistencia del bundle: el playground espera `dist/chuspanumeric.umd.js`, pero la configuración de Rollup no lo genera (sección 5.4) | `rollup.config.mjs`, `index.html:54` |

Estas recomendaciones no se aplican en este issue.

## 8. Comandos reproducibles

Ejecutar desde la raíz del repositorio, sobre la rama `dev`. El comando `set +H` evita que Bash interprete los signos `!` del patrón.

```bash
set +H

# 1. Escrituras con innerHTML y otras APIs que interpretan HTML
grep -nE "innerHTML|outerHTML|insertAdjacentHTML|document\.write|DOMParser|createContextualFragment" playground/*.js playground/index.html

# 2. Escrituras con textContent
grep -nE "textContent|innerText" playground/*.js

# 3. Atributos, estilos, canvas y carga dinámica de scripts
grep -nE "setAttribute|\.style\.|style=|cssText|fillText|createElement\((.)style|\.src *=" playground/*.js playground/index.html

# 4. Fuentes de entrada: URL, almacenamiento y red (no debe haber coincidencias)
grep -nE "location|URLSearchParams|document\.referrer|hash|history\.|localStorage|sessionStorage|postMessage|fetch\(|XMLHttpRequest|WebSocket" playground/*.js playground/index.html

# 5. Evaluación de código y parseo
grep -nE "eval\(|new Function|JSON\.parse" playground/*.js

# 6. Recursos externos en el CSS (no debe haber coincidencias)
grep -nE "@import|url\(" playground/playground.css

# 7. Interpolaciones dentro de la plantilla de comparacion.js:651-708 (debe dar 0)
awk 'NR>=651 && NR<=708' playground/comparacion.js | grep -c '\${'

# 8. Configuración de Rollup: formatos que genera el build
grep -n "file:\|format:" rollup.config.mjs

# 9. Usos de new Function en el código fuente de la librería
grep -rnE "eval\(|new Function" src
```

Para reproducir la comprobación de la sección 5 sin tocar el repositorio:

```bash
node --input-type=module <<'EOF'
function normalizeExpression(expression) { return String(expression).replace(/\^/g, "**"); }
function compileExpression(expression) {
  const normalized = normalizeExpression(expression);
  return new Function("x", "y", `
      "use strict";
      const sin = Math.sin;
      return (${normalized});
      `);
}
globalThis.marca = "NO ejecutado";
console.log("normal    :", compileExpression("x^2 - 2")(3));
compileExpression("0) || (globalThis.marca = 'EJECUTADO') || (0")(1);
console.log("inyectada :", globalThis.marca);
console.log("globalThis:", compileExpression("typeof globalThis")(1));
EOF
```

Resultado esperado: `normal : 7`, `inyectada : EJECUTADO` y `globalThis: object`.