// ========================================
// ZTurismo - Service Worker
// PWA functionality for offline access and caching
// ========================================

const CACHE_NAME = 'zturismo-v1.0.0';
const STATIC_CACHE = 'zturismo-static-v1.0.0';
const DYNAMIC_CACHE = 'zturismo-dynamic-v1.0.0';
const IMAGE_CACHE = 'zturismo-images-v1.0.0';

// Critical static assets to cache immediately
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/auth.html',
    '/explore.html',
    '/profile.html',
    '/settings.html',
    '/styles.css',
    '/utils.js',
    '/app.js',
    '/auth.js',
    '/explore.js',
    '/profile.js',
    '/settings.js',
    '/security-enhancements.js',
    '/performance-optimizations.js',
    '/images/logo.png',
    '/images/placeholder.jpg',
    '/images/placeholder-error.jpg',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/webfonts/fa-solid-900.woff2'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
    console.log('Service Worker: Installing...');
    
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then((cache) => {
                console.log('Service Worker: Caching static assets');
                return cache.addAll(STATIC_ASSETS);
            })
            .then(() => {
                console.log('Service Worker: Static assets cached');
                return self.skipWaiting();
            })
            .catch((error) => {
                console.error('Service Worker: Failed to cache static assets', error);
            })
    );
});

// Activate event - clean old caches and take control
self.addEventListener('activate', (event) => {
    console.log('Service Worker: Activating...');
    
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        // Delete old versions of caches
                        if (cacheName !== STATIC_CACHE && 
                            cacheName !== DYNAMIC_CACHE && 
                            cacheName !== IMAGE_CACHE) {
                            console.log('Service Worker: Deleting old cache', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('Service Worker: Activated and took control');
                return self.clients.claim();
            })
    );
});

// Fetch event - serve from cache with network fallback
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);
    
    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }
    
    // Handle different types of requests
    if (url.origin === self.location.origin) {
        // Handle same-origin requests
        if (url.pathname.includes('/images/')) {
            event.respondWith(handleImageRequest(request));
        } else {
            event.respondWith(handleStaticRequest(request));
        }
    } else {
        // Handle external requests (CDN, APIs)
        if (url.hostname === 'ui-avatars.com' || url.hostname === 'images.unsplash.com') {
            event.respondWith(handleImageRequest(request));
        } else {
            event.respondWith(handleExternalRequest(request));
        }
    }
});

// Handle static requests (HTML, CSS, JS)
async function handleStaticRequest(request) {
    try {
        // Try cache first
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            // Update cache in background
            updateCache(request);
            return cachedResponse;
        }
        
        // Try network
        const networkResponse = await fetch(request);
        
        if (networkResponse.ok) {
            // Cache successful responses
            const cache = await caches.open(DYNAMIC_CACHE);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
        
    } catch (error) {
        console.log('Service Worker: Network failed, trying cache fallback');
        
        // Try cache as fallback
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // Return offline page for navigation requests
        if (request.mode === 'navigate') {
            return caches.match('/offline.html') || 
                   new Response('Offline - No connection available', {
                       status: 503,
                       statusText: 'Service Unavailable'
                   });
        }
        
        throw error;
    }
}

