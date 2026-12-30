/* global self, caches, fetch, Response */
/**
 * Service Worker del Playground de ChuspaNumeric.
 *
 * Permite usar el Playground sin conexión (por ejemplo, cuando se pierde la
 * señal Wi-Fi en el aula o laboratorio).
 *
 * - install:  precachea los archivos esenciales bajo la versión CACHE_NAME.
 * - activate: elimina las cachés de versiones anteriores.
 * - fetch:    estrategia cache-first con respaldo de red.
 *
 * Para publicar cambios en los archivos precacheados, incrementar la versión
 * de CACHE_NAME (por ejemplo, v1 -> v2).
 */

const CACHE_PREFIX = 'chuspanumeric-playground-';
const CACHE_NAME = `${CACHE_PREFIX}v1`;

const ARCHIVOS_PRECACHE = [
  './index.html',
  './playground.css',
  './playground.js',
  './comparacion.js',
  '../dist/chuspanumeric.umd.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(ARCHIVOS_PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((nombres) =>
        Promise.all(
          nombres
            .filter((nombre) => nombre.startsWith(CACHE_PREFIX) && nombre !== CACHE_NAME)
            .map((nombre) => caches.delete(nombre))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const peticion = event.request;

  if (peticion.method !== 'GET') {
    return;
  }

  event.respondWith(
    caches.match(peticion).then((enCache) => {
      if (enCache) {
        return enCache;
      }

      return fetch(peticion)
        .then((respuesta) => {
          // Se guardan solo respuestas válidas del mismo origen.
          if (respuesta && respuesta.ok && respuesta.type === 'basic') {
            const copia = respuesta.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(peticion, copia));
          }
          return respuesta;
        })
        .catch(() => {
          // Sin red y sin caché: si era una navegación, se devuelve el índice.
          if (peticion.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return Response.error();
        });
    })
  );
});
