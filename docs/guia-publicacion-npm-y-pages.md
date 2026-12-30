

# Guía operativa de publicación npm y GitHub Pages

## 1. Objetivo

Esta guía describe el procedimiento para preparar, verificar y publicar nuevas versiones de ChuspaNumeric, así como desplegar y comprobar su Playground mediante GitHub Pages.

El proceso contempla:

- Versionado semántico.

- Verificaciones previas a una publicación.

- Empaquetado del paquete npm.

- Creación de releases en GitHub.

- Publicación en el registro npm.

- Construcción y despliegue del Playground.

- Deprecación de versiones con problemas y recuperación ante regresiones.

**Importante:** las operaciones de publicación deben realizarse desde una versión aprobada y por una persona con los permisos correspondientes en GitHub y npm.

## 2. Archivos y automatizaciones involucrados

Los procedimientos descritos utilizan los siguientes archivos del repositorio:

| Archivo | Responsabilidad |

|---|---|

| `package.json` | Nombre, versión, archivos incluidos y scripts del proyecto. |

| `package-lock.json` | Registro de versiones exactas de las dependencias. |

| `rollup.config.mjs` | Configuración de construcción de los bundles. |

| `docs/versionado.md` | Política de versionado semántico. |

| `.npmignore` | Exclusión de archivos innecesarios del paquete. |

| `.github/workflows/release.yml` | Verificación, empaquetado y publicación de releases en GitHub. |

| `.github/workflows/pages.yml` | Construcción y despliegue del Playground en GitHub Pages. |

## 3. Política de versionado semántico

ChuspaNumeric utiliza el esquema:

`MAJOR.MINOR.PATCH`

La elección del incremento debe considerar el impacto del cambio sobre la API pública.

### MAJOR

Se incrementa cuando se introducen cambios incompatibles con versiones anteriores.

Ejemplos:

- Eliminar una función pública.

- Cambiar la firma de un método exportado.

- Modificar de manera incompatible los parámetros de entrada.

- Alterar el formato de retorno documentado.

Ejemplo de comando:

```bash

npm version major

```

### MINOR

Se incrementa cuando se agregan funcionalidades nuevas compatibles con versiones anteriores.

Ejemplos:

- Agregar un nuevo método numérico.

- Exportar nuevas funciones sin modificar las existentes.

- Incorporar nuevas opciones compatibles.

- Añadir nuevos módulos documentados.

Ejemplo de comando:

```bash

npm version minor

```

### PATCH

Se incrementa cuando se realizan correcciones o mejoras compatibles que no modifican la API pública.

Ejemplos:

- Corregir errores en métodos existentes.

- Mejorar el rendimiento interno.

- Corregir validaciones compatibles.

- Actualizar documentación.

- Realizar refactorizaciones sin cambiar el comportamiento externo.

Ejemplo de comando:

```bash

npm version patch

```

La selección entre MAJOR, MINOR y PATCH debe justificarse revisando los cambios de la API, las pruebas y el changelog.

La referencia oficial del proyecto es [`versionado.md`](versionado.md).

## 4. Checklist previa a la publicación

Antes de crear una nueva versión, verificar los siguientes puntos:

- [ ] Los cambios de la versión fueron revisados y aprobados.

- [ ] Los Pull Requests correspondientes ya se integraron en `main`.

- [ ] El changelog refleja los cambios que se publicarán.

- [ ] La versión propuesta respeta la política SemVer.

- [ ] `package.json` y `package-lock.json` están sincronizados.

- [ ] El directorio de trabajo no tiene modificaciones pendientes.

- [ ] Las pruebas automatizadas terminan correctamente.

- [ ] La construcción de los bundles termina correctamente.

- [ ] El contenido del paquete fue inspeccionado.

- [ ] La persona responsable dispone de permisos para publicar en npm y GitHub.

No se debe crear un tag de publicación mientras existan errores conocidos que puedan afectar a los usuarios.

## 5. Verificaciones locales previas

Las comprobaciones se realizan desde la raíz del repositorio.

### 5.1. Confirmar la rama y el estado de Git

```bash

git branch --show-current

git status

```

El proceso de publicación debe prepararse sobre una versión aprobada de `main`, con el directorio de trabajo limpio.

### 5.2. Instalar dependencias

```bash

npm ci

```

Este comando instala las dependencias utilizando `package-lock.json`.

### 5.3. Ejecutar las pruebas

```bash

npm test

```

La publicación debe detenerse si las pruebas necesarias presentan errores.

### 5.4. Construir el paquete

```bash

npm run build

```

Este comando ejecuta Rollup mediante la configuración de `rollup.config.mjs`.

