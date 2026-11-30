import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { FAIXAS_DESCONTO } from '../../shared/orcamento';
import { PRECOS } from '../src/data/precos';

const prisma = new PrismaClient();

async function main() {
  // Preços iniciais (não sobrescreve valores que já foram editados).
  for (const [chave, valor] of Object.entries(PRECOS)) {
    await prisma.configPreco.upsert({
      where: { chave },
      update: {},
      create: { chave, valor },
    });
  }

  // Faixas de desconto iniciais.
  for (const faixa of FAIXAS_DESCONTO) {
    await prisma.faixaDesconto.upsert({
      where: { minimo: faixa.minimo },
      update: {},
      create: { minimo: faixa.minimo, taxa: faixa.taxa },
    });
  }

  // Administrador inicial (não altera a senha se o e-mail já existir).
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const senha = process.env.ADMIN_SENHA;
  if (email && senha) {
    await prisma.usuario.upsert({
      where: { email },
      update: {},
      create: {
        nome: process.env.ADMIN_NOME?.trim() || 'Administrador',
        email,
        senhaHash: await bcrypt.hash(senha, 10),
        papel: 'ADMIN',
      },
    });
    console.log(`Administrador garantido: ${email}`);
  } else {
    console.warn('ADMIN_EMAIL/ADMIN_SENHA não definidos: nenhum administrador foi criado.');
  }

  console.log('Seed concluído.');
}

main()
  .catch((erro) => {
    console.error(erro);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
