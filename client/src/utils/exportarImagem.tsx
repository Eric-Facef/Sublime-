import type { Lado, Projeto } from '@shared/types';
import { renderToStaticMarkup } from 'react-dom/server';
import { UniformeSVG } from '../components/UniformeSVG';

function carregarImagem(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Falha ao gerar a imagem.'));
    };
    img.src = url;
  });
}

function svgDoLado(projeto: Projeto, lado: Lado): string {
  return renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 600" width="1000" height="1200">
      <UniformeSVG projeto={projeto} lado={lado} mini />
    </svg>,
  );
}

/** Gera um PNG com frente e costas lado a lado e baixa o arquivo. */
export async function baixarImagemUniforme(projeto: Projeto, nomeArquivo = 'uniforme-sublime.png'): Promise<void> {
  const [frente, costas] = await Promise.all([
    carregarImagem(svgDoLado(projeto, 'frente')),
    carregarImagem(svgDoLado(projeto, 'costas')),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = 2000;
  canvas.height = 1200;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas indisponível.');
  ctx.fillStyle = '#182421';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(frente, 0, 0, 1000, 1200);
  ctx.drawImage(costas, 1000, 0, 1000, 1200);

  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
  if (!blob) throw new Error('Não foi possível criar o PNG.');

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nomeArquivo;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
