import { Router } from 'express';
import { assincrono } from '../lib/erros';
import { carregarTabelaPrecos } from '../services/precos';

export const catalogoRouter = Router();

// Preços e faixas de desconto vigentes (vêm do banco de dados).
catalogoRouter.get(
  '/catalogo',
  assincrono(async (_req, res) => {
    const { precos, faixas } = await carregarTabelaPrecos();
    res.json({ precos, faixasDesconto: faixas });
  }),
);
