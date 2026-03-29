import { getFirestore } from '../config/firebaseAdmin.js';

export async function listQuizzes() {
  const db = getFirestore();
  const snapshot = await db.collection('quizzes').get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data()
  }));
}

export async function getQuizById(quizId) {
  const db = getFirestore();

  const quizDoc = await db.collection('quizzes').doc(quizId).get();

  if (!quizDoc.exists) {
    return null;
  }

  const questionsSnapshot = await db
    .collection('quizzes')
    .doc(quizId)
    .collection('questions')
    .get();

  const questions = questionsSnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data()
  }));

  return {
    id: quizDoc.id,
    ...quizDoc.data(),
    questions
  };
}