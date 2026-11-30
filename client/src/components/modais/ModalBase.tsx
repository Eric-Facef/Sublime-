import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';

interface Props {
  titulo: string;
  aoFechar: () => void;
  children: ReactNode;
}

export function ModalBase({ titulo, aoFechar, children }: Props) {
  const botaoFechar = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    botaoFechar.current?.focus();
  }, []);

  return (
    <div
      className="modal-backdrop open"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) aoFechar();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="titulo-modal">
        <div className="modal-head">
          <h2 id="titulo-modal">{titulo}</h2>
          <button ref={botaoFechar} type="button" className="icon-btn" aria-label="Fechar" onClick={aoFechar}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
