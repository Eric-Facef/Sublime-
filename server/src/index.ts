import { criarApp } from './app';
import { env } from './config/env';
import { prisma } from './lib/prisma';

const app = criarApp();

const servidor = app.listen(env.PORT, () => {
  console.log(`API do simulador rodando em http://localhost:${env.PORT}`);
});

async function encerrar() {
  servidor.close();
  await prisma.$disconnect();
  process.exit(0);
}
process.on('SIGINT', () => void encerrar());
process.on('SIGTERM', () => void encerrar());
