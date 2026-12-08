# Capítulo 01 — Instalación e inicio rápido

## 1. Propósito y qué aprenderás en este capítulo

Este capítulo te guía paso a paso para preparar **ChuspaNumeric** en tu equipo, generar sus paquetes listos para producción (`dist/`) y ejecutar tus primeros cálculos numéricos desde Node.js usando módulos ES (ESM).

Al finalizar esta guía sabrás:
* Verificar que tu entorno cumple con los requisitos mínimos (`Node.js 16+` y `npm`).
* Clonar el repositorio, instalar sus dependencias y compilar los *bundles* oficiales (`cjs` y `esm`).
* Importar funciones de **ChuspaNumeric**, interpretar su estructura de respuesta (`resultado`, `convergio`, `iteraciones`, `error`, `mensaje` y `meta`) y resolver los errores iniciales más comunes.

---

## 2. Explicación detallada paso a paso

### Paso 1: Verificar los requisitos previos (`Node.js 16+` y `npm`)
Antes de comenzar, asegúrate de tener instalado **Node.js en versión 16 o superior** junto con **npm**. Abre tu terminal (Git Bash, PowerShell o terminal de macOS/Linux) y ejecuta:

```bash
node -v
npm -v
![alt text](docs-01-inicio-rapido-instalacion-captura-01.png)
 comprobación node -v/npm -v
![alt text](docs-01-inicio-rapido-intalacion-captura-02-1.png)
salida de npm run build
![alt text](docs-01-inicio-rapido-intalacion-captura-03.png)
ejecución exitosa del primer ejemplo en consola