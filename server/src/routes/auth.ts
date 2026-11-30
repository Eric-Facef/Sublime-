import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { assincrono } from '../lib/erros';
import { prisma } from '../lib/prisma';
import { autenticar } from '../middlewares/auth';
import { entrar, paraDto } from '../services/auth';
import { trocarPropriaSenha } from '../services/usuarios';

export const authRouter = Router();

const limitarLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { erro: 'Muitas tentativas de login. Aguarde alguns minutos.' },
});

const loginSchema = z.object({
  email: z.string().trim().email().max(200),
  senha: z.string().min(1).max(200),
});

authRouter.post(
  '/login',
  limitarLogin,
  assincrono(async (req, res) => {
    const { email, senha } = loginSchema.parse(req.body);
    res.json(await entrar(email, senha));
  }),
);

authRouter.get(
  '/me',
  autenticar,
  assincrono(async (req, res) => {
    const usuario = await prisma.usuario.findUniqueOrThrow({ where: { id: req.usuario!.id } });
    res.json({ usuario: paraDto(usuario) });
  }),
);

// Troca da própria senha (exige a senha atual).
authRouter.post(
  '/senha',
  autenticar,
  limitarLogin,
  assincrono(async (req, res) => {
    const { senhaAtual, novaSenha } = z
      .object({
        senhaAtual: z.string().min(1).max(200),
        novaSenha: z.string().min(8, 'A nova senha precisa ter ao menos 8 caracteres.').max(100),
      })
      .parse(req.body);
    await trocarPropriaSenha(req.usuario!.id, senhaAtual, novaSenha);
    res.json({ ok: true });
  }),
);