### 5.5. Ejecutar verificaciones adicionales

Cuando corresponda, también pueden ejecutarse:

```bash

npm run lint

```

```bash

npm run format:check

```

Estos comandos permiten detectar problemas de estilo y formato antes de publicar.

## 6. Verificar el contenido del paquete npm

Antes de publicar, es necesario comprobar que el paquete contiene los archivos necesarios y no incluye archivos de desarrollo.

El campo `files` de `package.json` contempla:

- `dist/`

- `src/`

- `README.md`

- `LICENSE`

También deben comprobarse los puntos de entrada declarados en `package.json`:

- `dist/chuspanumeric.esm.js`

- `dist/chuspanumeric.cjs`

- `src/cli/trazo-cli.js`

No deben incluirse archivos innecesarios como:

- `tests/`

- `.env`

- `node_modules/`

- Archivos temporales.

- Informes de cobertura.

La configuración de exclusiones debe mantenerse coherente con `.npmignore`.

### 6.1. Simular la creación del paquete

```bash

npm pack --dry-run --json

```

Este comando permite inspeccionar los archivos que se incluirían en el paquete sin publicar ni generar un archivo tarball definitivo.

Se debe revisar la lista devuelta y confirmar que los archivos obligatorios estén presentes y que no aparezcan archivos prohibidos.

### 6.2. Script de verificación previa

El repositorio tiene prevista una verificación automatizada mediante:

```bash

node scripts/verificar-paquete-npm.mjs

```

Este script corresponde al trabajo del issue #1881. Una vez que ese cambio esté integrado en `dev`, debe utilizarse como comprobación adicional.

La verificación prevista utiliza `npm pack --dry-run --json` y comprueba los archivos obligatorios, rechazando la inclusión de pruebas, archivos `.env` o dependencias instaladas.

**Si el script todavía no está disponible en la rama utilizada, no se debe asumir que existe ni ejecutar un comando inexistente.** En ese caso, se debe realizar la inspección manual mediante `npm pack --dry-run --json` hasta que el issue #1881 esté integrado.

## 7. Incrementar la versión y crear el tag

La actualización de versión debe realizarse sobre una versión aprobada de `main`, no desde una rama de trabajo o un Pull Request sin integrar.

Primero actualizar la rama:

```bash

git switch main

git pull --ff-only origin main

```

Comprobar que no existan cambios pendientes:

```bash

git status

```

Después de completar las pruebas y verificaciones, seleccionar únicamente uno de estos comandos:

Para una corrección compatible:

```bash

npm version patch

```

Para una nueva funcionalidad compatible:

```bash

npm version minor

```

Para un cambio incompatible:

```bash

npm version major

```

`npm version` actualiza la versión del paquete y del archivo de bloqueo. En un repositorio Git con el directorio limpio también crea el commit de versión y el tag correspondiente.

Se debe revisar el resultado antes de publicarlo:

```bash

git status

```

```bash

git log -1 --oneline

```

```bash

git tag --list --sort=-version:refname

```

Una vez confirmada la versión:

```bash

git push origin main --follow-tags

```

Este envío publica el commit y sus tags. El workflow de release reconoce las etiquetas con el patrón `v*.*.*`.

No se debe reutilizar un tag de una versión que ya fue publicada.

## 8. Workflow de Release en GitHub

El procedimiento automatizado está definido en:

`.github/workflows/release.yml`

### 8.1. Disparadores

El workflow se ejecuta cuando se sube un tag que coincide con:

```text

v*.*.*

```

También admite ejecución manual mediante `workflow_dispatch`.

### 8.2. Proceso de verificación y empaquetado

El job `verify` utiliza Node.js 20 y realiza las siguientes operaciones:

1. Descarga el código del repositorio.

2. Instala las dependencias mediante `npm ci`.

3. Ejecuta las pruebas mediante `npm test`.

4. Construye el paquete mediante `npm run build`.

5. Genera el tarball mediante `npm pack`.

6. Genera `SHA256SUMS.txt`.

7. Verifica las sumas mediante `sha256sum -c SHA256SUMS.txt`.

8. Sube el paquete `.tgz` y el archivo de sumas como artefactos.

### 8.3. Creación del GitHub Release

Cuando la referencia ejecutada corresponde a un tag que comienza con `v`, el job `release` descarga los artefactos y crea una publicación en GitHub.

El release contiene:

- El paquete `.tgz`.

- `SHA256SUMS.txt`.

- Las notas generadas automáticamente por GitHub.

**Importante:** el workflow actual crea un GitHub Release, pero no ejecuta `npm publish`. La publicación en el registro npm es un procedimiento independiente y requiere permisos de publicación en npm.

Si se ejecuta manualmente el workflow desde una rama en lugar de una etiqueta `v*.*.*`, se realizará la verificación, pero no se cumplirá la condición del job de creación del release.

### 8.4. Comprobar el resultado

En el repositorio de GitHub:

1. Abrir la pestaña **Actions**.

2. Seleccionar el workflow **Release**.

3. Abrir la ejecución asociada al tag.

4. Confirmar que los jobs correspondientes finalizaron correctamente.

5. Revisar los artefactos de publicación.

6. Entrar en **Releases** y verificar la versión creada.

7. Descargar el `.tgz` y las sumas SHA-256 si es necesario.

No se debe considerar una publicación finalizada si la verificación de las sumas o la creación del release falla.

## 9. Publicación en el registro npm

La publicación en npm requiere una cuenta autorizada para mantener el paquete `chuspanumeric`.

Este paso no se realiza automáticamente mediante el workflow `release.yml` actual.

Antes de publicar, comprobar la identidad de npm:

```bash

npm login

```

```bash

npm whoami

```

El usuario debe disponer de permisos de publicación sobre el paquete.

### 9.1. Simular la publicación

Antes de realizar el envío definitivo:

```bash

npm publish --dry-run

```

Revisar el resultado y comprobar que el paquete que se publicará contiene la versión y los archivos esperados.

### 9.2. Publicar la versión aprobada

Una vez confirmadas las verificaciones y autorizada la publicación:

```bash

npm publish

```

Este comando publica el paquete correspondiente a la versión definida en `package.json`.

### 9.3. Comprobar la versión publicada

Consultar la versión publicada:

```bash

npm view chuspanumeric version

```

También se puede consultar una versión concreta:

```bash

npm view chuspanumeric@X.Y.Z version

```

Se debe sustituir `X.Y.Z` por la versión real.

Una vez publicada, se recomienda realizar una instalación de prueba en un proyecto temporal y verificar que los puntos de entrada del paquete puedan utilizarse correctamente.

No se debe repetir una publicación si la misma versión ya existe en el registro.

## 10. Despliegue del Playground en GitHub Pages

La automatización del Playground está definida en:

`.github/workflows/pages.yml`

### 10.1. Configuración de GitHub Pages

En el repositorio de GitHub:

1. Abrir **Settings**.

2. Entrar en **Pages**.

3. En la sección **Build and deployment**, seleccionar **GitHub Actions** como fuente de publicación.

4. Guardar la configuración si se solicita.

Esta configuración permite utilizar el workflow personalizado del repositorio.

### 10.2. Disparadores del workflow

El workflow `pages.yml` se ejecuta cuando hay un push en:

```text

main

```

También permite ejecución manual mediante `workflow_dispatch`.

Por tanto, la integración de cambios en `dev` no despliega automáticamente el Playground. Los cambios deben llegar a `main` o debe ejecutarse el workflow manualmente con la referencia apropiada.

### 10.3. Construcción del sitio estático

El workflow utiliza Node.js 24.

Las operaciones principales son:

```bash

npm ci && npm run build

```

Después genera el bundle UMD:

```bash

npx rollup src/index.js --format umd --name ChuspaNumeric --exports named --file dist/chuspanumeric.umd.js

```

A continuación prepara la carpeta `_site` con:

- El contenido de `playground/`.

- El bundle `dist/chuspanumeric.umd.js`.

- Un `index.html` que redirige a `playground/`.

Finalmente, sube `_site` como artefacto de GitHub Pages y utiliza `actions/deploy-pages` para desplegarlo.

### 10.4. Ejecutar manualmente el despliegue

Si se necesita realizar un despliegue manual:

1. Abrir la pestaña **Actions** del repositorio.

2. Seleccionar **Publicar Playground en GitHub Pages**.

3. Pulsar **Run workflow**.

4. Seleccionar la referencia `main`.

5. Confirmar la ejecución.

La ejecución manual debe realizarse desde una versión aprobada.

### 10.5. Comprobar el Playground

Después del despliegue:

1. Abrir la ejecución de `Publicar Playground en GitHub Pages`.

2. Comprobar que el job `Construir sitio estático` finalizó correctamente.

3. Comprobar que el job `Desplegar en GitHub Pages` terminó correctamente.

4. Abrir la URL publicada que aparece en el entorno `github-pages`.

5. Confirmar que la página inicial redirige a `playground/`.

6. Verificar que el Playground se visualiza correctamente.

7. Ejecutar al menos un ejemplo disponible.

8. Comprobar que no haya errores de carga del bundle ni errores de ejecución en el navegador.