// Handle image requests with specific caching strategy
async function handleImageRequest(request) {
    try {
        // Try cache first
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // Try network
        const networkResponse = await fetch(request);
        
        if (networkResponse.ok) {
            // Cache images with longer TTL
            const cache = await caches.open(IMAGE_CACHE);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
        
    } catch (error) {
        console.log('Service Worker: Image fetch failed, using placeholder');
        
        // Return placeholder for failed image requests
        return new Response('<svg width="600" height="400" xmlns="http://www.w3.org/2000/svg"><rect fill="#ddd" width="600" height="400"/><text fill="#999" font-size="20" x="50%" y="50%" text-anchor="middle" dy=".3em">Image not available offline</text></svg>', {
            headers: { 'Content-Type': 'image/svg+xml' }
        });
    }
}

// Handle external requests (CDN, APIs)
async function handleExternalRequest(request) {
    try {
        // Try network first for external resources
        const networkResponse = await fetch(request);
        
        if (networkResponse.ok) {
            // Cache successful external responses
            const cache = await caches.open(DYNAMIC_CACHE);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
        
    } catch (error) {
        console.log('Service Worker: External request failed, trying cache');
        
        // Try cache as fallback
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        throw error;
    }
}

// Update cache in background (stale-while-revalidate)
async function updateCache(request) {
    try {
        const networkResponse = await fetch(request);
        if (networkResponse.ok) {
            const cache = await caches.open(DYNAMIC_CACHE);
            cache.put(request, networkResponse);
        }
    } catch (error) {
        console.log('Service Worker: Background update failed', error);
    }
}

// Background sync for offline actions
self.addEventListener('sync', (event) => {
    console.log('Service Worker: Background sync', event.tag);
    
    if (event.tag === 'background-sync-posts') {
        event.waitUntil(syncOfflinePosts());
    }
});

// Sync offline posts when connection is restored
async function syncOfflinePosts() {
    const offlinePosts = await getOfflinePosts();
    
    for (const post of offlinePosts) {
        try {
            // Try to sync the post
            const response = await fetch('/api/posts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(post)
            });
            
            if (response.ok) {
                // Remove synced post from offline storage
                await removeOfflinePost(post.id);
                console.log('Service Worker: Post synced successfully', post.id);
            }
        } catch (error) {
            console.error('Service Worker: Failed to sync post', post.id, error);
        }
    }
}

// Push notification handling
self.addEventListener('push', (event) => {
    console.log('Service Worker: Push received');
    
    const options = {
        body: event.data ? event.data.text() : 'Nova notificação do ZTurismo',
        icon: '/images/logo.png',
        badge: '/images/logo.png',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: 1
        },
        actions: [
            {
                action: 'explore',
                title: 'Explorar',
                icon: '/images/logo.png'
            },
            {
                action: 'close',
                title: 'Fechar',
                icon: '/images/logo.png'
            }
        ]
    };
    
    event.waitUntil(
        self.registration.showNotification('ZTurismo', options)
    );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
    console.log('Service Worker: Notification click received');
    
    event.notification.close();
    
    if (event.action === 'explore') {
        event.waitUntil(
            clients.openWindow('/explore.html')
        );
    } else if (event.action === 'close') {
        // Just close the notification
    } else {
        // Default action - open app
        event.waitUntil(
            clients.matchAll().then((clientList) => {
                for (const client of clientList) {
                    if (client.url === '/' && 'focus' in client) {
                        return client.focus();
                    }
                }
                if (clients.openWindow) {
                    return clients.openWindow('/');
                }
            })
        );
    }
});

// Message handling from main app
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
    
    if (event.data && event.data.type === 'CACHE_UPDATED') {
        console.log('Service Worker: Cache updated notification received');
        // Notify all clients about cache update
        event.waitUntil(
            self.clients.matchAll().then((clientList) => {
                clientList.forEach((client) => {
                    client.postMessage({ type: 'CACHE_UPDATED' });
                });
            })
        );
    }
});

// Helper functions for offline storage
async function getOfflinePosts() {
    // In a real implementation, this would use IndexedDB
    // For now, return empty array
    return [];
}

async function removeOfflinePost(postId) {
    // In a real implementation, this would use IndexedDB
    console.log('Service Worker: Removing offline post', postId);
}

// Cache cleanup function
async function cleanupCache() {
    const cacheNames = await caches.keys();
    const oldCaches = cacheNames.filter(name => 
        name !== STATIC_CACHE && 
        name !== DYNAMIC_CACHE && 
        name !== IMAGE_CACHE
    );
    
    await Promise.all(
        oldCaches.map(cacheName => caches.delete(cacheName))
    );
    
    console.log('Service Worker: Cache cleanup completed');
}

// Periodic cache cleanup
self.addEventListener('periodicsync', (event) => {
    if (event.tag === 'cache-cleanup') {
        event.waitUntil(cleanupCache());
    }
});

console.log('Service Worker: Loaded and ready');