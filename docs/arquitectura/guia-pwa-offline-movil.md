# Guía PWA offline en dispositivos móviles

## Estado y preparación

El Playground carga playground/playground.css, playground/playground.js y dist/chuspanumeric.umd.js desde index.html. En dev revisada no existen playground/manifest.json ni playground/service-worker.js. Los siguientes pasos describen una implementación propuesta y su verificación posterior, no una PWA ya instalada. Este issue solo añade documentación.

Ejecutar npm ci (o npm install si no hay lockfile), npm run build y servir la raíz del repositorio con python -m http.server 8000. Abrir http://localhost:8000/playground/. Los service workers requieren HTTPS o localhost; una IP de red local por HTTP no equivale a localhost en un teléfono. Para móvil usar un alojamiento HTTPS autorizado.

## Manifest y registro propuestos

Crear playground/manifest.json en una futura tarea:

```json
{
  "id": "./",
  "name": "ChuspaNumeric Playground",
  "short_name": "ChuspaNumeric",
  "start_url": "./index.html",
  "scope": "./",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#ffffff",
  "icons": [
    {"src":"./icon-192.png","sizes":"192x192","type":"image/png"},
    {"src":"./icon-512.png","sizes":"512x512","type":"image/png"}
  ]
}
```

Los iconos son archivos propuestos: deben existir antes de probar. En el head de index.html añadir link rel="manifest" href="./manifest.json" y meta name="theme-color". Registrar desde un script de la página:

```js
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./service-worker.js')
    .catch(error => console.error('Registro PWA:', error));
}
```

## Service worker propuesto

En playground/service-worker.js, usar rutas relativas al script para soportar despliegues en subdirectorios. Aunque el bundle está fuera del scope de navegación, las solicitudes de la página controlada pueden almacenarse en caché.

```js
const CACHE = 'chuspanumeric-playground-v1';
const ASSETS = ['./index.html','./playground.css','./playground.js',
  '../dist/chuspanumeric.umd.js','./manifest.json',
  './icon-192.png','./icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(k => k.startsWith('chuspanumeric-playground-') && k !== CACHE)
    .map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' ||
      new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(event.request);
    if (hit) return hit;
    try { return await fetch(event.request); }
    catch (error) {
      if (event.request.mode === 'navigate') {
        const page = await cache.match('./index.html');
        if (page) return page;
      }
      throw error;
    }
  }));
});
```

Si se integra comparacion.js u otros recursos, añadirlos a ASSETS. Un recurso inexistente hace fallar addAll. Incrementar versión de caché con cada cambio de recursos. La primera visita necesita conexión.

## Chrome DevTools

1. Abrir la página online y comprobar en Network que los recursos responden 200.
2. Application > Manifest: revisar nombre, iconos, start_url y scope.
3. Application > Service Workers: comprobar registro, activación y control de la página; recargar si es necesario.
4. Application > Cache Storage: verificar HTML, CSS, JS y bundle.
5. Application > Service Workers > Offline (o Network > Offline): activar y recargar normalmente, sin bypass del worker.
6. Seleccionar bisección, cargar ejemplo y ejecutar; comprobar resultado y tabla de iteraciones. Comparar con la ejecución online.
7. Volver online, actualizar versión y comprobar que no se mezclan recursos antiguos.

## Android e iOS

Android: abrir URL HTTPS en Chrome, esperar activación, usar menú Instalar aplicación o Añadir a pantalla de inicio según versión. Abrir desde el icono, ejecutar un método, activar modo avión y desactivar Wi-Fi; cerrar y volver a abrir, repetir cálculo.

iOS: abrir en Safari, Compartir > Añadir a pantalla de inicio (activar apertura como app si aparece). Abrir desde icono y repetir prueba online y en modo avión. Registrar versión de iOS; la disponibilidad y retención de caché dependen del sistema. No asumir que una instalación implica funcionamiento offline.

## Checklist Lighthouse y comprobaciones manuales

- [ ] HTTPS sin errores de contenido mixto.
- [ ] Manifest válido con nombre, iconos, start_url, scope y display.
- [ ] Service worker activo y página controlada.
- [ ] Navegación y cálculo offline después de primera carga.
- [ ] Diseño móvil usable, sin desplazamiento horizontal de página.
- [ ] Instalación y reapertura en Android e iOS.
- [ ] Actualización de caché sin recursos obsoletos.

Ejecutar Lighthouse en DevTools con perfil móvil y registrar rendimiento, accesibilidad y buenas prácticas. Versiones recientes pueden no incluir categoría PWA; usar Application y pruebas manuales para esos criterios, sin inventar una puntuación PWA.

## Caché desactualizada y registro de pruebas

Volver online, cerrar pestañas antiguas, comprobar worker en espera y recargar. Para diagnóstico local usar Update, Unregister y Application > Storage > Clear site data (elimina datos del origen; usar solo en entorno de prueba). Recargar online antes de repetir offline. Si falla, comprobar scope, HTTPS, rutas, iconos y errores de instalación.

Registrar dispositivo, navegador, commit, versión de caché, resultado online/offline y capturas. Las pruebas reales quedan pendientes hasta implementar los archivos propuestos.
