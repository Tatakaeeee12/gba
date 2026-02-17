const CACHE_NAME = 'gba-emu-v1';
const ASSETS = [
    './',
    './index.html',
    './app.css',
    './app.js',
    './icon.svg',
    './js/util.js',
    './js/core.js',
    './js/arm.js',
    './js/thumb.js',
    './js/mmu.js',
    './js/io.js',
    './js/audio.js',
    './js/video.js',
    './js/video/proxy.js',
    './js/video/software.js',
    './js/irq.js',
    './js/keypad.js',
    './js/sio.js',
    './js/savedata.js',
    './js/gpio.js',
    './js/gba.js',
    './resources/xhr.js'
];

self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
    );
});

self.addEventListener('fetch', (e) => {
    e.respondWith(
        caches.match(e.request).then((response) => response || fetch(e.request))
    );
});
