const admin = require('firebase-admin');

let db = null;
let auth = null;
let isFirebaseReady = false;

function initFirebaseAdmin() {
  if (isFirebaseReady) return { db, auth, isFirebaseReady };

  try {
    let credential = null;

    if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
      const parsed = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
      credential = admin.credential.cert(parsed);
    } else if (
      process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY
    ) {
      credential = admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      });
    }

    if (credential) {
      if (!admin.apps.length) {
        admin.initializeApp({ credential });
      }
      db = admin.firestore();
      auth = admin.auth();
      isFirebaseReady = true;
      console.log('[FirebaseAdmin] Initialized Firestore & Auth successfully.');
    } else {
      console.log('[FirebaseAdmin] Credentials not provided. Running with Demo/Local DataStore.');
    }
  } catch (err) {
    console.warn('[FirebaseAdmin] Initialization skipped/failed:', err.message);
  }

  return { db, auth, isFirebaseReady };
}

module.exports = {
  initFirebaseAdmin,
  getFirestore: () => db,
  getAuth: () => auth,
  isFirebaseConfigured: () => isFirebaseReady,
};
