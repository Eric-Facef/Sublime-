import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { ErroHttp } from '../lib/erros';

export const rotaNaoEncontrada: RequestHandler = (_req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada.' });
};

function erroDoBodyParser(err: unknown): { status: number; mensagem: string } | null {
  if (typeof err !== 'object' || err === null || !('type' in err)) return null;
  switch ((err as { type: unknown }).type) {
    case 'entity.too.large':
      return { status: 413, mensagem: 'Requisição grande demais. Reduza o tamanho das imagens.' };
    case 'entity.parse.failed':
      return { status: 400, mensagem: 'JSON inválido.' };
    default:
      return null;
  }
}

export const tratarErros: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    res.status(400).json({
      erro: 'Dados inválidos.',
      campos: err.issues.map((i) => ({ campo: i.path.join('.'), mensagem: i.message })),
    });
    return;
  }

  if (err instanceof ErroHttp) {
    res.status(err.status).json({ erro: err.message });
    return;
  }

  const bodyParser = erroDoBodyParser(err);
  if (bodyParser) {
    res.status(bodyParser.status).json({ erro: bodyParser.mensagem });
    return;
  }

  console.error(err);
  res.status(500).json({ erro: 'Erro interno do servidor.' });
};
