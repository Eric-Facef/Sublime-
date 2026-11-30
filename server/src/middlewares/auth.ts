import type { RequestHandler } from 'express';
import type { PapelUsuario } from '../../../shared/pedido';
import { ErroHttp } from '../lib/erros';
import { usuarioDoToken } from '../services/auth';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      usuario?: { id: string; nome: string; papel: PapelUsuario };
    }
  }
}

/** Exige `Authorization: Bearer <token>` válido. */
export const autenticar: RequestHandler = (req, _res, next) => {
  const cabecalho = req.headers.authorization ?? '';
  const [tipo, token] = cabecalho.split(' ');
  if (tipo !== 'Bearer' || !token) {
    next(new ErroHttp(401, 'Faça login para continuar.'));
    return;
  }

  usuarioDoToken(token)
    .then((u) => {
      req.usuario = { id: u.id, nome: u.nome, papel: u.papel };
      next();
    })
    .catch(next);
};

/** Restringe a rota a determinados papéis (use depois de `autenticar`). */
export const exigirPapel =
  (...papeis: PapelUsuario[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.usuario || !papeis.includes(req.usuario.papel)) {
      next(new ErroHttp(403, 'Você não tem permissão para esta ação.'));
      return;
    }
    next();
  };
