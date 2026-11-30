import type { Contato, Projeto } from '@shared/types';
import type { Orcamento } from '@shared/orcamento';
import { moeda, pecasSelecionadas } from './helpers';

const ESTAMPAS_NOMES: Record<Projeto['estampa'], string> = {
  lisa: 'Lisa',
  listras: 'Listras',
  vertical: 'Faixas verticais',
  degrade: 'Degradê',
  diagonal: 'Diagonal',
  sublimacao: 'Sublimação',
};

export interface RegistroPedido {
  protocolo: string;
  /** link para o cliente acompanhar o pedido */
  link: string;
}

export function montarMensagem(projeto: Projeto, orcamento: Orcamento, registro?: RegistroPedido): string {
  const c: Contato = projeto.contato;
  const jogadores = projeto.jogadores
    .map((j) => `• ${j.nome || 'Sem nome'} #${j.numero || '-'} — ${j.tamanho}, ${j.peca}, ${j.quantidade} un.`)
    .join('\n');

  return [
    '*Pedido de uniforme — Sublime +*',
    ...(registro ? [`Protocolo: ${registro.protocolo}`] : []),
    `Cliente: ${c.nome || 'Não informado'}`,
    `Telefone: ${c.telefone || 'Não informado'}`,
    `Cidade/UF: ${c.cidade || 'Não informado'}`,
    `Peças: ${pecasSelecionadas(projeto).join(', ')}`,
    `Modelo: ${projeto.modeloCamisa} / ${projeto.modeloCalcao}`,
    `Estampa: ${ESTAMPAS_NOMES[projeto.estampa]}`,
    `Cores camisa: ${projeto.cores.camisa.join(', ')}`,
    `Cores calção: ${projeto.cores.calcao.join(', ')}`,
    `Cores meião: ${projeto.cores.meiao.join(', ')}`,
    `Time: ${projeto.time} | Número: ${projeto.numero}`,
    `Logos: ${projeto.logos.length}${registro ? ' (imagens já registradas no pedido)' : ' (as imagens devem ser enviadas separadamente)'}`,
    'Jogadores:',
    jogadores,
    `Quantidade total: ${orcamento.quantidade}`,
    `Subtotal: ${moeda(orcamento.subtotal)}`,
    `Desconto: ${Math.round(orcamento.taxaDesconto * 100)}%`,
    `*Total estimado: ${moeda(orcamento.total)}*`,
    `Observações: ${c.observacoes || 'Nenhuma'}`,
    'Valor estimado, sujeito a confirmação.',
    ...(registro ? [`Acompanhe o pedido: ${registro.link}`] : []),
  ].join('\n');
}

/** Número comercial configurado em client/.env (VITE_WHATSAPP_NUMBER). */
export const NUMERO_WHATSAPP = (import.meta.env.VITE_WHATSAPP_NUMBER ?? '').replace(/\D/g, '');

export function abrirWhatsapp(mensagem: string): void {
  const url = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensagem)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

export async function copiarTexto(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = texto;
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}
