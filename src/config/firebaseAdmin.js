import admin from 'firebase-admin';
import { readFileSync } from 'fs';

let firebaseApp;

function readServiceAccount() {
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (serviceAccountJson) {
    return JSON.parse(serviceAccountJson);
  }

  const serviceAccountPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;

  if (serviceAccountPath) {
    return JSON.parse(readFileSync(serviceAccountPath, 'utf-8'));
  }

  throw new Error(
    'Defina FIREBASE_SERVICE_ACCOUNT_JSON ou GOOGLE_APPLICATION_CREDENTIALS para inicializar o Firebase Admin.'
  );
}

export function initializeFirebase() {
  if (admin.apps.length > 0) {
    return admin.app();
  }

  const serviceAccount = readServiceAccount();

  firebaseApp = admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });

  return firebaseApp;
}

export function getAuth() {
  if (!admin.apps.length) {
    initializeFirebase();
  }
  return admin.auth();
}

export function getFirestore() {
  if (!admin.apps.length) {
    initializeFirebase();
  }
  return admin.firestore();
}
