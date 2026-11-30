import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Projeto } from '@shared/types';
import { projetoInicial } from '../data/projetoInicial';

interface Estado {
  projeto: Projeto;
  passado: Projeto[];
  futuro: Projeto[];
}

interface ProjetoStore {
  projeto: Projeto;
  podeDesfazer: boolean;
  podeRefazer: boolean;
  /** Altera uma cópia do projeto e registra no histórico. `chave` agrupa edições rápidas (digitar, arrastar cor). */
  atualizar: (fn: (rascunho: Projeto) => void, chave?: string) => void;
  /** Altera sem registrar no histórico (ex.: arrastar logo, dados de contato). */
  atualizarSemHistorico: (fn: (rascunho: Projeto) => void) => void;
  empilharHistorico: (snapshot: Projeto) => void;
  desfazer: () => void;
  refazer: () => void;
  substituir: (novo: Projeto) => void;
  reiniciar: () => void;
}

const LIMITE_HISTORICO = 80;
const JANELA_AGRUPAR_MS = 800;

const Contexto = createContext<ProjetoStore | null>(null);

export function ProjetoProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>({
    projeto: projetoInicial(),
    passado: [],
    futuro: [],
  });
  const ultimaChave = useRef<string | null>(null);
  const ultimoTempo = useRef(0);

  const atualizar = useCallback((fn: (r: Projeto) => void, chave?: string) => {
    const agora = Date.now();
    const agrupar =
      !!chave && ultimaChave.current === chave && agora - ultimoTempo.current < JANELA_AGRUPAR_MS;
    ultimaChave.current = chave ?? null;
    ultimoTempo.current = agora;

    setEstado((e) => {
      const novo = structuredClone(e.projeto);
      fn(novo);
      return {
        projeto: novo,
        passado: agrupar ? e.passado : [...e.passado.slice(-(LIMITE_HISTORICO - 1)), e.projeto],
        futuro: [],
      };
    });
  }, []);

  const atualizarSemHistorico = useCallback((fn: (r: Projeto) => void) => {
    setEstado((e) => {
      const novo = structuredClone(e.projeto);
      fn(novo);
      return { ...e, projeto: novo };
    });
  }, []);

  const empilharHistorico = useCallback((snapshot: Projeto) => {
    ultimaChave.current = null;
    setEstado((e) => ({
      ...e,
      passado: [...e.passado.slice(-(LIMITE_HISTORICO - 1)), snapshot],
      futuro: [],
    }));
  }, []);

  const desfazer = useCallback(() => {
    ultimaChave.current = null;
    setEstado((e) => {
      if (!e.passado.length) return e;
      const anterior = e.passado[e.passado.length - 1];
      return {
        projeto: anterior,
        passado: e.passado.slice(0, -1),
        futuro: [...e.futuro, e.projeto],
      };
    });
  }, []);

  const refazer = useCallback(() => {
    ultimaChave.current = null;
    setEstado((e) => {
      if (!e.futuro.length) return e;
      const proximo = e.futuro[e.futuro.length - 1];
      return {
        projeto: proximo,
        passado: [...e.passado, e.projeto],
        futuro: e.futuro.slice(0, -1),
      };
    });
  }, []);

  const substituir = useCallback((novo: Projeto) => {
    ultimaChave.current = null;
    setEstado((e) => ({
      projeto: novo,
      passado: [...e.passado.slice(-(LIMITE_HISTORICO - 1)), e.projeto],
      futuro: [],
    }));
  }, []);

  const reiniciar = useCallback(() => substituir(projetoInicial()), [substituir]);

  const valor = useMemo<ProjetoStore>(
    () => ({
      projeto: estado.projeto,
      podeDesfazer: estado.passado.length > 0,
      podeRefazer: estado.futuro.length > 0,
      atualizar,
      atualizarSemHistorico,
      empilharHistorico,
      desfazer,
      refazer,
      substituir,
      reiniciar,
    }),
    [estado, atualizar, atualizarSemHistorico, empilharHistorico, desfazer, refazer, substituir, reiniciar],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useProjeto(): ProjetoStore {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useProjeto deve ser usado dentro de <ProjetoProvider>');
  return ctx;
}
