import { ETAPAS } from '../data/catalogo';
import { useUi } from '../store/UiContext';

export function BarraEtapas() {
  const { etapa, irParaEtapa } = useUi();

  return (
    <nav className="sidebar" aria-label="Etapas de personalização">
      <div className="sidebar-title">PERSONALIZAÇÃO</div>
      {ETAPAS.map((nome, i) => (
        <button
          key={nome}
          type="button"
          className={`step ${etapa === i ? 'active' : ''}`}
          aria-current={etapa === i ? 'step' : undefined}
          onClick={() => irParaEtapa(i)}
        >
          <span className="step-num">{String(i + 1).padStart(2, '0')}</span>
          {nome}
        </button>
      ))}
      <div className="sidebar-note">
        <strong>✦ Feito para o seu time</strong>
        Monte, visualize e compartilhe uma estimativa do seu uniforme personalizado.
      </div>
    </nav>
  );
}
