import type { ReactNode } from 'react';

interface CampoTextoProps {
  id: string;
  rotulo: string;
  valor: string;
  onChange: (valor: string) => void;
  tipo?: string;
  placeholder?: string;
}

export function CampoTexto({ id, rotulo, valor, onChange, tipo = 'text', placeholder }: CampoTextoProps) {
  return (
    <div className="field">
      <label htmlFor={id}>{rotulo}</label>
      <input id={id} type={tipo} value={valor} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

interface CampoSelectProps<T extends string> {
  id: string;
  rotulo: string;
  valor: T;
  opcoes: readonly T[];
  onChange: (valor: T) => void;
}

export function CampoSelect<T extends string>({ id, rotulo, valor, opcoes, onChange }: CampoSelectProps<T>) {
  return (
    <div className="field">
      <label htmlFor={id}>{rotulo}</label>
      <select id={id} value={valor} onChange={(e) => onChange(e.target.value as T)}>
        {opcoes.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}

interface AlternadorProps {
  titulo: string;
  descricao?: string;
  marcado: boolean;
  onChange: (marcado: boolean) => void;
}

export function Alternador({ titulo, descricao, marcado, onChange }: AlternadorProps) {
  return (
    <label className="toggle-row">
      <span>
        {titulo}
        {descricao && <small>{descricao}</small>}
      </span>
      <input type="checkbox" checked={marcado} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

interface ChipProps {
  selecionado: boolean;
  onClick: () => void;
  children: ReactNode;
}

export function Chip({ selecionado, onClick, children }: ChipProps) {
  return (
    <button type="button" className={`chip ${selecionado ? 'selected' : ''}`} onClick={onClick}>
      {children}
    </button>
  );
}

interface CartaoOpcaoProps {
  selecionado: boolean;
  simbolo: string;
  onClick: () => void;
  children: ReactNode;
}

export function CartaoOpcao({ selecionado, simbolo, onClick, children }: CartaoOpcaoProps) {
  return (
    <button type="button" className={`model-card ${selecionado ? 'selected' : ''}`} onClick={onClick}>
      <span className="symbol">{simbolo}</span>
      {children}
    </button>
  );
}
