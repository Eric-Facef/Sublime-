import express, { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { assincrono, ErroHttp } from '../lib/erros';
import { projetoSchema } from '../schemas/projeto';
import { buscarPedidoPublico, criarPedido } from '../services/pedidos';

export const pedidosRouter = Router();

// Este router é montado ANTES do parser global (100 kb) porque o pedido carrega
// as imagens em base64 (até 8 imagens de 3 MB).
const parserComImagens = express.json({ limit: '35mb' });

const limitarCriacao = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { erro: 'Muitos pedidos enviados. Tente novamente mais tarde.' },
});

// POST /api/pedidos — recebe o Projeto do simulador (com o contato) e registra o pedido.
pedidosRouter.post(
  '/',
  limitarCriacao,
  parserComImagens,
  assincrono(async (req, res) => {
    const projeto = projetoSchema.parse(req.body);
    const pedido = await criarPedido(projeto);
    res.status(201).json({ pedido });
  }),
);

// GET /api/pedidos/acompanhar/:codigo — status do pedido para o cliente (link público).
pedidosRouter.get(
  '/acompanhar/:codigo',
  assincrono(async (req, res) => {
    const codigo = req.params.codigo ?? '';
    if (!/^[\w-]{8,32}$/.test(codigo)) throw new ErroHttp(404, 'Pedido não encontrado.');
    res.json({ pedido: await buscarPedidoPublico(codigo) });
  }),
);
