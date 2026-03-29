import admin from 'firebase-admin';
import { getFirestore } from '../config/firebaseAdmin.js';

const LEADERBOARD_COLLECTION = 'leaderboards';

function buildLeaderboardDocId(quizId, userId) {
  return `${quizId}_${userId}`;
}

function mapLeaderboardEntry(doc, index) {
  const data = doc.data();

  return {
    position: index + 1,
    nome: data.nome,
    score: data.score,
    accuracy: data.accuracy
  };
}

export async function upsertLeaderboardEntry({
  quizId,
  userId,
  nome,
  score,
  total,
  accuracy
}) {
  const db = getFirestore();
  const docRef = db.collection(LEADERBOARD_COLLECTION).doc(buildLeaderboardDocId(quizId, userId));

  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(docRef);

    if (!snapshot.exists) {
      transaction.set(docRef, {
        userId,
        nome,
        quizId,
        score,
        total,
        accuracy,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      return;
    }

    const current = snapshot.data();

    const shouldUpdate =
      score > current.score ||
      (score === current.score && accuracy > current.accuracy) ||
      current.nome !== nome;

    if (!shouldUpdate) {
      return;
    }

    transaction.update(docRef, {
      nome,
      score,
      total,
      accuracy,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
  });
}

export async function getTopLeaderboardByQuizId(quizId) {
  const db = getFirestore();
  const snapshot = await db
    .collection(LEADERBOARD_COLLECTION)
    .where('quizId', '==', quizId)
    .orderBy('score', 'desc')
    .orderBy('accuracy', 'desc')
    .limit(10)
    .get();

  return snapshot.docs.map((doc, index) => mapLeaderboardEntry(doc, index));
}

export async function getUserRankingByQuizId({ quizId, userId }) {
  const db = getFirestore();
  const snapshot = await db
    .collection(LEADERBOARD_COLLECTION)
    .where('quizId', '==', quizId)
    .orderBy('score', 'desc')
    .orderBy('accuracy', 'desc')
    .get();

  const userIndex = snapshot.docs.findIndex((doc) => doc.data().userId === userId);

  if (userIndex === -1) {
    return null;
  }

  const userData = snapshot.docs[userIndex].data();

  return {
    position: userIndex + 1,
    nome: userData.nome,
    score: userData.score,
    accuracy: userData.accuracy
  };
}
