import { useEffect, useState } from 'react';
import type { Precos } from '@shared/orcamento';
import { PRECOS_PADRAO } from '../data/precosPadrao';
import { buscarPrecos } from '../utils/api';

let cache: Precos | null = null;

/** Preços vindos da API (com fallback local se o servidor estiver fora do ar). */
export function usePrecos(): Precos {
  const [precos, setPrecos] = useState<Precos>(cache ?? PRECOS_PADRAO);

  useEffect(() => {
    let ativo = true;
    buscarPrecos().then((p) => {
      if (p && ativo) {
        cache = p;
        setPrecos(p);
      }
    });
    return () => {
      ativo = false;
    };
  }, []);

  return precos;
}
