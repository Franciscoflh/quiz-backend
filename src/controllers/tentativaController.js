import { saveAttempt } from '../services/tentativaService.js';

export async function createAttempt(req, res) {
  try {
    const { quizId, score, total, durationSeconds } = req.body;

    if (!req.user?.uid) {
      return res.status(401).json({
        error: 'Usuario autenticado e obrigatorio.'
      });
    }

    if (!quizId) {
      return res.status(400).json({
        error: 'quizId e obrigatorio.'
      });
    }

    if (score === undefined || total === undefined) {
      return res.status(400).json({
        error: 'Campos obrigatorios: score e total.'
      });
    }

    const normalizedScore = Number(score);
    const normalizedTotal = Number(total);
    const normalizedDuration = Number(durationSeconds || 0);

    if (Number.isNaN(normalizedScore) || Number.isNaN(normalizedTotal)) {
      return res.status(400).json({
        error: 'score e total devem ser numericos.'
      });
    }

    if (normalizedTotal <= 0) {
      return res.status(400).json({
        error: 'total deve ser maior que zero.'
      });
    }

    const attempt = await saveAttempt({
      userId: req.user.uid,
      userName: req.user.name,
      userEmail: req.user.email,
      quizId,
      score: normalizedScore,
      total: normalizedTotal,
      durationSeconds: Number.isNaN(normalizedDuration) ? 0 : normalizedDuration
    });

    return res.status(201).json({
      message: 'Tentativa salva com sucesso.',
      attempt
    });
  } catch (error) {
    console.error('Erro ao salvar tentativa:', error.message);
    return res.status(500).json({
      error: 'Erro interno ao salvar tentativa.'
    });
  }
}
