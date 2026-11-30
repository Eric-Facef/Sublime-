import { useRef } from 'react';
import type { PointerEvent } from 'react';
import type { Projeto } from '@shared/types';
import { useProjeto } from '../store/ProjetoContext';
import { useUi } from '../store/UiContext';
import { clamp } from '../utils/helpers';
import { UniformeSVG } from './UniformeSVG';

interface Arrasto {
  id: string;
  inicioX: number;
  inicioY: number;
  x: number;
  y: number;
  antes: Projeto;
  moveu: boolean;
}

export function PreviaUniforme() {
  const { projeto, atualizarSemHistorico, empilharHistorico } = useProjeto();
  const { lado, setLado, logoSelecionado, setLogoSelecionado } = useUi();
  const svgRef = useRef<SVGSVGElement>(null);
  const arrasto = useRef<Arrasto | null>(null);

  const totalPecas = Object.values(projeto.pecas).filter(Boolean).length;

  function pontoLocal(e: PointerEvent<SVGSVGElement>) {
    const svg = svgRef.current;
    const matriz = svg?.getScreenCTM();
    if (!svg || !matriz) return null;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const local = pt.matrixTransform(matriz.inverse());
    return { x: local.x, y: local.y };
  }

  function aoPressionar(e: PointerEvent<SVGSVGElement>) {
    const alvo = (e.target as Element).closest('[data-logo-id]');
    if (!alvo) {
      setLogoSelecionado(null);
      return;
    }
    const id = alvo.getAttribute('data-logo-id');
    if (!id) return;
    setLogoSelecionado(id);

    const logo = projeto.logos.find((l) => l.id === id);
    const ponto = pontoLocal(e);
    if (!logo || !ponto) return;

    arrasto.current = { id, inicioX: ponto.x, inicioY: ponto.y, x: logo.x, y: logo.y, antes: projeto, moveu: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function aoMover(e: PointerEvent<SVGSVGElement>) {
    const a = arrasto.current;
    if (!a) return;
    const logo = projeto.logos.find((l) => l.id === a.id);
    // o escudo fica fixo na posição escolhida na etapa "Escudo"
    if (!logo || logo.tipo === 'escudo') return;
    const ponto = pontoLocal(e);
    if (!ponto) return;

    a.moveu = true;
    const x = clamp(a.x + ponto.x - a.inicioX, 90, 410);
    const y = clamp(a.y + ponto.y - a.inicioY, 75, 540);
    atualizarSemHistorico((p) => {
      const alvo = p.logos.find((l) => l.id === a.id);
      if (alvo) {
        alvo.x = x;
        alvo.y = y;
      }
    });
  }

  function aoSoltar() {
    const a = arrasto.current;
    arrasto.current = null;
    if (a?.moveu) empilharHistorico(a.antes);
  }

  return (
    <section className="preview-area" aria-label="Prévia do uniforme">
      <div className="preview-top">
        <div>
          <div className="eyebrow">PERSONALIZE DO SEU JEITO</div>
          <h1>Seu uniforme, suas regras.</h1>
          <p className="sub">Cada detalhe ganha vida em tempo real.</p>
        </div>
        <div className="view-switch">
          <button
            type="button"
            className={`view-btn ${lado === 'frente' ? 'active' : ''}`}
            onClick={() => setLado('frente')}
          >
            Frente
          </button>
          <button
            type="button"
            className={`view-btn ${lado === 'costas' ? 'active' : ''}`}
            onClick={() => setLado('costas')}
          >
            Costas
          </button>
        </div>
      </div>

      <div className="stage">
        <svg
          ref={svgRef}
          className="uniform-svg"
          viewBox="0 0 500 600"
          role="img"
          aria-label={`Uniforme visto de ${lado}`}
          onPointerDown={aoPressionar}
          onPointerMove={aoMover}
          onPointerUp={aoSoltar}
          onPointerCancel={aoSoltar}
        >
          <UniformeSVG projeto={projeto} lado={lado} logoSelecionado={logoSelecionado} />
        </svg>
        <div className="stage-hint">Selecione uma imagem para arrastar, girar ou redimensionar</div>
      </div>

      <div className="preview-foot">
        <span>
          <strong>● PRÉVIA AO VIVO</strong> &nbsp; As cores e os detalhes são ilustrativos.
        </span>
        <span>
          {totalPecas} {totalPecas === 1 ? 'peça selecionada' : 'peças selecionadas'}
        </span>
      </div>
    </section>
  );
}
