# User Personas y User Journeys — ChuspaNumeric

## User Personas

### 1. Sofía — Estudiante de Métodos Numéricos
- **Contexto:** Cursa Ingeniería y usa el Playground web en clase para visualizar convergencia de Bisección, Newton-Raphson y Secante.
- **Objetivo:** Entender paso a paso cómo cambia el error en cada iteración sin configurar un entorno local.
- **Fricciones:** Carga inicial del Playground en redes lentas y dudas al interpretar la tabla de iteraciones cuando el método diverge.

### 2. Prof. Carlos — Docente universitario
- **Contexto:** Prepara demostraciones en vivo y ejercicios reproducibles usando el CLI en terminal.
- **Objetivo:** Ejecutar casos de prueba rápidos y exportar resultados claros para sus guías de laboratorio.
- **Fricciones:** Recordar los flags exactos del CLI y validar formatos de entrada para funciones no lineales.

### 3. Mateo — Desarrollador JS/TS
- **Contexto:** Integra ChuspaNumeric como librería en una aplicación web o script Node/TypeScript.
- **Objetivo:** Importar funciones tipadas con autocompletado y manejo predecible de errores.
- **Fricciones:** Descubrir las firmas de tipos TS disponibles y las opciones de tolerancia/máximo de iteraciones.

## User Journeys

1. **Playground web en clase (Sofía):** Abre el Playground → selecciona el método (ej. Newton-Raphson) → ingresa `f(x)`, `x0` y tolerancia → ejecuta → inspecciona la tabla de iteraciones y la gráfica de convergencia.
2. **CLI en terminal (Carlos):** Instala o ejecuta el CLI → pasa la función, intervalo/semilla y método → revisa la salida tabular en stdout → exporta o copia el resultado a su material de clase.
3. **Importación como librería JS/TS (Mateo):** Instala el paquete → importa el solver con tipos TypeScript → invoca la función con parámetros tipados → maneja el resultado o error de no convergencia en su aplicación.
