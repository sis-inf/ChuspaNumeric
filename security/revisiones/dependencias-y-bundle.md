# Revisión de dependencias npm y bundle UMD

## 1. Objetivo

Auditar las dependencias de ChuspaNumeric y el bundle que se distribuye, para verificar licencias, vulnerabilidades conocidas, dependencias transitivas de `mathjs` y el tamaño y la superficie de lo que se publica.

La revisión responde a cuatro preguntas:

- ¿Qué dependencias son de runtime y cuáles solo de desarrollo?
- ¿Las licencias son compatibles con la licencia MIT del proyecto?
- ¿Qué reporta `npm audit` y a qué parte del árbol afecta?
- ¿El bundle distribuido incluye código de desarrollo?

## 2. Alcance

Se revisaron los siguientes archivos:

- `package.json`
- `package-lock.json`
- `rollup.config.mjs`

Como apoyo, se inspeccionaron `LICENSE`, `src/index.js`, `src/cli/` y los bundles generados en `dist/`.

La revisión se hizo con comandos de solo lectura. No se modificó ningún archivo del proyecto. Los comandos para reproducirla están en la sección 9.

## 3. Entorno de la revisión

| Elemento | Valor |
|---|---|
| Fecha | 30 de noviembre de 2026 |
| Node.js | v24.19.0 |
| npm | 11.17.0 |
| Rama | `dev` |
| `lockfileVersion` | 3 |

**Nota:** el `node_modules` local no estaba sincronizado con `package-lock.json` (`npm ls` reportó versiones inválidas de `eslint`, `jest`, `lint-staged`, `prettier` y `rollup`). Por eso las versiones y licencias se tomaron del `package-lock.json`. Los bundles auditados se generaron con la versión de `rollup` instalada localmente (4.63.4), distinta de la del lock (4.68.8). Se recomienda repetir la revisión después de `npm ci`.

## 4. Dependencias de runtime frente a desarrollo

### 4.1. Resumen

| Tipo | Paquetes |
|---|---:|
| Runtime | 10 |
| Desarrollo | 529 |
| **Total en el lock** | **539** |

### 4.2. Dependencias directas

| Paquete | Rango en `package.json` | Versión en el lock | Tipo | Licencia |
|---|---|---|---|---|
| `mathjs` | `^15.2.0` | 15.2.0 | runtime | Apache-2.0 |
| `eslint` | `^10.15.0` | 10.15.0 | desarrollo | MIT |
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

**Hallazgo:** el árbol de runtime es pequeño (una dependencia directa y nueve transitivas). Sin embargo, `mathjs` no llega al bundle distribuido (ver sección 7.3), de modo que quien instala la librería descarga 10 paquetes que la entrada principal no utiliza.

## 5. Compatibilidad de licencias

### 5.1. Licencia del proyecto

`LICENSE` y el campo `license` de `package.json` declaran MIT (Copyright 2026 SIS-INF).

### 5.2. Runtime

`mathjs` usa Apache-2.0 y las nueve dependencias transitivas usan MIT. Ambas son licencias permisivas y compatibles con distribuir ChuspaNumeric bajo MIT.

Apache-2.0 exige conservar su aviso de licencia y su archivo `NOTICE` si se redistribuye código de `mathjs`. Hoy no se redistribuye, porque el bundle no lo incluye. Si en el futuro se empaqueta `mathjs` dentro del bundle, habrá que incluir esos avisos.

### 5.3. Desarrollo

| Licencia | Paquetes |
|---|---:|
| MIT | 431 |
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

**Hallazgo:** no hay licencias copyleft fuertes. `MPL-2.0` (copyleft débil, a nivel de archivo) y `CC-BY-4.0` (atribución) aparecen una vez cada una, y ambas corresponden a dependencias de desarrollo que no se distribuyen. El comando de la sección 9 permite identificar qué paquetes son.

## 6. Revisión de `npm audit`

### 6.1. Solo runtime

`npm audit --omit=dev` reporta **0 vulnerabilidades**.

### 6.2. Árbol completo

`npm audit` reporta **22 vulnerabilidades** (19 moderadas y 3 altas), todas en dependencias de desarrollo:

