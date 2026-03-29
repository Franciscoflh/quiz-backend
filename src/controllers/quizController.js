import { listQuizzes, getQuizById } from '../services/quizService.js';

export async function getAllQuizzes(req, res) {
  try {
    const quizzes = await listQuizzes();

    return res.status(200).json({
      quizzes
    });
  } catch (error) {
    console.error('Erro ao listar quizzes:', error.message);
    return res.status(500).json({
      error: 'Erro interno ao listar quizzes.'
    });
  }
}

export async function getQuiz(req, res) {
  try {
    const { id } = req.params;
    const quiz = await getQuizById(id);

    if (!quiz) {
      return res.status(404).json({
        error: 'Quiz não encontrado.'
      });
    }

    return res.status(200).json(quiz);
  } catch (error) {
    console.error('Erro ao buscar quiz:', error.message);
    return res.status(500).json({
      error: 'Erro interno ao buscar quiz.'
    });
  }
}