/* ==========================================================================
   sw.js — SEU 数字逻辑电路实验 · 离线芯片图鉴 Service Worker
   纯零依赖静态预缓存（适配 GitHub Pages 子路径部署与断网考前复习）
   ========================================================================== */

'use strict';

var CACHE_NAME = 'seu-logic-atlas-v1';

var PRECACHE_ASSETS = [
  './',
  './index.html',
  './tools.html',
  './parts.html',
  './favicon.svg',
  './manifest.json',
  './css/style.css',
  './js/chips-data.js',
  './js/svg-ic.js',
  './js/simulators.js',
  './js/tools.js',
  './js/app.js',
  './chips/74HC00.html',
  './chips/74HC04.html',
  './chips/74LS04.html',
  './chips/74HC20.html',
  './chips/74HC86.html',
  './chips/74HC138.html',
  './chips/74HC153.html',
  './chips/SN74LS48.html',
  './chips/SM4205.html',
  './chips/74HC74.html',
  './chips/74HC161.html',
  './chips/74HC191.html',
  './chips/74HC194.html'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE_ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (key) {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
          return Promise.resolve();
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;

  var reqUrl;
  try {
    reqUrl = new URL(event.request.url);
  } catch (e) {
    return;
  }

  if (reqUrl.origin !== self.location.origin) return;

  var cacheKey = reqUrl.origin + reqUrl.pathname;

  var cachedPromise = caches.match(event.request, { ignoreSearch: true });

  var networkPromise = fetch(event.request).then(function (response) {
    if (response && response.ok && response.type === 'basic') {
      var copy = response.clone();
      caches.open(CACHE_NAME).then(function (cache) {
        return cache.put(cacheKey, copy);
      }).catch(function () {});
    }
    return response;
  });

  event.waitUntil(networkPromise.catch(function () {}));

  event.respondWith(
    cachedPromise.then(function (cached) {
      if (cached) {
        return cached;
      }
      return networkPromise.catch(function () {
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
        return new Response('Offline', {
          status: 503,
          statusText: 'Offline'
        });
      });
    })
  );
});
