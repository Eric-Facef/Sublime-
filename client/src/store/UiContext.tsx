import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Lado } from '@shared/types';
import { ETAPAS } from '../data/catalogo';

export type Modal = 'orcamento' | 'salvar' | 'simulacoes' | 'nova' | null;

interface UiStore {
  etapa: number;
  irParaEtapa: (i: number) => void;
  lado: Lado;
  setLado: (l: Lado) => void;
  logoSelecionado: string | null;
  setLogoSelecionado: (id: string | null) => void;
  modal: Modal;
  setModal: (m: Modal) => void;
  reiniciarUi: () => void;
}

const Contexto = createContext<UiStore | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  const [etapa, setEtapa] = useState(0);
  const [lado, setLado] = useState<Lado>('frente');
  const [logoSelecionado, setLogoSelecionado] = useState<string | null>(null);
  const [modal, setModal] = useState<Modal>(null);

  const irParaEtapa = useCallback((i: number) => {
    setEtapa(Math.max(0, Math.min(ETAPAS.length - 1, i)));
    // No celular, leva a tela até os controles da etapa.
    if (window.innerWidth < 901) {
      setTimeout(() => {
        document.getElementById('controles')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 0);
    }
  }, []);

  const reiniciarUi = useCallback(() => {
    setEtapa(0);
    setLado('frente');
    setLogoSelecionado(null);
  }, []);

  const valor = useMemo(
    () => ({ etapa, irParaEtapa, lado, setLado, logoSelecionado, setLogoSelecionado, modal, setModal, reiniciarUi }),
    [etapa, irParaEtapa, lado, logoSelecionado, modal, reiniciarUi],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useUi(): UiStore {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useUi deve ser usado dentro de <UiProvider>');
  return ctx;
}