| Paquete | Severidad | Advisory | Origen |
|---|---|---|---|
| `nanoid` (<= 3.3.17) | Alta | GHSA-28wg-ghj8-5hjv, GHSA-2v37-7h3g-55p8 | `madge` → `dependency-tree` → `precinct` → `postcss` |
| `postcss` (<= 8.5.22) | Alta | GHSA-fxqj-rqcc-2cmp, GHSA-r28c-9q8g-f849 | `madge` → `dependency-tree` → `precinct` |
| `source-map-js` (1.0.0 – 1.2.1) | Alta | GHSA-68fv-2mgg-jv7q | `madge` → `dependency-tree` → `precinct` |
| `glob` (9.0.0 – 13.0.7) | Moderada | GHSA-3g3m-2fjr-6pw4 | cadena de `jest` (`test-exclude`, `babel-plugin-istanbul`, `@jest/*`) |
| `minimatch` (7.0.0 – 11.0.0) | Moderada | GHSA-g3hv-75wg-m249 | cadena de `jest` y `@typescript-eslint/typescript-estree` |

**Hallazgo:** ninguna afecta al código distribuido ni a quien instala la librería. Las tres altas provienen de `madge`, herramienta usada solo para detectar dependencias circulares. Las moderadas provienen de `jest`.

`npm audit` indica que `npm audit fix` resuelve `nanoid`, `postcss` y `source-map-js` sin cambios incompatibles. Para `glob` y `minimatch` propone `npm audit fix --force`, que instalaría `jest@30.4.2`, una versión anterior a la fijada en el lock (30.5.2), por lo que no conviene aplicarlo sin revisión.

## 7. Bundle distribuido

### 7.1. Configuración

`rollup.config.mjs` define una entrada (`src/index.js`) y dos salidas con source map: `dist/chuspanumeric.cjs` (formato `cjs`) y `dist/chuspanumeric.esm.js` (formato `esm`). No usa plugins, no minifica y no declara dependencias externas.

El bundle UMD que consume el Playground (`dist/chuspanumeric.umd.js`) **no se genera con `npm run build`**. Para esta revisión se generó con:

```bash
npx rollup src/index.js --format umd --name ChuspaNumeric --exports named --file dist/chuspanumeric.umd.js
```

### 7.2. Tamaños

| Archivo | Bytes |
|---|---:|
| `dist/chuspanumeric.cjs` | 292 248 |
| `dist/chuspanumeric.cjs.map` | 564 361 |
| `dist/chuspanumeric.esm.js` | 289 768 |
| `dist/chuspanumeric.esm.js.map` | 564 262 |
| `dist/chuspanumeric.umd.js` | 308 616 |

`npm pack --dry-run` lista 9 archivos: `LICENSE`, `README.md`, `package.json`, `src/README.md` y los cinco archivos de `dist/`. El paquete pesa 378.6 kB comprimido y 2.0 MB descomprimido. Los dos source maps suman aproximadamente 1.1 MB, más de la mitad del tamaño descomprimido.

### 7.3. Verificación del contenido

| Verificación | Resultado |
|---|---|
| Apariciones de `mathjs` en `.cjs`, `.esm.js` y `.umd.js` | 0 en los tres |
| Referencias a `node:fs`, `node:os` o `node:worker_threads` | Sin coincidencias |
| Referencias a `jest`, `eslint`, `prettier`, `husky`, `madge`, `describe(` o `expect(` en el UMD | Sin coincidencias |

**Hallazgo:** los bundles no incluyen código de desarrollo ni dependencias de runtime. `mathjs` solo se importa en `src/utils/parser_expresiones.js` y `src/cli/trazo-cli.js`, y `src/index.js` no importa ninguno de los dos.

### 7.4. Observaciones sobre `package.json`

- El campo `bin` apunta a `./src/cli/chuspanumeric-cli.js`, pero ese archivo no existe. `src/cli/` contiene `completion.bash`, `completion.zsh`, `grafico_ascii.js`, `trazo-cli.js` y `verificar_version.js`. Además, `files` no incluye `src/`, por lo que la CLI no se publicaría.
- `main` y `exports` apuntan solo a los bundles `cjs` y `esm`. El bundle UMD no está expuesto.
- `engines.node` declara `>=16`, pero `mathjs` requiere `>=18`.
- `npm pack` incluye `src/README.md` aunque `files` no lista `src/`.

## 8. Recomendaciones

