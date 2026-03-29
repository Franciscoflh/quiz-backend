import { Router } from 'express';
import { getAllQuizzes, getQuiz } from '../controllers/quizController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', authMiddleware, getAllQuizzes);
router.get('/:id', authMiddleware, getQuiz);

export default router;