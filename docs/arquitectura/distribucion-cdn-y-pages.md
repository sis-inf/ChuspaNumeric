# Arquitectura de distribución: npm, CDN y GitHub Pages

## 1. Visión general de la arquitectura

La distribución de **ChuspaNumeric** combina tres capas complementarias para servir el paquete y su *playground* / documentación estática sin infraestructura de servidores propia:

* **Registro `npm` (`chuspanumeric`)**: fuente canónica de versiones inmutables publicadas mediante *releases* semánticos (`semver`).
* **CDNs públicos (`jsDelivr` y `unpkg`)**: red global de entrega de archivos del paquete publicado en `npm` (incluyendo el bundle UMD `dist/chuspanumeric.umd.cjs` / build generado), con caché en el borde (*edge*) y soporte para verificación de integridad mediante **Subresource Integrity (SRI)**.
* **GitHub Pages**: alojamiento estático para la documentación y el *playground* interactivo, conectando la experiencia web con la librería publicada.

---

## 2. Publicación y consumo vía `npm`

### Publicación de versiones
1. Se consolida el código y la build de distribución en la rama correspondiente (`dev` -> `main` según el flujo de *release* del repositorio) y se verifica que el paquete incluya los archivos de entrada y el bundle UMD esperado (`dist/chuspanumeric.umd.cjs`).
2. Se incrementa la versión en `package.json` siguiendo SemVer (`MAJOR.MINOR.PATCH`) y se publica en `npm` (`npm publish`).
3. Cada versión publicada en `npm` queda congelada bajo su número exacto (por ejemplo, `@<version>`), evitando mutaciones silenciosas en artefactos ya publicados.

### Consumo como dependencia
* **En proyectos con bundler / Node / ESM**:
  ```bash
  npm install chuspanumeric