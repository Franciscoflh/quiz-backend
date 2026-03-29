import { Router } from 'express';
import { createAttempt } from '../controllers/tentativaController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = Router();

router.post('/', authMiddleware, createAttempt);

export default router;