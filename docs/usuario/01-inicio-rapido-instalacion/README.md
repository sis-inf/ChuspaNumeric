# 01. Inicio rápido e instalación

## 1. Propósito y qué aprenderás

En este capítulo aprenderás a preparar tu entorno de trabajo para utilizar **ChuspaNumeric**, instalar sus dependencias, generar la compilación de la librería y ejecutar tus primeros cálculos numéricos con JavaScript.

Al finalizar podrás:

- Comprobar que Node.js y npm están instalados.
- Obtener el código fuente de ChuspaNumeric.
- Instalar las dependencias del proyecto.
- Compilar la librería.
- Ejecutar métodos numéricos mediante módulos ES.

### Requisitos previos

Antes de comenzar necesitas:

- Un equipo con Windows, Linux o macOS.
- [Node.js](https://nodejs.org/) versión 16 o superior.
- npm, incluido con Node.js.
- Una terminal (PowerShell, CMD o equivalente).
- Conexión a Internet para clonar el repositorio e instalar dependencias.

## 2. Instalación y configuración paso a paso

### Paso 1. Comprobar Node.js y npm

Abre una terminal y ejecuta:

```bash
node -v
npm -v
```

Node.js debe mostrar una versión igual o superior a la 16. npm debe mostrar su número de versión.

En Windows PowerShell, si aparece un error indicando que no se puede ejecutar `npm.ps1` debido a la política de ejecución de scripts, utiliza `npm.cmd` en lugar de `npm`. No es necesario modificar la política de seguridad de PowerShell.

![Comprobación de las versiones de Node.js y npm](./01-versiones-node-npm.png)

*Figura 1. Comprobación de las versiones instaladas de Node.js y npm.*

### Paso 2. Clonar el repositorio

Clona el repositorio oficial de ChuspaNumeric:

```bash
git clone https://github.com/sis-inf/ChuspaNumeric.git
```

Ingresa a la carpeta del proyecto:

```bash
cd ChuspaNumeric
```

### Paso 3. Instalar las dependencias

Desde la raíz del proyecto ejecuta:

```bash
npm install
```

Este comando instala las dependencias declaradas en `package.json`, necesarias para trabajar con el proyecto.

En PowerShell, si el comando `npm` está bloqueado por la ejecución de `npm.ps1`, utiliza:

```powershell
npm.cmd install
```

Espera a que finalice la instalación antes de continuar.

### Paso 4. Compilar la librería

Ejecuta el siguiente comando desde la raíz del repositorio:

```bash
npm run build
```

En PowerShell, si es necesario, utiliza:

```powershell
npm.cmd run build
```

El proceso utiliza Rollup para generar los archivos de distribución dentro de la carpeta `dist/`:

- `dist/chuspanumeric.cjs`
- `dist/chuspanumeric.esm.js`
- `dist/chuspanumeric.umd.js`

![Ejecución de npm install y compilación de ChuspaNumeric](./02-compilacion-build.png)

*Figura 2. Instalación de dependencias y compilación de la librería mediante Rollup.*

**Nota:** Rollup puede mostrar una advertencia sobre la combinación de exportaciones nombradas y exportación por defecto. En la comprobación realizada, esta advertencia no impidió completar la compilación.

### Paso 5. Ejecutar el primer cálculo

Una vez compilado el proyecto, puedes importar sus métodos mediante módulos ES.

Por ejemplo, para utilizar el método de bisección:

```javascript
import { biseccion } from 'chuspanumeric';

const resultado = biseccion({
  f: (x) => x * x - 4,
  a: 0,
  b: 3,
  tolerancia: 0.001,
  maxIter: 100,
});

console.log('Raíz aproximada:', resultado.resultado);
```

Para ejecutar directamente este ejemplo desde la raíz del proyecto, utiliza:

```bash
node --input-type=module -e "import { biseccion } from 'chuspanumeric'; const r = biseccion({ f: x => x * x - 4, a: 0, b: 3, tolerancia: 0.001, maxIter: 100 }); console.log('Raiz aproximada:', r.resultado); console.log('Convergio:', r.convergio); console.log('Iteraciones:', r.iteraciones.length); console.log('Mensaje:', r.mensaje);"
```

En PowerShell puedes utilizar el mismo comando. La ejecución debe realizarse después de compilar la librería y desde la raíz del proyecto.

## 3. Ejemplos prácticos completos

Los siguientes ejemplos fueron ejecutados con la compilación del proyecto.

### Ejemplo 1. Encontrar una raíz mediante bisección

**Objetivo:** aproximar la raíz de la función:

\[
f(x)=x^2-4
\]

La raíz positiva exacta es 2.

**Datos de entrada:**

| Parámetro | Valor |
|---|---:|
| Función | \(f(x)=x^2-4\) |
| Extremo inferior (`a`) | 0 |
| Extremo superior (`b`) | 3 |
| Tolerancia | 0.001 |
| Máximo de iteraciones | 100 |

**Procedimiento:**

1. Importa `biseccion` desde `chuspanumeric`.
2. Define la función \(f(x)=x^2-4\).
3. Establece el intervalo `[0, 3]`.
4. Define la tolerancia y el máximo de iteraciones.
5. Ejecuta el método y consulta el resultado.

**Código:**

```javascript
import { biseccion } from 'chuspanumeric';

const r = biseccion({
  f: (x) => x * x - 4,
  a: 0,
  b: 3,
  tolerancia: 0.001,
  maxIter: 100,
});

console.log('Raíz aproximada:', r.resultado);
console.log('Convergió:', r.convergio);
console.log('Iteraciones:', r.iteraciones.length);
console.log('Mensaje:', r.mensaje);
```

**Resultado obtenido:**

```text
Raiz aproximada: 2.000244140625
Convergio: true
Iteraciones: 12
Mensaje: Convergió en 12 iteraciones.
```

La aproximación obtenida es 2.000244140625, cercana a la raíz exacta 2. El método convergió en 12 iteraciones con la tolerancia indicada.

![Ejecución exitosa del primer cálculo con el método de bisección](./03-primer-calculo-biseccion.png)

*Figura 3. Ejecución del método de bisección y visualización de su resultado en la terminal.*

### Ejemplo 2. Aproximar una integral mediante la regla del trapecio

**Objetivo:** aproximar la integral:

\[
\int_0^1 x^2\,dx
\]

El valor exacto de esta integral es \(1/3\), aproximadamente 0.333333.

**Datos de entrada:**

| Parámetro | Valor |
|---|---:|
| Función | \(f(x)=x^2\) |
| Límite inferior (`a`) | 0 |
| Límite superior (`b`) | 1 |
| Número de subintervalos (`n`) | 4 |

**Procedimiento:**

1. Importa `trapecio` desde `chuspanumeric`.
2. Define la función \(f(x)=x^2\).
3. Establece los límites de integración de 0 a 1.
4. Utiliza 4 subintervalos.
5. Ejecuta el método y consulta el resultado aproximado.

**Código:**

```javascript
import { trapecio } from 'chuspanumeric';

const r = trapecio({
  f: (x) => x ** 2,
  a: 0,
  b: 1,
  n: 4,
});

console.log('Integral aproximada:', r.resultado);
console.log('Convergió:', r.convergio);
console.log('Subintervalos:', r.iteraciones.length);
console.log('Mensaje:', r.mensaje);
```

**Resultado obtenido:**

```text
Integral aproximada: 0.34375
Convergio: true
Subintervalos: 4
Mensaje: Integración por regla del trapecio con 4 subintervalos.
```

El resultado aproximado es 0.34375. Al compararlo con el valor exacto \(1/3\), se observa una diferencia aproximada de 0.010417. La aproximación depende del número de subintervalos utilizado.

## 4. Errores frecuentes y consejos prácticos

### 1. Node.js no se reconoce como comando

**Posible causa:** Node.js no está instalado o no se encuentra agregado a la variable de entorno `PATH`.

**Solución:**

- Instala Node.js desde [su sitio oficial](https://nodejs.org/).
- Utiliza una versión 16 o superior.
- Cierra y vuelve a abrir la terminal.
- Comprueba nuevamente con `node -v`.

### 2. PowerShell no permite ejecutar npm

**Posible causa:** PowerShell bloquea el archivo `npm.ps1` por la política de ejecución de scripts.

**Solución:** utiliza los comandos equivalentes con la extensión `.cmd`:

```powershell
npm.cmd install
npm.cmd run build
```

### 3. No se encuentra el módulo `chuspanumeric`

**Posible causa:** no se ejecutó la compilación o el comando se ejecutó fuera de la carpeta del proyecto.

**Solución:**

1. Ingresa a la raíz de `ChuspaNumeric`.
2. Ejecuta `npm install`.
3. Ejecuta `npm run build`.
4. Vuelve a ejecutar el ejemplo.

### 4. El método de bisección rechaza el intervalo

**Posible causa:** los extremos no cumplen las condiciones requeridas por el método. Para este caso, la función debe presentar un cambio de signo entre los extremos.

**Solución:**

- Verifica que `a` sea menor que `b`.
- Evalúa la función en ambos extremos.
- Comprueba que exista un cambio de signo entre ellos.
- Utiliza una tolerancia positiva.

### 5. Aparecen advertencias durante la compilación

**Posible causa:** Rollup informa sobre aspectos de configuración, como la combinación de exportaciones nombradas y por defecto.

**Solución:** revisa el mensaje completo y verifica si el proceso termina correctamente. Una advertencia no necesariamente significa que la compilación haya fallado.

**Consejo práctico:** si npm informa vulnerabilidades durante la instalación, puedes consultar los detalles con `npm audit`. No ejecutes `npm audit fix --force` sin revisar previamente los cambios que propone.

## 5. Navegación del manual

Continúa aprendiendo sobre ChuspaNumeric mediante los siguientes enlaces:

- [Volver al índice del manual de usuario](../README.md).
- [Capítulo anterior: índice del manual](../README.md).
- [Siguiente capítulo: Manual del Playground Web](../02-manual-del-playground-web/README.md).
