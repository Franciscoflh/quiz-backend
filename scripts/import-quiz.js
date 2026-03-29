import dotenv from 'dotenv';
import { readFileSync } from 'fs';
import path from 'path';

import { getFirestore, initializeFirebase } from '../src/config/firebaseAdmin.js';

dotenv.config();

function resolveInputPath(inputArg) {
  if (!inputArg) {
    throw new Error('Informe o caminho do arquivo JSON. Exemplo: npm run import:quiz -- data/quizzes/meu-quiz.json');
  }

  return path.isAbsolute(inputArg)
    ? inputArg
    : path.resolve(process.cwd(), inputArg);
}

function normalizeQuestion(question, index) {
  const options = question.opcoes || question.options;

  if (!Array.isArray(options) || options.length < 2) {
    throw new Error(`Questão ${index + 1}: o campo "opcoes" ou "options" deve ser um array com pelo menos 2 itens.`);
  }

  const correctAnswer =
    question.correta ??
    question.correctAnswer ??
    question.correctIndex;

  if (correctAnswer === undefined || Number.isNaN(Number(correctAnswer))) {
    throw new Error(`Questão ${index + 1}: informe "correta", "correctAnswer" ou "correctIndex" com índice numérico.`);
  }

  return {
    enunciado: question.enunciado || question.question || question.pergunta,
    opcoes: options,
    correta: Number(correctAnswer),
    tempoLimite: Number(question.tempoLimite ?? question.timeLimit ?? 30)
  };
}

function normalizeQuizPayload(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('O arquivo JSON precisa conter um objeto.');
  }

  const questions = Array.isArray(raw.questions) ? raw.questions : [];

  if (!raw.quizId) {
    throw new Error('Informe "quizId" no JSON.');
  }

  if (!raw.title) {
    throw new Error('Informe "title" no JSON.');
  }

  if (!questions.length) {
    throw new Error('Informe ao menos uma questão em "questions".');
  }

  return {
    quizId: raw.quizId,
    quizData: {
      title: raw.title,
      description: raw.description || '',
      disciplina: raw.disciplina || '',
      createdAt: raw.createdAt ? new Date(raw.createdAt) : new Date()
    },
    questions: questions.map(normalizeQuestion)
  };
}

async function importQuiz(jsonPath) {
  initializeFirebase();
  const db = getFirestore();

  const fileContent = readFileSync(jsonPath, 'utf-8');
  const raw = JSON.parse(fileContent);
  const { quizId, quizData, questions } = normalizeQuizPayload(raw);

  const quizRef = db.collection('quizzes').doc(quizId);
  await quizRef.set(quizData, { merge: true });

  const existingQuestions = await quizRef.collection('questions').get();
  const batch = db.batch();

  existingQuestions.docs.forEach((doc) => {
    batch.delete(doc.ref);
  });

  questions.forEach((question, index) => {
    const questionRef = quizRef.collection('questions').doc(`question-${String(index + 1).padStart(2, '0')}`);
    batch.set(questionRef, question);
  });

  await batch.commit();

  console.log(`Quiz "${quizData.title}" importado com ${questions.length} questões em quizzes/${quizId}.`);
}

const inputArg = process.argv[2];
const jsonPath = resolveInputPath(inputArg);

importQuiz(jsonPath)
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Erro ao importar quiz:', error.message);
    process.exit(1);
  });
