import bcrypt from 'bcryptjs';
import type { PapelUsuario, UsuarioEquipeDto } from '../../../shared/pedido';
import { ErroHttp } from '../lib/erros';
import { prisma } from '../lib/prisma';
import { hashSenha } from './auth';

function paraEquipeDto(u: {
  id: string;
  nome: string;
  email: string;
  papel: PapelUsuario;
  ativo: boolean;
  criadoEm: Date;
}): UsuarioEquipeDto {
  return {
    id: u.id,
    nome: u.nome,
    email: u.email,
    papel: u.papel,
    ativo: u.ativo,
    criadoEm: u.criadoEm.toISOString(),
  };
}

export async function listarUsuarios(): Promise<UsuarioEquipeDto[]> {
  const usuarios = await prisma.usuario.findMany({ orderBy: [{ ativo: 'desc' }, { nome: 'asc' }] });
  return usuarios.map(paraEquipeDto);
}

export async function criarUsuario(dados: {
  nome: string;
  email: string;
  senha: string;
  papel: PapelUsuario;
}): Promise<UsuarioEquipeDto> {
  const email = dados.email.trim().toLowerCase();
  const existente = await prisma.usuario.findUnique({ where: { email } });
  if (existente) throw new ErroHttp(409, 'Já existe um usuário com este e-mail.');

  const criado = await prisma.usuario.create({
    data: { nome: dados.nome, email, senhaHash: await hashSenha(dados.senha), papel: dados.papel },
  });
  return paraEquipeDto(criado);
}

/** Garante que o sistema nunca fique sem nenhum administrador ativo. */
async function exigirOutroAdminAtivo(idExcluido: string): Promise<void> {
  const outros = await prisma.usuario.count({
    where: { papel: 'ADMIN', ativo: true, id: { not: idExcluido } },
  });
  if (outros === 0) {
    throw new ErroHttp(409, 'É preciso manter pelo menos um administrador ativo.');
  }
}

export async function atualizarUsuario(
  id: string,
  dados: { nome?: string; papel?: PapelUsuario; ativo?: boolean; novaSenha?: string },
  idQuemEdita: string,
): Promise<UsuarioEquipeDto> {
  const atual = await prisma.usuario.findUnique({ where: { id } });
  if (!atual) throw new ErroHttp(404, 'Usuário não encontrado.');

  const perdeAdmin =
    atual.papel === 'ADMIN' && atual.ativo && (dados.papel === 'OPERADOR' || dados.ativo === false);

  if (id === idQuemEdita && (dados.ativo === false || dados.papel === 'OPERADOR')) {
    throw new ErroHttp(409, 'Você não pode desativar nem rebaixar a si mesmo. Peça a outro administrador.');
  }
  if (perdeAdmin) await exigirOutroAdminAtivo(id);

  const atualizado = await prisma.usuario.update({
    where: { id },
    data: {
      nome: dados.nome,
      papel: dados.papel,
      ativo: dados.ativo,
      senhaHash: dados.novaSenha ? await hashSenha(dados.novaSenha) : undefined,
    },
  });
  return paraEquipeDto(atualizado);
}

export async function trocarPropriaSenha(id: string, senhaAtual: string, novaSenha: string): Promise<void> {
  const usuario = await prisma.usuario.findUnique({ where: { id } });
  if (!usuario || !(await bcrypt.compare(senhaAtual, usuario.senhaHash))) {
    throw new ErroHttp(400, 'A senha atual está incorreta.');
  }
  await prisma.usuario.update({ where: { id }, data: { senhaHash: await hashSenha(novaSenha) } });
}
