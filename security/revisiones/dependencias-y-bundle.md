# Revisión de dependencias npm y bundle UMD

## 1. Objetivo

Auditar las dependencias de ChuspaNumeric y el bundle que se distribuye, para verificar licencias, vulnerabilidades conocidas, dependencias transitivas de `mathjs` y el tamaño y la superficie de lo que se publica.

La revisión responde a cuatro preguntas:

- ¿Qué dependencias son de runtime y cuáles solo de desarrollo?
- ¿Las licencias son compatibles con la licencia MIT del proyecto?
- ¿Qué reporta `npm audit` y a qué parte del árbol afecta?
- ¿El bundle distribuido incluye código de desarrollo?

**Versión analizada:** todas las cifras de este informe se midieron sobre el commit `d4d51d9` de `dev` (`d4d51d95c6a5881e36d053ec92fc70710c881270`, del 2026-12-01, merge del PR #1953), después de ejecutar `npm ci`. Este informe reemplaza a las versiones anteriores, que se habían medido sobre commits anteriores de `dev`.

## 2. Alcance

Se revisaron los siguientes archivos:

- `package.json`
- `package-lock.json`
- `rollup.config.mjs`

Como apoyo, se inspeccionaron `LICENSE`, `src/index.js`, `src/cli/`, los flujos de `.github/workflows/` y los bundles generados en `dist/`.

La revisión se hizo con comandos de solo lectura. No se modificó ningún archivo del proyecto. Los comandos para reproducirla están en la sección 10.

## 3. Entorno de la revisión

| Elemento | Valor |
|---|---|
| Fecha | 1 de diciembre de 2026 |
| Node.js | v24.19.0 |
| npm | 11.17.0 |
| Base analizada | `upstream/dev`, commit `d4d51d9` (`d4d51d95c6a5881e36d053ec92fc70710c881270`) |
| `lockfileVersion` | 3 |
| Instalación | `npm ci` (el árbol instalado coincide con `package-lock.json`) |

## 4. Dependencias de runtime frente a desarrollo

### 4.1. Resumen

| Tipo | Paquetes |
|---|---:|
| Runtime | 10 |
| Desarrollo | 531 |
| **Total en el lock** | **541** |

### 4.2. Dependencias directas

| Paquete | Rango en `package.json` | Versión en el lock | Tipo | Licencia |
|---|---|---|---|---|
| `mathjs` | `^15.2.0` | 15.2.0 | runtime | Apache-2.0 |
| `@eslint/js` | `^10.0.1` | 10.0.1 | desarrollo | MIT |
| `eslint` | `^10.15.0` | 10.15.0 | desarrollo | MIT |
| `globals` | `^17.14.0` | 17.14.0 | desarrollo | MIT |
| `husky` | `^9.1.7` | 9.1.7 | desarrollo | MIT |
| `jest` | `^30.5.2` | 30.5.2 | desarrollo | MIT |
| `lint-staged` | `^17.6.1` | 17.6.1 | desarrollo | MIT |
| `madge` | `^8.0.0` | 8.0.0 | desarrollo | MIT |
| `prettier` | `^3.10.1` | 3.10.1 | desarrollo | MIT |
| `rollup` | `^4.68.8` | 4.68.8 | desarrollo | MIT |

### 4.3. Dependencias transitivas de runtime

Todas cuelgan de `mathjs`:

| Paquete | Versión | Licencia |
|---|---|---|
| `@babel/runtime` | 7.29.7 | MIT |
| `complex.js` | 2.4.3 | MIT |
| `decimal.js` | 10.6.0 | MIT |
| `escape-latex` | 1.2.0 | MIT |
| `fraction.js` | 5.3.4 | MIT |
| `javascript-natural-sort` | 0.7.1 | MIT |
| `seedrandom` | 3.0.5 | MIT |
| `tiny-emitter` | 2.1.0 | MIT |
| `typed-function` | 4.2.2 | MIT |

**Hallazgo:** el árbol de runtime es pequeño (una dependencia directa y nueve transitivas). `mathjs` no llega a ninguno de los tres bundles (ver sección 7.3), pero sí lo importan `src/cli/trazo-cli.js`, que es el archivo declarado en `bin`, y `src/utils/parser_expresiones.js`. Por eso su presencia en `dependencies` está justificada mientras la CLI se publique con el paquete.

## 5. Compatibilidad de licencias

### 5.1. Licencia del proyecto

`LICENSE` y el campo `license` de `package.json` declaran MIT (Copyright 2026 SIS-INF).

### 5.2. Runtime

`mathjs` usa Apache-2.0 y las nueve dependencias transitivas usan MIT. Ambas son licencias permisivas y compatibles con distribuir ChuspaNumeric bajo MIT.

Apache-2.0 exige conservar su aviso de licencia y su archivo `NOTICE` si se redistribuye código de `mathjs`. Hoy no se redistribuye, porque los bundles no lo incluyen. Si en el futuro se empaqueta `mathjs` dentro de un bundle, habrá que incluir esos avisos.

### 5.3. Desarrollo

| Licencia | Paquetes |
|---|---:|
| MIT | 433 |
| ISC | 36 |
| Apache-2.0 | 20 |
| BlueOak-1.0.0 | 13 |
| BSD-3-Clause | 13 |
| BSD-2-Clause | 11 |
| CC-BY-4.0 | 1 |
| MPL-2.0 | 1 |
| 0BSD | 1 |
| (BSD-2-Clause OR MIT OR Apache-2.0) | 1 |
| (MIT OR CC0-1.0) | 1 |
| **Total** | **531** |

**Hallazgo:** no hay licencias copyleft fuertes. Las dos licencias menos comunes corresponden a un solo paquete cada una, y ambos son dependencias de desarrollo que no se distribuyen:

| Licencia | Paquete | Versión |
|---|---|---|
| MPL-2.0 (copyleft débil, a nivel de archivo) | `postcss-values-parser` (cadena de `madge`) | 6.0.2 |
| CC-BY-4.0 (atribución) | `caniuse-lite` | 1.0.30001814 |

## 6. Revisión de `npm audit`

### 6.1. Solo runtime

`npm audit --omit=dev` reporta **0 vulnerabilidades**.

### 6.2. Árbol completo

`npm audit` reporta **23 vulnerabilidades**: 19 moderadas, 3 altas y 1 crítica. Todas están en dependencias de desarrollo.

La revisión inicial (30 de noviembre de 2026) reportaba 22: 19 moderadas y 3 altas. La diferencia corresponde a un advisory adicional, `cross-spawn` (crítica). Además, `glob` y `minimatch` tienen ahora un segundo advisory cada uno.

| Paquetes | Severidad | Advisory | Origen | Corrección según `npm audit` |
|---|---|---|---|---|
| `cross-spawn` (7.0.0 – 7.0.6; instalada la 7.0.6) | Crítica | GHSA-ghv9-86vm-4v8m | `eslint` y `jest` (por `foreground-child` y `execa`) | `npm audit fix` |
| `nanoid` (<= 3.3.17) | Alta | GHSA-28wg-ghj8-5hjv, GHSA-2v37-7h3g-55p8 | `madge` → `dependency-tree` → `precinct` → `postcss` | `npm audit fix` |
| `postcss` (<= 8.5.22) | Alta | GHSA-fxqj-rqcc-2cmp, GHSA-r28c-9q8g-f849 | `madge` → `dependency-tree` → `precinct` | `npm audit fix` |
| `source-map-js` (1.0.0 – 1.2.1) | Alta | GHSA-68fv-2mgg-jv7q | `madge` → `dependency-tree` → `precinct` | `npm audit fix` |
| `glob` (9.0.0 – 14.0.5) | Moderada | GHSA-3g3m-2fjr-6pw4, GHSA-qxr8-q827-836c | Cadena de `jest` (`test-exclude`) | `--force` (propone `jest@30.4.2`) |
| `minimatch` (7.0.0 – 11.0.7) | Moderada | GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4 | Cadena de `jest` y `@typescript-eslint/typescript-estree` | `--force` (propone `jest@30.4.2`) |
| `@typescript-eslint/typescript-estree` (6.16.0 – 8.72.2) | Moderada | Hereda los de `minimatch` | Dependencia de `minimatch` | `npm audit fix` |
| Cadena `jest`: `jest`, `@jest/core`, `@jest/expect`, `@jest/globals`, `@jest/reporters`, `@jest/transform`, `babel-jest`, `babel-plugin-istanbul`, `jest-circus`, `jest-cli`, `jest-config`, `jest-resolve-dependencies`, `jest-runner`, `jest-runtime`, `jest-snapshot`, `test-exclude` (16 paquetes) | Moderada | Sin advisory propio: heredan los de `glob` y `minimatch` | `jest` es dependencia directa | `--force` (propone `jest@30.4.2`) |

**Hallazgo:** ninguna vulnerabilidad afecta al código distribuido ni a quien instala la librería. Las tres altas provienen de `madge`, herramienta usada solo para detectar dependencias circulares. La crítica proviene de `eslint` y `jest`, y las moderadas de `jest`.

`npm audit fix` resuelve la crítica y las tres altas sin cambios incompatibles. Para la cadena de `jest`, `glob` y `minimatch` solo ofrece `npm audit fix --force`, que instalaría `jest@30.4.2`, una versión anterior a la fijada en el lock (30.5.2) y marcada por npm como cambio mayor, por lo que no conviene aplicarlo sin revisión.

## 7. Bundle distribuido

### 7.1. Configuración

`rollup.config.mjs` define una entrada (`src/index.js`) y tres salidas, todas con source map: `dist/chuspanumeric.cjs` (`cjs`), `dist/chuspanumeric.esm.js` (`esm`) y `dist/chuspanumeric.umd.js` (`umd`, con el nombre global `ChuspaNumeric`). No usa plugins, no minifica y no declara dependencias externas.

`npm run build` genera los seis archivos (tres bundles y tres source maps). Durante la compilación, Rollup emite la advertencia "Mixing named and default exports", porque `src/index.js` usa exportaciones con nombre y por defecto a la vez y la configuración no fija `output.exports`.

### 7.2. Tamaños

| Archivo | Bytes |
|---|---:|
| `dist/chuspanumeric.cjs` | 295 983 |
| `dist/chuspanumeric.cjs.map` | 571 469 |
| `dist/chuspanumeric.esm.js` | 293 503 |
| `dist/chuspanumeric.esm.js.map` | 571 370 |
| `dist/chuspanumeric.umd.js` | 312 639 |
| `dist/chuspanumeric.umd.js.map` | 571 478 |

`npm pack --dry-run` lista **99 archivos**. El paquete pesa 579 298 bytes comprimido (579.3 kB) y 3 058 308 bytes descomprimido (3.1 MB).

| Contenido | Archivos | Tamaño descomprimido |
|---|---:|---|
| Raíz (`LICENSE`, `README.md`, `package.json`) | 3 | 9 096 B |
| `dist/` (3 bundles y 3 source maps) | 6 | 2 616 442 B (aprox. 86 %) |
| `src/` | 90 | aprox. 432 770 B (aprox. 14 %) |

Los tres source maps suman 1 714 317 bytes, aproximadamente el 56 % del tamaño descomprimido del paquete.

Los 90 archivos de `src/` se reparten así: `utils` (19), `integracion` (11), `lineales` (11), `no-lineales` (9), `interpolacion` (8), `matricial` (6), `cli` (5), `edo` (5), `diferencias` (4), `analisis` (3), `core` (3), `io` (3), `polinomios` (1), más `src/index.js` y `src/README.md`.

### 7.3. Verificación del contenido

| Verificación | Resultado |
|---|---|
| Apariciones de `mathjs` en `.cjs`, `.esm.js` y `.umd.js` | 0 en los tres |
| Referencias a `node:fs`, `node:os` o `node:worker_threads` | Sin coincidencias |
| Referencias a `jest`, `eslint`, `prettier`, `husky`, `madge`, `describe(` o `expect(` en el UMD | Sin coincidencias |

**Hallazgo:** los bundles no incluyen código de desarrollo ni dependencias de runtime. `mathjs` solo se importa en `src/utils/parser_expresiones.js` y `src/cli/trazo-cli.js`, y `src/index.js` no importa ninguno de los dos.

### 7.4. Observaciones sobre `package.json`

- `bin` apunta a `./src/cli/trazo-cli.js`. El archivo existe y comienza con `#!/usr/bin/env node`.
- `files` incluye `dist`, `src`, `README.md` y `LICENSE`. Como `exports` solo expone la entrada `.` (`require` y `import` hacia `dist/`), los archivos de `src/` no son accesibles como importaciones del paquete; en la práctica solo se usan a través de `bin`.
- El bundle UMD se genera con `npm run build`, pero no está expuesto en `exports`.
- `engines.node` declara `>=16`, pero `mathjs` 15.2.0 declara `>=18`.
- En CI, `ci.yml` instala con `npm install` (tras verificar que el lock esté sincronizado), mientras que `deploy.yml`, `pages.yml` y `release.yml` usan `npm ci`. Ningún flujo ejecuta `npm audit`.

## 8. Cambios frente a la revisión inicial

La revisión inicial (30 de noviembre de 2026) se hizo sobre un commit anterior de `dev`. Estado de sus puntos:

| Punto de la revisión inicial | Estado actual |
|---|---|
| `bin` apuntaba a `src/cli/chuspanumeric-cli.js`, que no existía | Resuelto: apunta a `src/cli/trazo-cli.js`, que existe |
| El UMD no lo generaba `npm run build` | Resuelto: está en `rollup.config.mjs` |
| `files` no incluía `src` (paquete de 9 archivos) | Cambió: ahora incluye `src` y el paquete tiene 99 archivos |
| `mathjs` no llega al bundle | Se mantiene, pero ahora la CLI publicada lo necesita |
| 539 paquetes en el lock (10 de runtime y 529 de desarrollo) | Ahora son 541 (10 y 531): se suman `@eslint/js` y `globals` |
| 22 vulnerabilidades, todas de desarrollo | Ahora son 23 (se suma 1 crítica), todas de desarrollo |
| `engines.node` desalineado con `mathjs` | Pendiente |
| Bundles sin minificar y source maps publicados | Pendiente (ahora son tres source maps) |
| Uso de `npm ci` y `npm audit` en CI | Parcial: falta en `ci.yml`; `npm audit` no se ejecuta |

## 9. Recomendaciones

1. **Alta: ejecutar `npm audit fix`** para resolver la vulnerabilidad crítica (`cross-spawn`) y las tres altas (`nanoid`, `postcss`, `source-map-js`) sin cambios incompatibles. Evitar `--force` sin revisar el cambio de versión de `jest`.
2. **Media: acotar `files`.** Publicar los 90 archivos de `src/` (aprox. 433 kB) solo es útil para la CLI, porque `exports` no los expone. Evaluar publicar únicamente `src/cli` y los módulos que `trazo-cli.js` importa, o documentar por qué se publica todo `src/`.
3. **Media: revisar los source maps.** Los tres suman 1.7 MB, el 56 % del paquete descomprimido. Valorar no publicarlos o publicarlos solo cuando sean necesarios.
4. **Media: minificar el bundle UMD**, que es el que se descarga en el navegador (312.6 kB). Implica agregar una dependencia de desarrollo (por ejemplo, un plugin de minificación para Rollup).
5. **Baja: fijar `output.exports: 'named'`** en `rollup.config.mjs` para eliminar la advertencia "Mixing named and default exports" y dejar explícita la forma del bundle.
6. **Baja: mantener `mathjs` en `dependencies`** mientras la CLI lo importe. Si la CLI se separa del paquete de la librería, reevaluar moverlo a `optionalDependencies` o `peerDependencies`.
7. **Baja: alinear `engines.node` con `mathjs`** (`>=18`).
8. **Baja: usar `npm ci` también en `ci.yml`** y agregar `npm audit --omit=dev` al flujo de CI (relacionado con el issue #1874).
9. **Baja: exponer el UMD** para uso por CDN, ya sea con un subpath en `exports` o con los campos `unpkg` y `jsdelivr`, si se quiere publicar como bundle de navegador.

## 10. Comandos reproducibles

En Git Bash, ejecutar antes `set +H` para que el carácter `!` no se interprete como historial de comandos. Para reproducir las cifras de este informe, ejecutar los comandos sobre el commit `d4d51d9` de `dev`.

```bash
# Commit de referencia
git log -1 --format="%H %h %ad %s" --date=short d4d51d9

# Entorno limpio y versiones
npm ci
node --version && npm --version

# Auditoría de vulnerabilidades
npm audit --omit=dev
npm audit

# Detalle por paquete (severidad, rango, advisory y corrección)
npm audit --json | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const a=JSON.parse(s);console.log(a.metadata.vulnerabilities);for(const [n,v] of Object.entries(a.vulnerabilities)){const adv=v.via.filter(x=>typeof x==='object').map(x=>x.url);console.log(n,'|',v.severity,'|',v.range,'| directa:',v.isDirect,'| fix:',JSON.stringify(v.fixAvailable),'|',adv.join(' ; '))}})"

# Origen de las vulnerabilidades críticas y altas
npm ls --package-lock-only cross-spawn
npm ls --package-lock-only nanoid postcss source-map-js

# Árbol de runtime
npm ls --omit=dev --all

# Totales (runtime frente a desarrollo) desde el lock
node -e "const l=require('./package-lock.json'); const p=Object.entries(l.packages).filter(([k])=>k); const rt=p.filter(([,v])=>v.dev !== true && v.devOptional !== true).length; console.log('lockfileVersion', l.lockfileVersion, '| total', p.length, '| runtime', rt, '| dev', p.length-rt)"

# Licencias de dependencias directas
node -e "const l=require('./package-lock.json').packages; for (const d of Object.keys({...require('./package.json').dependencies,...require('./package.json').devDependencies})) { const p=l['node_modules/'+d]; console.log(d, p.version, p.license) }"

# Paquetes de runtime y sus licencias
node -e "const l=require('./package-lock.json').packages; for (const [k,p] of Object.entries(l)) { if (k && p.dev !== true && p.devOptional !== true) console.log(k.replace('node_modules/',''), p.version, p.license) }"

# Conteo de licencias de desarrollo
node -e "const l=require('./package-lock.json').packages; const c={}; for (const [k,p] of Object.entries(l)) { if (k && (p.dev === true || p.devOptional === true)) c[p.license]=(c[p.license]||0)+1 } console.log(c)"

# Identificar paquetes con licencia MPL o CC-BY
node -e "const l=require('./package-lock.json').packages; for (const [k,p] of Object.entries(l)) { if (k && /MPL|CC-BY/.test(p.license||'')) console.log(k.replace('node_modules/',''), p.version, p.license) }"

# Versión mínima de Node que exige mathjs
node -e "console.log(require('./node_modules/mathjs/package.json').engines)"

# Generar los bundles y revisar tamaños
npm run build
ls -l dist

# Inventario del paquete publicado (archivos, tamaños y reparto por carpeta)
npm pack --dry-run --json --ignore-scripts | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const p=JSON.parse(s)[0];console.log('archivos',p.entryCount,'| comprimido',p.size,'| descomprimido',p.unpackedSize);const g={};for(const f of p.files){const k=f.path.includes('/')?f.path.split('/').slice(0,2).join('/'):f.path;g[k]=(g[k]||0)+1}console.log(g);for(const f of p.files){if(f.path.startsWith('dist/')||!f.path.includes('/'))console.log(f.path,f.size)}})"

# Verificar el contenido de los bundles
grep -c "mathjs" dist/chuspanumeric.cjs dist/chuspanumeric.esm.js dist/chuspanumeric.umd.js
grep -n "node:fs\|node:os\|node:worker_threads" dist/chuspanumeric.cjs dist/chuspanumeric.esm.js dist/chuspanumeric.umd.js
grep -n -i "jest\|eslint\|prettier\|husky\|madge\|describe(\|expect(" dist/chuspanumeric.umd.js

# Quién importa mathjs, qué hay en src/cli y cómo se usa npm en CI
grep -rn "from 'mathjs'" src
grep -n "parser_expresiones\|trazo-cli" src/index.js
ls src/cli
head -1 src/cli/trazo-cli.js
grep -n "npm ci\|npm install\|npm audit" .github/workflows/*.yml
```