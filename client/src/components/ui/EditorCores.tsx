import type { Peca, Projeto } from '@shared/types';
import { NOMES_PECAS, PALETA } from '../../data/catalogo';
import { useProjeto } from '../../store/ProjetoContext';

interface Props {
  chave: Peca | 'gola';
  max: number;
}

const listaDe = (p: Projeto, chave: Peca | 'gola'): string[] =>
  chave === 'gola' ? p.coresGola : p.cores[chave];

export function EditorCores({ chave, max }: Props) {
  const { projeto, atualizar } = useProjeto();
  const cores = listaDe(projeto, chave);
  const titulo = chave === 'gola' ? 'Cores da gola' : NOMES_PECAS[chave].toUpperCase();

  return (
    <div>
      <div className="section-label">
        {titulo} · até {max} cores
      </div>

      {cores.map((cor, i) => (
        <div key={i}>
          <div className="color-row">
            <label htmlFor={`cor-${chave}-${i}`}>Cor {i + 1}</label>
            <input
              id={`cor-${chave}-${i}`}
              type="color"
              value={cor}
              aria-label={`Cor ${i + 1} de ${titulo}`}
              onChange={(e) => {
                const valor = e.target.value;
                atualizar((p) => {
                  listaDe(p, chave)[i] = valor;
                }, `cor-${chave}-${i}`);
              }}
            />
            <button
              type="button"
              className="icon-btn"
              aria-label={`Remover cor ${i + 1}`}
              disabled={cores.length === 1}
              onClick={() =>
                atualizar((p) => {
                  listaDe(p, chave).splice(i, 1);
                })
              }
            >
              ×
            </button>
          </div>
          <div className="palette">
            {PALETA.map((c) => (
              <button
                key={c}
                type="button"
                className="swatch"
                style={{ background: c }}
                aria-label={`Selecionar cor ${c}`}
                title={c}
                onClick={() =>
                  atualizar((p) => {
                    listaDe(p, chave)[i] = c;
                  })
                }
              />
            ))}
          </div>
        </div>
      ))}

      <button
        type="button"
        className="ghost"
        style={{ marginTop: 12 }}
        disabled={cores.length >= max}
        onClick={() =>
          atualizar((p) => {
            listaDe(p, chave).push('#ffffff');
          })
        }
      >
        + Adicionar cor
      </button>
    </div>
  );
}
