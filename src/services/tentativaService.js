import admin from 'firebase-admin';
import { getFirestore } from '../config/firebaseAdmin.js';
import { upsertLeaderboardEntry } from './leaderboardService.js';

function calculateAccuracy(score, total) {
  return Number(((score / total) * 100).toFixed(2));
}

async function getUserDisplayName(userId, fallbackName, fallbackEmail) {
  if (fallbackName) {
    return fallbackName;
  }

  if (fallbackEmail) {
    return fallbackEmail;
  }

  const db = getFirestore();
  const userDoc = await db.collection('users').doc(userId).get();

  if (userDoc.exists) {
    const userData = userDoc.data();
    return userData.nome || userData.name || userData.email || 'Usuario';
  }

  const userSnapshot = await db
    .collection('users')
    .where('uid', '==', userId)
    .limit(1)
    .get();

  if (userSnapshot.empty) {
    return fallbackEmail || 'Usuario';
  }

  const userData = userSnapshot.docs[0].data();
  return userData.nome || userData.name || userData.email || fallbackEmail || 'Usuario';
}

export async function saveAttempt({
  userId,
  quizId,
  score,
  total,
  durationSeconds,
  userName,
  userEmail
}) {
  const db = getFirestore();
  const accuracy = calculateAccuracy(score, total);

  const payload = {
    userId,
    quizId,
    score,
    total,
    accuracy,
    durationSeconds,
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  };

  const docRef = await db.collection('tentativas').add(payload);
  const nome = await getUserDisplayName(userId, userName, userEmail);

  await upsertLeaderboardEntry({
    quizId,
    userId,
    nome,
    score,
    total,
    accuracy
  });

  return {
    id: docRef.id,
    ...payload,
    nome
  };
}
