import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';

type Mostrar = (mensagem: string) => void;

const Contexto = createContext<Mostrar | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [mensagem, setMensagem] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const mostrar = useCallback<Mostrar>((texto) => {
    setMensagem(texto);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMensagem(null), 3500);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const valor = useMemo(() => mostrar, [mostrar]);

  return (
    <Contexto.Provider value={valor}>
      {children}
      <div className="toast" role="status" aria-live="polite" style={{ display: mensagem ? 'block' : 'none' }}>
        {mensagem}
      </div>
    </Contexto.Provider>
  );
}

export function useToast(): Mostrar {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useToast deve ser usado dentro de <ToastProvider>');
  return ctx;
}
