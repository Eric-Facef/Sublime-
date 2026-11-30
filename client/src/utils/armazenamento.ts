import type { Projeto } from '@shared/types';

const CHAVE = 'sublime-simulacoes';

export interface Simulacao {
  nome: string;
  data: string;
  projeto: Projeto;
}

export function listarSimulacoes(): Simulacao[] {
  try {
    return JSON.parse(localStorage.getItem(CHAVE) ?? '[]') as Simulacao[];
  } catch {
    return [];
  }
}

/** Lança erro se o navegador estiver sem espaço (imagens grandes). */
export function salvarSimulacao(nome: string, projeto: Projeto): void {
  const lista = listarSimulacoes().filter((s) => s.nome !== nome);
  lista.unshift({
    nome,
    data: new Date().toLocaleString('pt-BR'),
    projeto: { ...projeto, nomeSimulacao: nome },
  });
  localStorage.setItem(CHAVE, JSON.stringify(lista.slice(0, 12)));
}

export function excluirSimulacao(indice: number): void {
  const lista = listarSimulacoes();
  lista.splice(indice, 1);
  localStorage.setItem(CHAVE, JSON.stringify(lista));
}
