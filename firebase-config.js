// Paste your Firebase web-app config here (Firebase console → Project settings → Your apps → Web app).
// While this is null, everything is saved in THIS browser only (localStorage) — fine for testing, but
// you will not see client answers on your own device until it is filled in.
window.GUBLY_FIREBASE = null;
/* Example:
window.GUBLY_FIREBASE = {
  apiKey: "...", authDomain: "gubly-customer.firebaseapp.com", projectId: "gubly-customer",
  storageBucket: "gubly-customer.appspot.com", messagingSenderId: "...", appId: "..."
};
*/
// Only this Google account can open panel.html when Firebase is on (must match firestore.rules).
window.GUBLY_OWNER_EMAIL = "mahyar.malekk@gmail.com";
