
const CACHE_NAME = "agamotto-v1";

const APP_FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./three-scene.js",
    "./hand-gesture.js",
    "./manifest.json",
    "./icons/icon-192.png",
    "./icons/icon-512.png"
];

// INSTALL
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(async cache => {
            await Promise.all(
                APP_FILES.map(async file => {
                    try {
                        await cache.add(file);
                    } catch (error) {
                        console.warn("Could not cache:", file, error);
                    }
                })
            );
        })
    );

    self.skipWaiting();
});

// ACTIVATE
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            )
        )
    );

    self.clients.claim();
});

// FETCH
self.addEventListener("fetch", event => {
    const request = event.request;

    if (request.method !== "GET") return;

    const url = new URL(request.url);

    // Handle website navigation.
    if (request.mode === "navigate") {
        event.respondWith(
            fetch(request)
                .then(response => {
                    const copy = response.clone();

                    caches.open(CACHE_NAME).then(cache => {
                        cache.put("./index.html", copy);
                    });

                    return response;
                })
                .catch(async () => {
                    return await caches.match("./index.html");
                })
        );

        return;
    }

    // Cache local files.
    if (url.origin === self.location.origin) {
        event.respondWith(
            caches.match(request).then(cached => {
                return cached || fetch(request);
            })
        );
    }
});
