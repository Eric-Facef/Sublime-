import type { Jogador, Tamanho, TipoPeca } from '@shared/types';
import { TAMANHOS, TIPOS_PECA } from '../../data/catalogo';
import { useProjeto } from '../../store/ProjetoContext';
import { parsearCsvJogadores } from '../../utils/helpers';
import { useToast } from '../Toast';

export function EtapaJogadores() {
  const { projeto, atualizar } = useProjeto();
  const toast = useToast();

  function editar<K extends keyof Jogador>(indice: number, campo: K, valor: Jogador[K]) {
    atualizar((p) => {
      p.jogadores[indice][campo] = valor;
    }, `jogador-${indice}-${campo}`);
  }

  async function importarCsv(arquivo: File | undefined) {
    if (!arquivo) return;
    const novos = parsearCsvJogadores(await arquivo.text());
    if (!novos.length) {
      toast('CSV sem jogadores válidos.');
      return;
    }
    atualizar((p) => {
      p.jogadores.push(...novos);
    });
    toast(`${novos.length} jogador(es) importado(s).`);
  }

  return (
    <>
      <p className="sub">Organize as peças e quantidades de cada jogador.</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Número</th>
              <th>Tamanho</th>
              <th>Tipo de peça</th>
              <th>Qtd.</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {projeto.jogadores.map((j, i) => (
              <tr key={i}>
                <td>
                  <input
                    aria-label={`Nome do jogador ${i + 1}`}
                    value={j.nome}
                    onChange={(e) => editar(i, 'nome', e.target.value)}
                  />
                </td>
                <td>
                  <input
                    aria-label={`Número do jogador ${i + 1}`}
                    value={j.numero}
                    onChange={(e) => editar(i, 'numero', e.target.value)}
                  />
                </td>
                <td>
                  <select
                    aria-label={`Tamanho do jogador ${i + 1}`}
                    value={j.tamanho}
                    onChange={(e) => editar(i, 'tamanho', e.target.value as Tamanho)}
                  >
                    {TAMANHOS.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <select
                    aria-label={`Tipo de peça do jogador ${i + 1}`}
                    value={j.peca}
                    onChange={(e) => editar(i, 'peca', e.target.value as TipoPeca)}
                  >
                    {TIPOS_PECA.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <input
                    type="number"
                    min={1}
                    aria-label={`Quantidade do jogador ${i + 1}`}
                    value={j.quantidade}
                    onChange={(e) => editar(i, 'quantidade', Math.max(1, Number(e.target.value) || 1))}
                  />
                </td>
                <td>
                  <button
                    type="button"
                    className="remove"
                    aria-label={`Remover jogador ${i + 1}`}
                    onClick={() =>
                      atualizar((p) => {
                        p.jogadores.splice(i, 1);
                      })
                    }
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="editor-bottom">
        <button
          type="button"
          className="ghost"
          onClick={() =>
            atualizar((p) => {
              p.jogadores.push({ nome: '', numero: '', tamanho: 'M', peca: 'Kit completo', quantidade: 1 });
            })
          }
        >
          + Jogador
        </button>
        <label className="ghost" htmlFor="arquivo-csv" style={{ cursor: 'pointer' }}>
          Importar CSV
        </label>
        <input
          id="arquivo-csv"
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          aria-label="Importar jogadores de CSV"
          onChange={(e) => {
            void importarCsv(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </div>
      <p className="helper">CSV: nome,número,tamanho,tipo de peça,quantidade. Aceita ponto e vírgula.</p>
    </>
  );
}
