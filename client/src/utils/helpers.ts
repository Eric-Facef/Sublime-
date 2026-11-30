import type { Jogador, Projeto, Tamanho, TipoPeca } from '@shared/types';
import type { OrcamentoEntrada } from '@shared/orcamento';
import { TAMANHOS, TIPOS_PECA } from '../data/catalogo';

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const moeda = (valor: number): string => brl.format(valor);

export const clamp = (valor: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, valor));

export function quantidadeTotal(projeto: Projeto): number {
  return projeto.jogadores.reduce((soma, j) => soma + (Number(j.quantidade) || 0), 0);
}

export function entradaDoProjeto(projeto: Projeto): OrcamentoEntrada {
  return {
    pecas: projeto.pecas,
    quantidadeLogos: projeto.logos.length,
    temNomeNumero: Boolean(projeto.time || projeto.numero),
    quantidade: quantidadeTotal(projeto),
  };
}

export function pecasSelecionadas(projeto: Projeto): string[] {
  return (Object.keys(projeto.pecas) as (keyof Projeto['pecas'])[]).filter((k) => projeto.pecas[k]);
}

/** Lê um CSV (nome,número,tamanho,tipo de peça,quantidade). Aceita vírgula ou ponto e vírgula. */
export function parsearCsvJogadores(texto: string): Jogador[] {
  return texto
    .replace(/^﻿/, '')
    .split(/\r?\n/)
    .filter((linha) => linha.trim() !== '')
    .map((linha) => {
      const separador = linha.includes(';') ? ';' : ',';
      const [nome, numero, tamanho, peca, quantidade] = linha
        .split(separador)
        .map((c) => c.trim().replace(/^"|"$/g, ''));
      return {
        nome: nome ?? '',
        numero: numero ?? '',
        tamanho: (TAMANHOS as string[]).includes(tamanho ?? '') ? (tamanho as Tamanho) : 'M',
        peca: (TIPOS_PECA as string[]).includes(peca ?? '') ? (peca as TipoPeca) : 'Kit completo',
        quantidade: Math.max(1, parseInt(quantidade ?? '', 10) || 1),
      } satisfies Jogador;
    })
    .filter((j, i) => !(i === 0 && /nome/i.test(j.nome)));
}
