import type { PosicaoLogo, TipoLogo } from '@shared/types';
import { POSICOES_LOGO, posicaoPadraoLogo } from '../../data/catalogo';
import { useProjeto } from '../../store/ProjetoContext';
import { useUi } from '../../store/UiContext';

interface Props {
  /** mostra somente logos deste tipo (escudo, patrocínio, imagem) */
  filtro?: TipoLogo;
}

export function ListaLogos({ filtro }: Props) {
  const { projeto, atualizar } = useProjeto();
  const { logoSelecionado, setLogoSelecionado } = useUi();
  const logos = projeto.logos.filter((l) => !filtro || l.tipo === filtro);

  if (!logos.length) return <p className="helper">Nenhuma imagem adicionada ainda.</p>;

  return (
    <>
      {logos.map((l) => (
        <div key={l.id} className={`logo-item ${logoSelecionado === l.id ? 'selected' : ''}`}>
          <div className="logo-item-head">
            <img src={l.src} alt={`Miniatura de ${l.nome}`} />
            <strong>{l.nome.slice(0, 21)}</strong>
            <button
              type="button"
              className="mini-btn"
              onClick={() => {
                if (logoSelecionado === l.id) setLogoSelecionado(null);
                atualizar((p) => {
                  p.logos = p.logos.filter((x) => x.id !== l.id);
                });
              }}
            >
              Remover
            </button>
          </div>

          <div className="field">
            <label htmlFor={`logo-pos-${l.id}`}>Posição</label>
            <select
              id={`logo-pos-${l.id}`}
              value={l.posicao}
              onChange={(e) => {
                const posicao = e.target.value as PosicaoLogo;
                const { x, y } = posicaoPadraoLogo(posicao);
                atualizar((p) => {
                  const alvo = p.logos.find((x2) => x2.id === l.id);
                  if (alvo) Object.assign(alvo, { posicao, x, y });
                });
              }}
            >
              {POSICOES_LOGO.map((pos) => (
                <option key={pos}>{pos}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor={`logo-tam-${l.id}`}>Tamanho</label>
            <input
              id={`logo-tam-${l.id}`}
              type="range"
              min={24}
              max={140}
              value={l.tamanho}
              onChange={(e) => {
                const valor = Number(e.target.value);
                atualizar((p) => {
                  const alvo = p.logos.find((x) => x.id === l.id);
                  if (alvo) alvo.tamanho = valor;
                }, `logo-tam-${l.id}`);
              }}
            />
          </div>

          <div className="field">
            <label htmlFor={`logo-rot-${l.id}`}>Rotação</label>
            <input
              id={`logo-rot-${l.id}`}
              type="range"
              min={-180}
              max={180}
              value={l.rotacao}
              onChange={(e) => {
                const valor = Number(e.target.value);
                atualizar((p) => {
                  const alvo = p.logos.find((x) => x.id === l.id);
                  if (alvo) alvo.rotacao = valor;
                }, `logo-rot-${l.id}`);
              }}
            />
          </div>
        </div>
      ))}
    </>
  );
}
