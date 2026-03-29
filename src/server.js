import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { initializeFirebase } from './config/firebaseAdmin.js';

const PORT = process.env.PORT || 3000;

async function bootstrap() {
  try {
    initializeFirebase();

    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });
  } catch (error) {
    console.error('Erro ao iniciar aplicação:', error);
    process.exit(1);
  }
}

bootstrap();