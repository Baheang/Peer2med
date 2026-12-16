/* Firebase settings for running the app outside claude.ai (e.g. GitHub Pages).
   These values are not secrets: Firebase web config is meant to be in the page.
   Security comes from Firestore Rules. Replace with your own project if needed. */
window.FB_CONFIG = {
  apiKey: "AIzaSyDvV9COxTeOFz1u3cssO2qVUcYQ7fDgwjI",
  authDomain: "nongphoom.firebaseapp.com",
  projectId: "nongphoom",
  storageBucket: "nongphoom.firebasestorage.app",
  messagingSenderId: "48753528236",
  appId: "1:48753528236:web:ba59e4bcccd12461693e09"
};
/* Family codes look like <prefix>-XXXXX-XXXXX and must match firestore.rules.
   The shared "nongphoom" project only accepts PHUM; a project of พีร์'s own uses PEER. */
window.FB_CODE_PREFIX = "PHUM";