1. **Alta: aclarar el rol de `mathjs`.** Si el parser de expresiones no forma parte de la API pública, considerar moverlo a `optionalDependencies` o `peerDependencies`; si sí forma parte, exportarlo desde `src/index.js`. Así se evita instalar 10 paquetes que el bundle no usa.
2. **Alta: corregir `bin`.** Crear `src/cli/chuspanumeric-cli.js` o quitar el campo, y añadir `src/cli` a `files` si debe publicarse.
3. **Media: generar el UMD desde `rollup.config.mjs`** (tercera salida con `format: 'umd'`, `name: 'ChuspaNumeric'` y `exports: 'named'`), para que `npm run build` produzca todos los bundles de forma reproducible.
4. **Media: aplicar `npm audit fix`** para `nanoid`, `postcss` y `source-map-js`, y seguir el avance de `jest` para `glob` y `minimatch`. Evitar `--force` sin revisar el cambio de versión.
5. **Media: minificar el bundle UMD**, que es el que se descarga en el navegador (308.6 kB). Implica agregar una dependencia de desarrollo (por ejemplo un plugin de minificación para Rollup).
6. **Baja: valorar no publicar los source maps** (aprox. 1.1 MB del paquete) o publicarlos solo cuando sean necesarios.
7. **Baja: alinear `engines.node` con `mathjs`** (`>=18`) y usar `npm ci` en CI para instalaciones reproducibles.
8. **Baja: agregar `npm audit --omit=dev`** al flujo de CI para detectar vulnerabilidades de runtime.

## 9. Comandos reproducibles

En Git Bash, ejecutar antes `set +H` para que el carácter `!` no se interprete como historial de comandos.

```bash
# Entorno limpio y versiones
npm ci
node --version && npm --version

# Auditoría de vulnerabilidades
npm audit --omit=dev
npm audit

# Árbol de runtime
npm ls --omit=dev --all
npm ls --package-lock-only nanoid postcss source-map-js

# Totales (runtime frente a desarrollo) desde el lock
node -e "const l=require('./package-lock.json'); const p=Object.entries(l.packages).filter(([k])=>k); const rt=p.filter(([,v])=>v.dev !== true && v.devOptional !== true).length; console.log('lockfileVersion', l.lockfileVersion, '| total', p.length, '| runtime', rt, '| dev', p.length-rt)"

# Licencias de dependencias directas
node -e "const l=require('./package-lock.json').packages; for (const d of ['mathjs','eslint','husky','jest','lint-staged','madge','prettier','rollup']) { const p=l['node_modules/'+d]; console.log(d, p.version, p.license) }"

# Paquetes de runtime y sus licencias
node -e "const l=require('./package-lock.json').packages; for (const [k,p] of Object.entries(l)) { if (k && p.dev !== true && p.devOptional !== true) console.log(k.replace('node_modules/',''), p.version, p.license) }"

# Conteo de licencias de desarrollo
node -e "const l=require('./package-lock.json').packages; const c={}; for (const [k,p] of Object.entries(l)) { if (k && (p.dev === true || p.devOptional === true)) c[p.license]=(c[p.license]||0)+1 } console.log(c)"

# Identificar paquetes con licencia MPL o CC-BY
node -e "const l=require('./package-lock.json').packages; for (const [k,p] of Object.entries(l)) { if (k && /MPL|CC-BY/.test(p.license||'')) console.log(k.replace('node_modules/',''), p.version, p.license) }"

# Generar los bundles y revisar tamaños y contenido del paquete
npm run build
npx rollup src/index.js --format umd --name ChuspaNumeric --exports named --file dist/chuspanumeric.umd.js
ls -l dist
npm pack --dry-run

# Verificar el contenido de los bundles
grep -c "mathjs" dist/chuspanumeric.cjs dist/chuspanumeric.esm.js dist/chuspanumeric.umd.js
grep -n "node:fs\|node:os\|node:worker_threads" dist/chuspanumeric.cjs dist/chuspanumeric.esm.js dist/chuspanumeric.umd.js
grep -n -i "jest\|eslint\|prettier\|husky\|madge\|describe(\|expect(" dist/chuspanumeric.umd.js

# Quién importa mathjs y qué hay en src/cli
grep -rn "from 'mathjs'" src
grep -n "parser_expresiones\|trazo-cli" src/index.js
ls src/cli
```