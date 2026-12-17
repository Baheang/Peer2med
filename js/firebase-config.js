/* Firebase settings for running the app outside claude.ai (e.g. GitHub Pages).
   These values are not secrets: Firebase web config is meant to be in the page.
   Security comes from Firestore Rules (see firestore.rules). */
window.FB_CONFIG = {
  apiKey: "AIzaSyCS1WuIT89NbznsqoCsvuqcjs72N4aNG_A",
  authDomain: "peer2med.firebaseapp.com",
  projectId: "peer2med",
  storageBucket: "peer2med.firebasestorage.app",
  messagingSenderId: "415834748301",
  appId: "1:415834748301:web:98f2a81734c5684aab79c4"
};
/* Family codes look like <prefix>-XXXXX-XXXXX and must match firestore.rules. */
window.FB_CODE_PREFIX = "PEER";
/* Web Push key pair (Firebase console > Project settings > Cloud Messaging > Web Push certificates).
   Public key only; leave empty to hide the reminder card. */
window.FB_VAPID = "BPhZPRrVRwyWMvo3Cz_24DIj7vkqvGzWQbB38N0-SvRlY29Upl2S2h7qvHOyrxvolMtcfxL5aD1Yag59Oc0P7RQ";