Si el despliegue falla, revisar los logs del job de construcción y del job de despliegue por separado.

## 11. Rollback y deprecación de versiones npm

Cuando se detecta una regresión en una versión publicada, se debe informar a los responsables y evitar que nuevos usuarios instalen la versión defectuosa.

La alternativa recomendada es deprecar la versión afectada mediante npm.

### 11.1. Deprecar una versión defectuosa

Ejemplo:

```bash

npm deprecate chuspanumeric@X.Y.Z "Versión con regresión. Se recomienda utilizar la versión corregida X.Y.Z+1."

```

Sustituir las versiones del ejemplo por los números reales antes de ejecutar el comando.

La deprecación muestra una advertencia a los usuarios que intenten instalar esa versión.

El comando requiere permisos de propietario o mantenimiento del paquete.

### 11.2. Publicar una versión corregida

Después de corregir la regresión:

1. Crear una corrección revisada y aprobada.

2. Ejecutar nuevamente las pruebas.

3. Construir el paquete.

4. Incrementar la versión según SemVer.

5. Crear y enviar el tag de publicación.

6. Esperar la verificación y el GitHub Release.

7. Publicar la nueva versión en npm mediante el procedimiento autorizado.

8. Comprobar la instalación y el funcionamiento de la nueva versión.

La versión defectuosa debe permanecer identificada mediante su mensaje de deprecación.

### 11.3. Retirar una deprecación aplicada por error

Si una versión fue marcada como obsoleta por equivocación y ya no corresponde mantener la advertencia, puede retirarse mediante:

```bash

npm deprecate chuspanumeric@X.Y.Z ""

```

Este comando debe ejecutarse únicamente por una persona con permisos sobre el paquete.

### 11.4. Recuperar GitHub Pages

Si el Playground desplegado contiene una regresión:

1. Identificar el commit que introdujo el problema.

2. Preparar una reversión mediante `git revert`.

3. Abrir un Pull Request dirigido a `main`, siguiendo las reglas de protección de la rama.

4. Solicitar la revisión y aprobación correspondiente.

5. Integrar la reversión.

6. Comprobar que `pages.yml` se ejecute nuevamente.

7. Verificar la URL y el funcionamiento del Playground después del despliegue.

No se recomienda utilizar `git push --force` sobre `main` como procedimiento de recuperación.

## 12. Checklist final de publicación

### Paquete npm

- [ ] La versión fue seleccionada según SemVer.

- [ ] Las pruebas finalizaron correctamente.

- [ ] La construcción de Rollup finalizó correctamente.

- [ ] El contenido del paquete fue inspeccionado.

- [ ] Se ejecutó la verificación disponible para el paquete.

- [ ] El tag tiene el formato `vMAJOR.MINOR.PATCH`.

- [ ] El workflow de Release terminó correctamente.

- [ ] El GitHub Release contiene el `.tgz` y `SHA256SUMS.txt`.

- [ ] La publicación en npm se realizó por separado y con permisos autorizados.

- [ ] La versión publicada se verificó en el registro.

### GitHub Pages

- [ ] La fuente de publicación es GitHub Actions.

- [ ] El workflow se ejecutó desde una referencia aprobada.

- [ ] La construcción del bundle UMD terminó correctamente.

- [ ] El artefacto `_site` se generó correctamente.

- [ ] El job de despliegue finalizó correctamente.

- [ ] La URL publicada abre el Playground.

- [ ] Se comprobó al menos un ejemplo funcional.

### Recuperación

- [ ] Se identificó la versión o commit defectuoso.

- [ ] Se informó a los responsables.

- [ ] Se deprecó la versión npm afectada cuando correspondía.

- [ ] Se preparó una versión corregida o una reversión.

- [ ] Se verificó nuevamente npm o GitHub Pages.

## 13. Referencias del repositorio

- [Política de versionado semántico](versionado.md)

- [Configuración del paquete](../package.json)

- [Exclusiones del paquete npm](../.npmignore)

- [Workflow de Release](../.github/workflows/release.yml)

- [Workflow de GitHub Pages](../.github/workflows/pages.yml)

- [Issue #1881: verificación previa del paquete npm](https://github.com/sis-inf/ChuspaNumeric/issues/1881)

## 14. Referencias externas

- [Documentación oficial de npm: npm version](https://docs.npmjs.com/cli/commands/npm-version)

- [Documentación oficial de npm: npm publish](https://docs.npmjs.com/cli/commands/npm-publish)

- [Documentación oficial de npm: npm deprecate](https://docs.npmjs.com/cli/commands/npm-deprecate)

- [Documentación oficial de GitHub Pages: workflows personalizados](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
