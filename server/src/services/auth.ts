import bcrypt from 'bcryptjs';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import type { UsuarioDto } from '../../../shared/pedido';
import { env } from '../config/env';
import { ErroHttp } from '../lib/erros';
import { prisma } from '../lib/prisma';

// Hash falso para gastar o mesmo tempo quando o e-mail não existe (evita revelar quais e-mails são válidos).
const HASH_FALSO = bcrypt.hashSync('senha-inexistente', 10);

export const hashSenha = (senha: string): Promise<string> => bcrypt.hash(senha, 10);

export async function entrar(email: string, senha: string): Promise<{ token: string; usuario: UsuarioDto }> {
  const usuario = await prisma.usuario.findUnique({ where: { email: email.trim().toLowerCase() } });
  const senhaOk = await bcrypt.compare(senha, usuario?.senhaHash ?? HASH_FALSO);

  if (!usuario || !usuario.ativo || !senhaOk) {
    throw new ErroHttp(401, 'E-mail ou senha incorretos.');
  }

  const token = jwt.sign({ papel: usuario.papel }, env.JWT_SECRET, {
    subject: usuario.id,
    expiresIn: Math.round(env.JWT_EXPIRA_HORAS * 3600),
  });

  return { token, usuario: paraDto(usuario) };
}

/** Valida o token e confirma no banco que o usuário continua ativo. */
export async function usuarioDoToken(token: string) {
  let payload: string | JwtPayload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch {
    throw new ErroHttp(401, 'Sessão expirada. Faça login novamente.');
  }
  if (typeof payload === 'string' || !payload.sub) throw new ErroHttp(401, 'Token inválido.');

  const usuario = await prisma.usuario.findUnique({ where: { id: payload.sub } });
  if (!usuario || !usuario.ativo) throw new ErroHttp(401, 'Usuário inativo ou removido.');
  return usuario;
}

export function paraDto(u: { id: string; nome: string; email: string; papel: UsuarioDto['papel'] }): UsuarioDto {
  return { id: u.id, nome: u.nome, email: u.email, papel: u.papel };
}
