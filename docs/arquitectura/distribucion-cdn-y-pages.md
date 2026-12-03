# Arquitectura de distribución: npm, CDN y GitHub Pages

## 1. Visión general de la arquitectura

La distribución de **ChuspaNumeric** combina tres capas complementarias para servir el paquete y su *playground* / documentación estática sin infraestructura de servidores propia:

* **Registro `npm` (`chuspanumeric`)**: fuente canónica de versiones inmutables publicadas mediante *releases* semánticos (`semver`).
* **CDNs públicos (`jsDelivr` y `unpkg`)**: red global de entrega de archivos del paquete publicado en `npm` (incluyendo el bundle UMD `chuspanumeric.js` / build generado), con caché en el borde (*edge*) y soporte para verificación de integridad mediante **Subresource Integrity (SRI)**.
* **GitHub Pages**: alojamiento estático para la documentación y el *playground* interactivo, conectando la experiencia web con la librería publicada.

---

## 2. Publicación y consumo vía `npm`

### Publicación de versiones
1. Se consolida el código y la build de distribución en la rama correspondiente (`dev` -> `main` según el flujo de *release* del repositorio) y se verifica que el paquete incluya los archivos de entrada y el bundle UMD esperado.
2. Se incrementa la versión en `package.json` siguiendo SemVer (`MAJOR.MINOR.PATCH`) y se publica en `npm` (`npm publish`).
3. Cada versión publicada en `npm` queda congelada bajo su número exacto (por ejemplo, `@<version>`), evitando mutaciones silenciosas en artefactos ya publicados.

### Consumo como dependencia
* **En proyectos con bundler / Node / ESM**:
  ```bash
  npm install chuspanumeric
  ```
* **Fijando versión exacta en producción**:
  ```bash
  npm install chuspanumeric@1.0.0
  ```

---

## 3. Consumo vía CDN (`jsDelivr` / `unpkg`) y Subresource Integrity (SRI)

Cuando se consume `chuspanumeric.js` directamente en el navegador mediante `<script>`, es fundamental **fijar una versión exacta** (evitando `@latest` o rangos flotantes como `^` o `~` si se usa SRI) y declarar `crossorigin="anonymous"` junto con el atributo `integrity`.

### Comando exacto para calcular el hash SRI SHA-384 del bundle UMD
Desde una terminal Bash / Git Bash, posicionado sobre el archivo del bundle UMD (por ejemplo `dist/chuspanumeric.js` o `chuspanumeric.js`):

```bash
echo "sha384-$(openssl dgst -sha384 -binary dist/chuspanumeric.js | openssl base64 -A)"
```

*(Si el archivo UMD tiene otra ruta en el repositorio o build, reemplaza `dist/chuspanumeric.js` por la ruta exacta del bundle UMD).*

### Ejemplo de consumo en HTML con SRI (`SHA-384`)
```html
<script
  src="[https://cdn.jsdelivr.net/npm/chuspanumeric](https://cdn.jsdelivr.net/npm/chuspanumeric)@<version>/dist/chuspanumeric.js"
  integrity="sha384-<HASH_BASE64_SHA384>"
  crossorigin="anonymous"
></script>
```

También puede consultarse el mismo paquete vía `unpkg` bajo su versión fijada (`https://unpkg.com/chuspanumeric@<version>/...`), manteniendo siempre la misma versión exacta y su hash `sha384-...` correspondiente a los bytes exactos servidos.

---

## 4. Despliegue y consumo en GitHub Pages

**GitHub Pages** sirve el sitio estático / *playground* del proyecto directamente desde el repositorio de GitHub:

* El *playground* estático puede consumir `chuspanumeric.js` desde CDN (fijando versión + SRI) o desde los artefactos estáticos publicados en el sitio de Pages, manteniendo la interfaz ligera y sin necesidad de *backend*.
* Las rutas relativas dentro de GitHub Pages deben ser compatibles con el subdirectorio del repositorio (cuando el sitio no está en la raíz `/` de un dominio personalizado).

---

## 5. Análisis de costos (tier gratuito)

| Componente | Modelo en tier gratuito | Consideraciones prácticas |
| :--- | :--- | :--- |
| **npm (paquetes públicos)** | Gratuito para paquetes públicos `open source`. | Requiere mantener credenciales/tokens seguros en CI y respetar políticas de publicación de `npm`. |
| **jsDelivr / unpkg** | Gratuito para proyectos *open source* y consumo público web. | No ofrecen SLA contractual de disponibilidad; conviene fijar versión y validar comportamiento ante fallos de red o CDN. |
| **GitHub Pages** | Gratuito en repositorios públicos (con límites de ancho de banda, tamaño de sitio y builds/hora de GitHub). | Ideal para documentación y *playground* estático; evitar subir archivos pesados o binarios grandes al historial. |

---

## 6. Estrategia de caché e invalidación

* **Caché inmutable por versión (`immutable`)**: las URLs que apuntan a una versión específica (por ejemplo `@1.2.3`) representan artefactos inmutables; pueden cachearse por periodos largos (hasta 1 año / `immutable`) sin riesgo de que cambie el contenido de esa versión.
* **Referencias flotantes / alias (`@latest`, rangos semver o rutas sin versión)**: no son inmutables y no deben combinarse con hashes SRI fijos, ya que al publicarse una nueva versión el contenido cambia y el hash `sha384-...` dejaría de coincidir.
* **Invalidación y actualización**:
  * Para desplegar cambios de código o del bundle UMD, se publica una **nueva versión** en `npm` y se actualiza la versión fijada (y su hash SRI SHA-384) en el HTML / *playground*.
  * En **GitHub Pages**, los archivos HTML/manifest se actualizan en cada despliegue desde la rama/workflow configurado, con tiempos de caché cortos en el navegador para recoger nuevas referencias de versión con rapidez.

---

## 7. Checklist de verificación

* [ ] El archivo `docs/arquitectura/distribucion-cdn-y-pages.md` existe y documenta `npm`, CDN (`jsDelivr` / `unpkg`) con SRI y GitHub Pages.
* [ ] Se incluye el comando exacto para obtener el hash SRI `SHA-384` en Base64 del bundle UMD.
* [ ] Se analiza el uso en tier gratuito y la estrategia de caché inmutable por versión e invalidación.
* [ ] Se verificó el hash `sha384-...` contra el archivo exacto del bundle UMD antes de publicar el HTML.
* [ ] No se modificó ningún archivo fuera de `docs/arquitectura/distribucion-cdn-y-pages.md`.
* [ ] El Pull Request se abre contra la rama `dev` (no contra `main`).