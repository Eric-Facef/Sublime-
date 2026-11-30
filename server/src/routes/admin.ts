import { Router } from 'express';
import { z } from 'zod';
import { PRIORIDADES, STATUS_PEDIDO } from '../../../shared/pedido';
import { assincrono } from '../lib/erros';
import { autenticar, exigirPapel } from '../middlewares/auth';
import { carregarTabelaPrecos, salvarTabelaPrecos } from '../services/precos';
import { atualizarUsuario, criarUsuario, listarUsuarios } from '../services/usuarios';
import {
  alterarPrioridade,
  alterarStatus,
  arquivoDoLogo,
  detalharPedido,
  listarPedidos,
  resumoPorStatus,
} from '../services/pedidosAdmin';

export const adminRouter = Router();

// Tudo em /api/admin exige login.
adminRouter.use(autenticar);

const statusEnum = z.enum(STATUS_PEDIDO);
const prioridadeEnum = z.enum(PRIORIDADES);

const filtrosSchema = z.object({
  status: statusEnum.optional(),
  prioridade: prioridadeEnum.optional(),
  busca: z.string().trim().max(80).optional(),
  ordem: z.enum(['recentes', 'prioridade']).default('recentes'),
  pagina: z.coerce.number().int().min(1).default(1),
  porPagina: z.coerce.number().int().min(1).max(100).default(20),
});

const idSchema = z.string().min(1).max(40);

adminRouter.get(
  '/pedidos',
  assincrono(async (req, res) => {
    res.json(await listarPedidos(filtrosSchema.parse(req.query)));
  }),
);

adminRouter.get(
  '/pedidos/resumo',
  assincrono(async (_req, res) => {
    res.json({ resumo: await resumoPorStatus() });
  }),
);

adminRouter.get(
  '/pedidos/:id',
  assincrono(async (req, res) => {
    res.json({ pedido: await detalharPedido(idSchema.parse(req.params.id)) });
  }),
);

adminRouter.patch(
  '/pedidos/:id/status',
  assincrono(async (req, res) => {
    const id = idSchema.parse(req.params.id);
    const { status, nota } = z
      .object({ status: statusEnum, nota: z.string().trim().max(500).optional() })
      .parse(req.body);
    await alterarStatus(id, status, nota, req.usuario!.id);
    res.json({ pedido: await detalharPedido(id) });
  }),
);

adminRouter.patch(
  '/pedidos/:id/prioridade',
  assincrono(async (req, res) => {
    const id = idSchema.parse(req.params.id);
    const { prioridade } = z.object({ prioridade: prioridadeEnum }).parse(req.body);
    await alterarPrioridade(id, prioridade);
    res.json({ pedido: await detalharPedido(id) });
  }),
);

// Imagem enviada pelo cliente (escudo/patrocínio). Só para usuários logados.
adminRouter.get(
  '/pedidos/:id/logos/:logoId/arquivo',
  assincrono(async (req, res) => {
    const { caminho, mime } = await arquivoDoLogo(
      idSchema.parse(req.params.id),
      idSchema.parse(req.params.logoId),
    );
    res.type(mime).setHeader('Cache-Control', 'private, max-age=3600');
    res.sendFile(caminho, (erro) => {
      if (erro && !res.headersSent) res.status(404).json({ erro: 'Arquivo não encontrado.' });
    });
  }),
);

// ---------- Equipe (somente administradores) ----------

const papelEnum = z.enum(['ADMIN', 'OPERADOR']);
const senhaSchema = z.string().min(8, 'A senha precisa ter ao menos 8 caracteres.').max(100);

adminRouter.get(
  '/usuarios',
  exigirPapel('ADMIN'),
  assincrono(async (_req, res) => {
    res.json({ usuarios: await listarUsuarios() });
  }),
);

adminRouter.post(
  '/usuarios',
  exigirPapel('ADMIN'),
  assincrono(async (req, res) => {
    const dados = z
      .object({
        nome: z.string().trim().min(2).max(100),
        email: z.string().trim().email().max(200),
        senha: senhaSchema,
        papel: papelEnum.default('OPERADOR'),
      })
      .parse(req.body);
    res.status(201).json({ usuario: await criarUsuario(dados) });
  }),
);

adminRouter.patch(
  '/usuarios/:id',
  exigirPapel('ADMIN'),
  assincrono(async (req, res) => {
    const dados = z
      .object({
        nome: z.string().trim().min(2).max(100).optional(),
        papel: papelEnum.optional(),
        ativo: z.boolean().optional(),
        novaSenha: senhaSchema.optional(),
      })
      .parse(req.body);
    res.json({ usuario: await atualizarUsuario(idSchema.parse(req.params.id), dados, req.usuario!.id) });
  }),
);

// ---------- Preços e descontos ----------

adminRouter.get(
  '/precos',
  assincrono(async (_req, res) => {
    const { precos, faixas } = await carregarTabelaPrecos();
    res.json({ precos, faixasDesconto: faixas });
  }),
);

const valorSchema = z.number().min(0).max(100000);

adminRouter.put(
  '/precos',
  exigirPapel('ADMIN'),
  assincrono(async (req, res) => {
    const dados = z
      .object({
        precos: z.object({
          camisa: valorSchema,
          calcao: valorSchema,
          meiao: valorSchema,
          logo: valorSchema,
          nomeNumero: valorSchema,
        }),
        faixasDesconto: z
          .array(z.object({ minimo: z.number().int().min(2).max(100000), taxa: z.number().min(0).max(0.9) }))
          .max(10)
          .refine((f) => new Set(f.map((x) => x.minimo)).size === f.length, 'Há faixas com a mesma quantidade.'),
      })
      .parse(req.body);
    const salvo = await salvarTabelaPrecos({ precos: dados.precos, faixas: dados.faixasDesconto });
    res.json({ precos: salvo.precos, faixasDesconto: salvo.faixas });
  }),
);
