/* Service worker for study-reminder push notifications (Firebase Cloud Messaging).
   Messages carry a webpush "notification" payload, so the SDK shows them and opens the link on tap. */
self.window = self; // firebase-config.js assigns window.FB_CONFIG
importScripts('js/firebase-config.js');
importScripts('https://cdn.jsdelivr.net/npm/firebase@10.14.1/firebase-app-compat.js',
              'https://cdn.jsdelivr.net/npm/firebase@10.14.1/firebase-messaging-compat.js');
firebase.initializeApp(self.FB_CONFIG);
firebase.messaging();
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });
