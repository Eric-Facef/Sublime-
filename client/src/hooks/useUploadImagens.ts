import type { Logo, TipoLogo } from '@shared/types';
import { posicaoPadraoLogo, xDoEscudo, Y_DO_ESCUDO } from '../data/catalogo';
import { useProjeto } from '../store/ProjetoContext';
import { useToast } from '../components/Toast';

const LIMITE_BYTES = 3 * 1024 * 1024;

function lerComoDataUrl(arquivo: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(String(leitor.result));
    leitor.onerror = () => reject(leitor.error);
    leitor.readAsDataURL(arquivo);
  });
}

/** Envio de imagens (escudo, patrocínio ou arte livre) para o uniforme. */
export function useUploadImagens(tipo: TipoLogo) {
  const { projeto, atualizar } = useProjeto();
  const toast = useToast();

  return async function enviar(arquivos: FileList | null) {
    for (const arquivo of Array.from(arquivos ?? [])) {
      if (!arquivo.type.startsWith('image/')) {
        toast('Escolha um arquivo de imagem.');
        continue;
      }
      if (arquivo.size > LIMITE_BYTES) {
        toast('Imagem muito grande. Limite: 3 MB.');
        continue;
      }

      const src = await lerComoDataUrl(arquivo);
      const posicao = tipo === 'patrocinio' ? 'Barriga' : 'Peito';
      const base = posicaoPadraoLogo(posicao);

      const logo: Logo = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        tipo,
        nome: arquivo.name,
        src,
        posicao,
        x: tipo === 'escudo' ? xDoEscudo(projeto.posicaoEscudo) : base.x,
        y: tipo === 'escudo' ? Y_DO_ESCUDO : base.y,
        tamanho: tipo === 'escudo' ? 48 : 70,
        rotacao: 0,
      };

      atualizar((p) => {
        // só pode haver um escudo
        if (tipo === 'escudo') p.logos = p.logos.filter((l) => l.tipo !== 'escudo');
        p.logos.push(logo);
      });
    }
  };
}
