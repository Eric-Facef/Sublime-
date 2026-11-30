import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env';
import { ErroHttp } from '../lib/erros';
import { LIMITES } from '../schemas/projeto';

export const PASTA_UPLOADS = path.resolve(env.UPLOAD_DIR);

export interface ArquivoSalvo {
  /** caminho relativo dentro de UPLOAD_DIR */
  arquivo: string;
  mime: string;
  bytes: number;
}

/** Detecta o tipo real pela assinatura (magic bytes), sem confiar no que o cliente declarou. */
function detectarTipo(b: Buffer): { mime: string; ext: string } | null {
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return { mime: 'image/png', ext: 'png' };
  }
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }
  if (b.length > 6 && b.subarray(0, 4).toString('ascii') === 'GIF8') {
    return { mime: 'image/gif', ext: 'gif' };
  }
  if (b.length > 12 && b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WEBP') {
    return { mime: 'image/webp', ext: 'webp' };
  }
  // SVG fica de fora de propósito: pode conter scripts.
  return null;
}

/** Valida e grava uma imagem recebida como data URL (base64). */
export async function salvarImagemDataUrl(dataUrl: string): Promise<ArquivoSalvo> {
  const virgula = dataUrl.indexOf(',');
  const cabecalho = virgula === -1 ? '' : dataUrl.slice(0, virgula);
  if (!/^data:image\/[\w.+-]+;base64$/i.test(cabecalho)) {
    throw new ErroHttp(400, 'Imagem em formato inválido.');
  }

  const buffer = Buffer.from(dataUrl.slice(virgula + 1), 'base64');
  if (buffer.length === 0) throw new ErroHttp(400, 'Imagem vazia.');
  if (buffer.length > LIMITES.maxBytesImagem) {
    throw new ErroHttp(413, 'Imagem muito grande. Limite: 3 MB.');
  }

  const tipo = detectarTipo(buffer);
  if (!tipo) throw new ErroHttp(400, 'Tipo de imagem não suportado. Use PNG, JPG, WEBP ou GIF.');

  const arquivo = `${randomUUID()}.${tipo.ext}`;
  await mkdir(PASTA_UPLOADS, { recursive: true });
  await writeFile(path.join(PASTA_UPLOADS, arquivo), buffer, { flag: 'wx' });

  return { arquivo, mime: tipo.mime, bytes: buffer.length };
}

/** Remove arquivos (usado para desfazer o upload se o pedido falhar ao salvar). */
export async function removerArquivos(arquivos: string[]): Promise<void> {
  await Promise.all(
    arquivos.map((a) => rm(path.join(PASTA_UPLOADS, path.basename(a)), { force: true }).catch(() => undefined)),
  );
}
