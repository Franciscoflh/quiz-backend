import { Router } from 'express';
import { getLeaderboard, getMyRanking } from '../controllers/leaderboardController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', getLeaderboard);
router.get('/me', authMiddleware, getMyRanking);

export default router;
