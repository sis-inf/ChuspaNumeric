# Auditoría de accesibilidad y diseño responsive del Playground

## 1. Objetivo

Evaluar la accesibilidad y el comportamiento responsive del Playground web de ChuspaNumeric, identificando aspectos que cumplen con las recomendaciones WCAG 2.2 nivel AA y oportunidades de mejora en su estructura HTML y estilos CSS.

La auditoría considera el contraste de colores, la asociación de etiquetas, los anuncios de contenido dinámico, la navegación mediante teclado y la visualización en dispositivos móviles.

## 2. Alcance

Se revisaron los siguientes archivos:

- `playground/index.html`
- `playground/playground.css`

Como apoyo para verificar la generación dinámica de campos y la actualización de resultados, también se inspeccionó `playground/playground.js`.

La revisión fue estática, basada en el código fuente. No se realizó una prueba instrumental con lectores de pantalla ni una validación física en diferentes dispositivos.

## 3. Evaluación de accesibilidad WCAG AA

### 3.1. Contraste de colores

Se analizaron las principales combinaciones de colores declaradas en las variables CSS y en los estados de la interfaz.

El criterio WCAG 1.4.3 establece una relación mínima de contraste de 4.5:1 para texto normal y 3:1 para texto grande.

| Combinación | Contraste | Evaluación |
|---|---:|---|
| Botón principal (#2563eb) y blanco (#ffffff) | 5.17:1 | Cumple |
| Texto secundario (#657089) y blanco (#ffffff) | 4.96:1 | Cumple |
| Texto azul oscuro (#1d4ed8) y fondo (#eef2ff) | 5.99:1 | Cumple |
| Texto de error (#b91c1c) y fondo (#fee2e2) | 5.30:1 | Cumple |
| Texto de éxito (#166534) y fondo (#dcfce7) | 6.49:1 | Cumple |
| Texto de salida (#e5edff) y fondo (#101827) | 15.13:1 | Cumple |

**Hallazgo:** las combinaciones evaluadas cumplen el mínimo WCAG AA para texto normal. Se recomienda conservar estas relaciones de contraste al introducir nuevos colores o estados visuales.

### 3.2. Asociación de etiquetas

**Estado: Cumple parcialmente, con evidencia favorable.**

En `index.html`, el selector de métodos utiliza:

- `<label for="method-select">`
- `<select id="method-select">`

La asociación es correcta.

En `playground.js`, los campos dinámicos también generan etiquetas mediante `label.setAttribute("for", field.name)` y asignan el mismo identificador al control mediante `input.id = field.name`.

**Recomendación:** mantener esta asociación en cualquier nuevo campo y agregar `aria-describedby` al selector para relacionarlo con la descripción del método.

### 3.3. Regiones dinámicas y anuncios accesibles

**Estado: Requiere corrección.**

Se identificaron dos elementos que actualizan su contenido dinámicamente:

- `#raw-output`: muestra los resultados y errores de ejecución.
- `#bundle-status`: informa si el bundle UMD se ha cargado correctamente.

En el HTML actual ninguno declara `aria-live`.

En JavaScript se actualizan mediante `textContent`, pero estos cambios no cuentan con una región viva explícita que facilite su anuncio automático por lectores de pantalla.

**Recomendación:** incorporar una región de estado accesible para comunicar los cambios importantes de ejecución. En `#bundle-status` se puede utilizar `role="status"` y `aria-live="polite"`. Para los resultados de `#raw-output`, se debe evaluar si conviene anunciar el contenido completo o utilizar una región independiente que comunique brevemente que los resultados se han actualizado.

### 3.4. Navegación exclusiva mediante teclado

**Estado: Cumple parcialmente, requiere validación adicional.**

Los controles utilizados son elementos HTML nativos:

- Selector `<select>`.
- Campos `<input>`.
- Áreas de texto `<textarea>`.
- Botones `<button>`.

Estos controles ofrecen interacción nativa mediante teclado.

Sin embargo, en el CSS no se define un estilo específico para `:focus-visible`.

**Recomendaciones:**

- Definir indicadores de foco visibles y suficientemente contrastados.
- Mantener un orden lógico de navegación mediante Tab y Shift + Tab.
- Verificar que todos los controles puedan utilizarse sin ratón.
- Comprobar que el foco no quede oculto ni atrapado.
- Verificar el acceso por teclado al contenido desplazable de la tabla.

### 3.5. Estructura semántica

**Estado: Cumple parcialmente.**

Aspectos positivos:

- Se declara `lang="es"` en el elemento HTML.
- Se utiliza un elemento principal `<main>`.
- Existe una jerarquía de encabezados con `<h1>` y `<h2>`.
- Los controles principales utilizan elementos HTML nativos.

Aspectos mejorables:

- La tabla no contiene un elemento `<caption>`.
- Los encabezados `<th>` no especifican `scope="col"`.

**Recomendación:** incorporar un título descriptivo a la tabla y especificar el alcance de sus encabezados.

## 4. Evaluación del diseño responsive

### 4.1. Distribución del contenido

**Estado: Cumple.**

El contenedor `.app` utiliza:

`width: min(1100px, calc(100% - 32px));`

Esto permite limitar el ancho máximo y conservar márgenes laterales.

Los paneles utilizan una distribución flexible y mantienen separación entre los elementos.

### 4.2. Formulario en dispositivos móviles

**Estado: Cumple parcialmente, pendiente de validación en navegador.**

La hoja de estilos incorpora una media query:

`@media (max-width: 720px)`

Dentro de ella, el formulario cambia a una sola columna mediante:

`grid-template-columns: 1fr;`

Esto facilita la visualización de los campos en pantallas pequeñas.

Los botones también utilizan `flex-wrap: wrap`, permitiendo que se distribuyan en varias líneas cuando el espacio disponible es reducido.

### 4.3. Tabla de resultados

**Estado: Cumple parcialmente.**

La tabla `#result-table` está dentro de `.table-wrapper`, que utiliza:

`overflow: auto;`

Esta propiedad permite el desplazamiento cuando el contenido supera el espacio disponible.

Sin embargo, no se establece un ancho mínimo para la tabla y el contenedor no tiene una configuración explícita para facilitar el desplazamiento mediante teclado.

**Recomendaciones:**

- Evaluar un ancho mínimo adecuado para la tabla.
- Mantener el desplazamiento horizontal dentro del contenedor.
- Incorporar `tabindex="0"` y un nombre accesible al contenedor.
- Verificar que no se produzca desbordamiento horizontal en toda la página.
- Comprobar que las columnas y sus datos sigan siendo comprensibles en móviles.

## 5. Checklist WCAG AA

| Criterio | Estado | Observación |
|---|---|---|
| 1.1.1 Contenido no textual | Pendiente de validar | No se realizó una evaluación completa de contenido no textual. |
| 1.3.1 Información y relaciones | Parcial | Revisar encabezados y semántica de tabla. |
| 1.4.3 Contraste mínimo | Cumple en pares evaluados | Las combinaciones analizadas superan 4.5:1. |
| 1.4.10 Reajuste | Parcial | La estructura es responsive, pero falta probar el resultado real a 320 px. |
| 1.4.11 Contraste no textual | Pendiente de validar | Falta evaluar bordes, controles e indicadores visuales. |
| 2.1.1 Teclado | Parcial | Los controles son nativos; falta validar el recorrido completo. |
| 2.4.3 Orden del foco | Pendiente de validar | Requiere prueba práctica con teclado. |
| 2.4.7 Foco visible | Parcial | No existe una regla explícita `:focus-visible`. |
| 2.4.11 Foco no oculto (mínimo) | Pendiente de validar | Requiere comprobación en navegador. |
| 3.3.2 Etiquetas o instrucciones | Cumple en controles revisados | Las etiquetas se asocian mediante `for` e `id`. |
| 4.1.2 Nombre, función y valor | Pendiente de validar | Verificar los nombres, funciones y valores de los controles de interfaz, incluidos los campos generados dinámicamente. |
| 4.1.3 Mensajes de estado | Requiere corrección | Faltan regiones vivas en los mensajes dinámicos. |

Los estados pendientes no representan incumplimientos confirmados; indican aspectos que requieren pruebas adicionales.

## 6. Lista priorizada de correcciones HTML/CSS

### Prioridad alta

1. **Anuncios de resultados:** incorporar una región de estado accesible para comunicar las actualizaciones importantes de ejecución.
2. **Indicadores de foco:** incorporar reglas `:focus-visible` para botones, campos y selector.
3. **Tabla accesible mediante teclado:** permitir el acceso por tabulación al contenedor desplazable de resultados.

### Prioridad media

4. **Nombre accesible del contenedor:** incorporar una etiqueta descriptiva al contenedor `.table-wrapper`.
5. **Encabezados de tabla:** incorporar `scope="col"` en los elementos `<th>` generados dinámicamente desde JavaScript.
6. **Relación entre descripción y selector:** asociar `#method-description` con `#method-select` mediante `aria-describedby`.
7. **Título de tabla:** incorporar un `<caption>` descriptivo.

### Prioridad baja

8. **Pruebas responsive:** verificar el comportamiento a 320 px, 375 px, 720 px y 1024 px.
9. **Pruebas de teclado y lector de pantalla:** validar el recorrido del foco y los anuncios de resultados.
10. **Contraste adicional:** evaluar los bordes, indicadores de foco y estados visuales restantes.

## 7. Conclusión

El Playground de ChuspaNumeric presenta una base favorable de accesibilidad y diseño responsive. Utiliza etiquetas correctamente asociadas, controles HTML nativos, una estructura semántica básica y una distribución adaptable a pantallas pequeñas.

Las principales oportunidades de mejora se encuentran en los anuncios de contenido dinámico, los indicadores explícitos de foco y la accesibilidad de la tabla de resultados.

La implementación de las correcciones priorizadas permitirá fortalecer la experiencia de usuarios que utilizan teclado, lectores de pantalla y dispositivos móviles.

Esta auditoría constituye una revisión estática del código fuente y no debe interpretarse como una certificación completa de conformidad WCAG 2.2 AA.