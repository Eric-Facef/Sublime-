import { Router } from 'express';
import { assincrono } from '../lib/erros';
import { orcamentoEntradaSchema } from '../schemas/projeto';
import { calcularOrcamentoOficial } from '../services/orcamento';

export const orcamentoRouter = Router();

// Recalcula o orçamento no servidor (valor oficial, não depende do navegador).
orcamentoRouter.post(
  '/orcamento',
  assincrono(async (req, res) => {
    const entrada = orcamentoEntradaSchema.parse(req.body);
    res.json({ orcamento: await calcularOrcamentoOficial(entrada) });
  }),
);
