# Auditoría de Licencias de Terceros y Bundle Distribuido (`THIRD-PARTY-LICENSES.md`)

## 1. Propósito y alcance

Este documento registra la auditoría formal de licencias de las dependencias declaradas en `package.json` para **ChuspaNumeric** (`chuspanumeric` `v1.0.0`, distribuido bajo licencia **MIT**), evaluando su compatibilidad con **MIT**, los requisitos de atribución al distribuir el paquete y los artefactos generados en `dist/`.

---

## 2. Dependencias de runtime (`dependencies`)

| Paquete | Versión en `package.json` | Licencia | Compatible con MIT | ¿Entra en distribución (`dist/` / npm)? | Enlaces oficiales |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `mathjs` | `^15.3.0` | Apache-2.0 | Sí | Sí (dependencia de runtime declarada en `package.json`; verificar inclusión/exclusión en bundle según configuración de Rollup) | [Sitio oficial](https://mathjs.org/) · [Repositorio](https://github.com/josdejong/mathjs) · [Licencia Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0) |

---

## 3. Herramientas de desarrollo (`devDependencies`)

| Paquete | Versión en `package.json` | Licencia | Compatible con MIT | ¿Entra en distribución (`dist/` / npm)? | Enlaces oficiales |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `@eslint/js` | `^10.0.1` | MIT | Sí | No (herramienta de lint en desarrollo) | [Repositorio ESLint](https://github.com/eslint/eslint) · [Licencia MIT](https://opensource.org/licenses/MIT) |
| `eslint` | `^10.16.0` | MIT | Sí | No (herramienta de análisis estático en desarrollo) | [Sitio oficial](https://eslint.org/) · [Repositorio](https://github.com/eslint/eslint) |
| `globals` | `^17.14.0` | MIT | Sí | No (definiciones de globales para entorno de desarrollo/test) | [Repositorio](https://github.com/sindresorhus/globals) · [Licencia MIT](https://opensource.org/licenses/MIT) |
| `husky` | `^9.1.7` | MIT | Sí | No (*Git hooks* locales de desarrollo) | [Sitio oficial](https://typicode.github.io/husky/) · [Repositorio](https://github.com/typicode/husky) |
| `jest` | `^30.5.2` | MIT | Sí | No (*framework* de pruebas unitarias en desarrollo) | [Sitio oficial](https://jestjs.io/) · [Repositorio](https://github.com/jestjs/jest) |
| `lint-staged` | `^17.6.3` | MIT | Sí | No (ejecutor de linters sobre archivos en *staging*) | [Repositorio](https://github.com/lint-staged/lint-staged) · [Licencia MIT](https://opensource.org/licenses/MIT) |
| `madge` | `^8.0.0` | MIT | Sí | No (verificación de dependencias circulares en desarrollo) | [Repositorio](https://github.com/pahen/madge) · [Licencia MIT](https://opensource.org/licenses/MIT) |
| `prettier` | `^3.10.1` | MIT | Sí | No (formateador de código en desarrollo) | [Sitio oficial](https://prettier.io/) · [Repositorio](https://github.com/prettier/prettier) |
| `rollup` | `^4.69.2` | MIT | Sí | No (empaquetador de *build* para generar `dist/`) | [Sitio oficial](https://rollupjs.org/) · [Repositorio](https://github.com/rollup/rollup) |

---

## 4. Paquete distribuido (`dist/`) vs. herramientas de desarrollo

* **Qué entra en la distribución del paquete (`"files": ["dist", "src", "README.md", "LICENSE"]`)**:
  * Artefactos de salida en `dist/` (`dist/chuspanumeric.cjs`, `dist/chuspanumeric.esm.js` y variantes generadas por `npm run build` / Rollup), además de `src/`, `README.md` y `LICENSE`.
  * En runtime, `package.json` declara `mathjs` (`^15.3.0`, licencia **Apache-2.0**). Si una distribución o *bundle* incluye código de `mathjs` o se distribuye junto a él, debe conservarse el aviso de copyright y los términos de **Apache-2.0** (incluido su archivo `NOTICE` si aplica), además del aviso **MIT** de `ChuspaNumeric`.
* **Qué es exclusivamente de desarrollo (`devDependencies`)**:
  * `eslint`, `@eslint/js`, `globals`, `husky`, `jest`, `lint-staged`, `madge`, `prettier` y `rollup` se utilizan en entornos locales o de integración continua para *lint*, formateo, pruebas, auditoría de dependencias circulares y compilación del *bundle*; no forman parte del runtime del consumidor final cuando se instala la librería.

---

## 5. Requisitos de atribución al distribuir `dist/`

1. **Licencia MIT de `ChuspaNumeric`**: al redistribuir el código o los artefactos de `ChuspaNumeric`, se debe incluir el texto íntegro de la licencia **MIT** y el aviso de copyright correspondiente en las copias o porciones sustanciales distribuidas.
2. **Atribución de `mathjs` (Apache-2.0)**: al distribuir o empaquetar dependencias bajo **Apache-2.0** (como `mathjs`), se debe mantener su aviso de copyright, una copia de la licencia Apache-2.0, conservar cualquier archivo `NOTICE` relevante y documentar de forma visible los cambios realizados si se modifican archivos derivados.
3. **Compatibilidad general**: tanto **MIT** como **Apache-2.0** son licencias permisivas compatibles entre sí a nivel de uso e integración en proyectos de software, siempre que se respeten las condiciones de atribución de cada licencia.

---

## 6. Comando de verificación de licencias y auditoría de seguridad

Para separar la **auditoría de vulnerabilidades** (`npm audit`) de la **comprobación de licencias declaradas en `package.json`** (tanto en `dependencies` como en `devDependencies`), puedes ejecutar en la raíz del repositorio:

1. **Auditoría de vulnerabilidades en dependencias de runtime** (comprueba vulnerabilidades conocidas, no licencias):

```bash
npm audit --omit=dev
```
2. **Comprobación de licencias declaradas en `package.json`** (revisa los paquetes declarados en `dependencies` y `devDependencies` y sus licencias instaladas en `node_modules`):

```bash
node -e '
const fs = require("fs");
const path = require("path");
const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
const groups = [
  ["dependencies", pkg.dependencies || {}],
  ["devDependencies", pkg.devDependencies || {}]
];
for (const [group, deps] of groups) {
  console.log("=== " + group + " ===");
  for (const name of Object.keys(deps)) {
    const depPkgPath = path.join("node_modules", name, "package.json");
    if (fs.existsSync(depPkgPath)) {
      const depPkg = JSON.parse(fs.readFileSync(depPkgPath, "utf8"));
      console.log(`${name} (${deps[name]}): ${depPkg.license || "desconocida"}`);
    } else {
      console.log(`${name} (${deps[name]}): no instalado en node_modules`);
    }
  }
}
'
```