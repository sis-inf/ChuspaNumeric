# Gobernanza de ChuspaNumeric

## 1. Propósito y alcance

Este documento establece las reglas de gobernanza de **ChuspaNumeric** como librería numérica consumible por terceros, definiendo roles, criterios para aceptar nuevos métodos numéricos, políticas estrictas de versionado semántico (**SemVer**) y procesos de deprecación.

Este documento se alinea con `CONTRIBUTING.md` y `.github/CODEOWNERS` en la definición de flujos de contribución, revisión y propiedad de áreas del repositorio.

---

## 2. Roles y responsabilidades

* **Mantenedores / Code Owners (`.github/CODEOWNERS`)**: revisan y aprueban cambios en las áreas asignadas, verifican el cumplimiento de estándares técnicos, numéricos y de documentación, y coordinan la integración hacia `dev` y el corte de *releases*.
* **Colaboradores (Contributors)**: proponen mejoras, correcciones, pruebas o nuevos métodos numéricos mediante *issues* y *pull requests* siguiendo `CONTRIBUTING.md`.
* **Usuarios / Consumidores**: utilizan la librería mediante `npm`, CDN o fuentes y reportan comportamientos, regresiones o dudas de uso.

---

## 3. Criterios para aceptar nuevos métodos numéricos

Para que un nuevo método numérico sea aceptado en **ChuspaNumeric**, debe cumplir con los siguientes criterios mínimos:

1. **Relevancia y coherencia numérica**: el método aporta una capacidad numérica diferenciada o complementaria dentro del alcance de la librería, con sustento matemático claro y dominio de validez bien definido.
2. **Contrato, telemetría y manejo de errores uniforme**: valida entradas y parámetros de forma consistente, lanza errores tipados (`ErrorParametros`, prefijos de error estandarizados `ChuspaNumeric.<metodo>:`), mide el tiempo de ejecución con `medirTiempo()` registrándolo en `meta.tiempo_ms`, y estructura salidas con contratos uniformes (`crearResultado()`) según las convenciones del proyecto.
3. **Pruebas unitarias y casos borde**: incluye pruebas automatizadas que cubren casos normales, casos borde, valores inválidos y condiciones de convergencia/tolerancia o estabilidad numérica.
4. **Documentación**: documenta el propósito del método, firma/parámetros, formato de salida, ejemplos de uso y limitaciones o condiciones de convergencia.
5. **Compatibilidad**: no introduce rupturas no anunciadas ni degrada la calidad del código existente.

---

## 4. Política estricta de SemVer y cambios `MAJOR`

**ChuspaNumeric** sigue **Semantic Versioning (`MAJOR.MINOR.PATCH`)** con criterios estrictos para evitar rupturas silenciosas en consumidores:

* **`MAJOR` (cambio incompatible / *breaking change*)**: se incrementa cuando se introduce cualquier cambio que pueda romper o alterar de forma incompatible el consumo existente, incluyendo en particular:
  * **Cambios sobre resultados**: modificaciones en el significado, estructura, orden de campos o semántica de los resultados devueltos por una función o `crearResultado` que alteren el contrato esperado por los consumidores.
  * **Cambios de firma**: renombrar funciones o métodos públicos, eliminar parámetros, cambiar el orden/significado de parámetros obligatorios o modificar el tipo/estructura de entrada esperada de manera incompatible.
  * **Cambios en errores o comportamiento incompatible**: alterar códigos/tipos de error o comportamientos previos de forma que rompan integraciones existentes.
* **`MINOR` (funcionalidad compatible hacia atrás)**: se incrementa al agregar nuevos métodos numéricos, opciones o funcionalidades compatibles con la API existente sin romper firmas ni resultados previos.
* **`PATCH` (correcciones compatibles)**: se incrementa para correcciones de errores (*bug fixes*), ajustes internos o mejoras de documentación/pruebas que mantienen intactos el contrato de firma y resultados.

---

## 5. Proceso de deprecación

Cuando un método, parámetro, opción o patrón deba retirarse en el futuro:

1. **Anuncio previo**: se marca como obsoleto (*deprecated*) y se documenta claramente qué alternativa o método reemplaza a la funcionalidad anterior, junto con la versión o ventana prevista de retiro.
2. **Periodo de transición**: se mantiene el funcionamiento previo (o se emite advertencia/documentación clara) durante el periodo de transición acordado para que los consumidores migren sin interrupciones abruptas.
3. **Eliminación en `MAJOR`**: la eliminación definitiva de la funcionalidad obsoleta se realiza únicamente en un *release* **`MAJOR`**, registrándose en el historial de cambios (*changelog*).

---

## 6. Alineación con `CONTRIBUTING.md` y `.github/CODEOWNERS`

* Las normas de estilo, nomenclatura, commits, ramas y flujo de *pull requests* se rigen por `CONTRIBUTING.md`.
* La asignación de revisores y la responsabilidad por rutas o módulos específicos se rigen por `.github/CODEOWNERS`.
* Todo cambio de gobernanza se propone y revisa mediante *pull request* hacia `dev` (nunca directamente contra `main`).

---

## 7. Checklist de verificación

* [ ] Existe `GOVERNANCE.md` en la raíz del repositorio.
* [ ] Define roles, criterios para aceptar nuevos métodos numéricos, política estricta de SemVer (incluyendo cambios `MAJOR` sobre resultados o firma) y proceso de deprecación.
* [ ] Se alinea con `CONTRIBUTING.md` y `.github/CODEOWNERS`.
* [ ] No se modificó ningún archivo fuera de `GOVERNANCE.md`.
* [ ] El Pull Request se abre contra `dev` (no contra `main`).