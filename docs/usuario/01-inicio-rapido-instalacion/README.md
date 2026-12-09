# Capítulo 01 – Instalación e inicio rápido

## 1. Propósito y qué aprenderás en este capítulo

Este capítulo te guía paso a paso para preparar **ChuspaNumeric** en tu equipo, generar sus paquetes listos para producción (`dist/`) y ejecutar tus primeros cálculos numéricos desde Node.js usando módulos ES (ESM).

Al finalizar esta guía sabrás:
* Verificar que tu entorno cumple con los requisitos mínimos (`Node.js 16+` y `npm`).
* Instalar dependencias (`npm install`) y compilar los *bundles* oficiales (`npm run build`, generando `dist/chuspanumeric.cjs`, `dist/chuspanumeric.esm.js` y `dist/chuspanumeric.umd.js`).
* Ejecutar dos ejemplos completos en ESM con datos y resultados reales (`biseccion` y `gauss`), interpretando su estructura de respuesta (`resultado`, `convergio`, `iteraciones`, `error`, `mensaje` y `meta`).
* Diagnosticar y resolver los errores iniciales más comunes mediante la tabla de errores frecuentes.

---

## 2. Instalación, compilación y verificación local

### Paso 1: Verificar requisitos previos (`Node.js` y `npm`)
Abre tu terminal (Git Bash, PowerShell o terminal de macOS/Linux) y verifica las versiones instaladas:

```bash
node -v && npm -v
node -v
npm -v
![alt text](docs-01-inicio-rapido-instalacion-captura-01.png)
 comprobación node -v/npm -v
![alt text](docs-01-inicio-rapido-intalacion-captura-02-1.png)
salida de npm run build
![alt text](docs-01-inicio-rapido-intalacion-captura-03.png)
ejecución exitosa del primer ejemplo en consola