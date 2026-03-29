import {
  getTopLeaderboardByQuizId,
  getUserRankingByQuizId
} from '../services/leaderboardService.js';

function getQuizIdFromRequest(req) {
  return req.query.quizId || req.params.quizId;
}

export async function getLeaderboard(req, res) {
  try {
    const quizId = getQuizIdFromRequest(req);

    if (!quizId) {
      return res.status(400).json({
        error: 'quizId e obrigatorio.'
      });
    }

    const leaderboard = await getTopLeaderboardByQuizId(quizId);

    return res.status(200).json(leaderboard);
  } catch (error) {
    console.error('Erro ao buscar leaderboard:', error.message);
    return res.status(500).json({
      error: 'Erro interno ao buscar leaderboard.'
    });
  }
}

export async function getMyRanking(req, res) {
  try {
    const quizId = getQuizIdFromRequest(req);

    if (!quizId) {
      return res.status(400).json({
        error: 'quizId e obrigatorio.'
      });
    }

    if (!req.user?.uid) {
      return res.status(401).json({
        error: 'Usuario autenticado e obrigatorio.'
      });
    }

    const ranking = await getUserRankingByQuizId({
      quizId,
      userId: req.user.uid
    });

    if (!ranking) {
      return res.status(404).json({
        error: 'Usuario nao encontrado no leaderboard deste quiz.'
      });
    }

    return res.status(200).json(ranking);
  } catch (error) {
    console.error('Erro ao buscar ranking do usuario:', error.message);
    return res.status(500).json({
      error: 'Erro interno ao buscar ranking do usuario.'
    });
  }
}
