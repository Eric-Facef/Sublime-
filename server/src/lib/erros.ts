import type { NextFunction, Request, RequestHandler, Response } from 'express';

/** Erro esperado, com status HTTP e mensagem segura para devolver ao cliente. */
export class ErroHttp extends Error {
  constructor(
    public readonly status: number,
    mensagem: string,
  ) {
    super(mensagem);
    this.name = 'ErroHttp';
  }
}

/** Express 4 não captura erros de funções async sozinho; este wrapper encaminha para o handler de erros. */
export function assincrono(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>,
): RequestHandler {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
}
