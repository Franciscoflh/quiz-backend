import { getAuth } from '../config/firebaseAdmin.js';

export async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Token não informado ou mal formatado.'
      });
    }

    const token = authHeader.split(' ')[1];
    const decodedToken = await getAuth().verifyIdToken(token);

    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email || null,
      name: decodedToken.name || null
    };

    next();
  } catch (error) {
    console.error('Erro ao validar token:', error.message);

    return res.status(401).json({
      error: 'Token inválido ou expirado.',
      details: error.message
    });
  }
}
