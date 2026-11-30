import { useId } from 'react';
import type { Estampa, Lado, Projeto } from '@shared/types';
import { xDoEscudo, Y_DO_ESCUDO } from '../data/catalogo';

interface Props {
  projeto: Projeto;
  lado: Lado;
  /** versão sem contornos de seleção (miniaturas e exportação) */
  mini?: boolean;
  logoSelecionado?: string | null;
}

interface PadraoProps {
  id: string;
  base: string;
  destaque: string;
  estilo: Estampa;
}

function Padrao({ id, base, destaque, estilo }: PadraoProps) {
  switch (estilo) {
    case 'lisa':
      return null;
    case 'listras':
      return (
        <pattern id={id} width="30" height="30" patternUnits="userSpaceOnUse">
          <rect width="30" height="30" fill={base} />
          <path d="M0 0h12v30H0z" fill={destaque} />
        </pattern>
      );
    case 'vertical':
      return (
        <pattern id={id} width="58" height="58" patternUnits="userSpaceOnUse">
          <rect width="58" height="58" fill={base} />
          <path d="M18 0h17v58H18z" fill={destaque} />
        </pattern>
      );
    case 'diagonal':
      return (
        <pattern id={id} width="72" height="72" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <rect width="72" height="72" fill={base} />
          <path d="M0 0h28v72H0z" fill={destaque} />
        </pattern>
      );
    case 'sublimacao':
      return (
        <pattern id={id} width="80" height="80" patternUnits="userSpaceOnUse">
          <rect width="80" height="80" fill={base} />
          <path
            d="M-10 75 Q30 -20 90 25 M-10 93 Q40 0 90 45"
            stroke={destaque}
            strokeWidth="20"
            opacity=".7"
            fill="none"
          />
        </pattern>
      );
    case 'degrade':
      return (
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor={base} />
          <stop offset="1" stopColor={destaque} />
        </linearGradient>
      );
  }
}

/** Conteúdo do SVG do uniforme (viewBox 0 0 500 600). Quem usa envolve em <svg>. */
export function UniformeSVG({ projeto: p, lado, mini = false, logoSelecionado = null }: Props) {
  const uid = useId().replace(/:/g, '');
  const idCamisa = `${uid}-camisa`;
  const idCalcao = `${uid}-calcao`;
  const idTecido = `${uid}-tecido`;

  const cCamisa = p.cores.camisa;
  const cCalcao = p.cores.calcao;
  const cMeiao = p.cores.meiao;
  const cGola = p.coresGola;

  const baseCamisa = p.goleiro ? p.corGoleiro : cCamisa[0];
  const destaqueCamisa = cCamisa[1] || cCamisa[0];
  const baseCalcao = cCalcao[0];
  const destaqueCalcao = cCalcao[1] || cCalcao[0];

  const estampaCamisa: Estampa = p.escopo !== 'calcao' ? p.estampa : 'lisa';
  const estampaCalcao: Estampa = p.escopo !== 'camisa' ? p.estampa : 'lisa';

  const regata = p.modeloCamisa === 'Regata';
  const caminhoCamisa = regata
    ? 'M177 82 L210 67 Q250 84 290 67 L323 82 L310 144 L291 135 L297 333 Q250 346 203 333 L209 135 L190 144 Z'
    : 'M176 82 L210 67 Q250 84 290 67 L324 82 L381 162 L347 190 L316 155 L299 331 Q250 346 201 331 L184 155 L153 190 L119 162 Z';
  const caminhoCalcao =
    p.modeloCalcao === 'Slim'
      ? 'M201 346 Q250 354 299 346 L310 460 L258 458 L250 400 L242 458 L190 460 Z'
      : 'M201 346 Q250 354 299 346 L319 468 L260 468 L250 406 L240 468 L181 468 Z';

  const mostrarTexto = p.ladoTexto === 'ambos' || p.ladoTexto === lado;
  const textoY = p.posicaoTexto === 'alto' ? 177 : p.posicaoTexto === 'centro' ? 215 : 260;
  const fonte = `${p.fonte}, sans-serif`;
  const corPunho = cGola[1] || cGola[0];

  const logosVisiveis = p.logos.filter((l) =>
    l.posicao === 'Costas' ? lado === 'costas' : lado === 'frente' || l.posicao === 'Calção',
  );

  return (
    <>
      <defs>
        <Padrao id={idCamisa} base={baseCamisa} destaque={destaqueCamisa} estilo={estampaCamisa} />
        <Padrao id={idCalcao} base={baseCalcao} destaque={destaqueCalcao} estilo={estampaCalcao} />
        <linearGradient id={idTecido} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#000" stopOpacity=".18" />
          <stop offset=".26" stopColor="#fff" stopOpacity=".08" />
          <stop offset=".7" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".22" />
        </linearGradient>
      </defs>

      <ellipse cx="250" cy="567" rx="127" ry="11" fill="#07100d" opacity=".28" />

      {p.pecas.camisa && (
        <g>
          <path
            d={caminhoCamisa}
            fill={estampaCamisa === 'lisa' ? baseCamisa : `url(#${idCamisa})`}
            stroke="#07130e"
            strokeOpacity=".65"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d={caminhoCamisa} fill={`url(#${idTecido})`} opacity=".8" pointerEvents="none" />
          <path
            d="M184 154 L153 190 L119 162 M316 155 L347 190 L381 162"
            fill="none"
            stroke={p.detalhes.manga ? destaqueCamisa : baseCamisa}
            strokeWidth="12"
            opacity={regata ? 0 : 1}
          />
          <path d="M203 327 Q250 340 297 327" fill="none" stroke={destaqueCamisa} opacity=".45" strokeWidth="4" />
          {p.detalhes.faixa && (
            <path d="M194 166 L210 322 M306 166 L290 322" stroke={destaqueCamisa} strokeWidth="7" opacity=".8" />
          )}
          {p.detalhes.punho && !regata && (
            <path d="M123 164 L157 185 M343 185 L377 164" stroke={corPunho} strokeWidth="8" />
          )}
          <path
            d={p.gola === 'V' ? 'M209 68 L250 111 L291 68' : 'M209 68 Q250 119 291 68'}
            fill="none"
            stroke={cGola[0]}
            strokeWidth="13"
            strokeLinejoin="round"
          />
          <path
            d={p.gola === 'V' ? 'M212 70 L250 105 L288 70' : 'M212 70 Q250 110 288 70'}
            fill="none"
            stroke={corPunho}
            strokeWidth="3"
          />
          {p.gola === 'Polo' && (
            <path d="M212 76 L233 105 L250 87 L267 105 L288 76" fill={cGola[0]} stroke={corPunho} strokeWidth="2" />
          )}
          {p.detalhes.fecho && <path d="M250 105v55" stroke="#ffffff" strokeWidth="3" strokeDasharray="5 4" />}
          {mostrarTexto && (
            <>
              <text
                x="250"
                y={textoY}
                fill={p.corTexto}
                fontFamily={fonte}
                textAnchor="middle"
                fontWeight="900"
                fontSize="16"
                letterSpacing="2"
              >
                {p.time.slice(0, 18)}
              </text>
              <text
                x="250"
                y={textoY + 73}
                fill={p.corTexto}
                fontFamily={fonte}
                textAnchor="middle"
                fontWeight="900"
                fontSize="78"
              >
                {p.numero.slice(0, 4)}
              </text>
            </>
          )}
        </g>
      )}

      {p.pecas.calcao && (
        <g>
          <path
            d={caminhoCalcao}
            fill={estampaCalcao === 'lisa' ? baseCalcao : `url(#${idCalcao})`}
            stroke="#07130e"
            strokeOpacity=".7"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d={caminhoCalcao} fill={`url(#${idTecido})`} opacity=".7" />
          <path d="M200 353 Q250 365 300 353" fill="none" stroke={destaqueCalcao} strokeWidth="6" />
          {(p.modeloCalcao === 'Com faixa' || p.detalhes.faixa) && (
            <path d="M199 366 L186 456 M301 366 L314 456" stroke={destaqueCalcao} strokeWidth="7" />
          )}
          {p.detalhes.bolso && (
            <path
              d="M207 382q15 18 25 5 M293 382q-15 18-25 5"
              fill="none"
              stroke="#ffffff"
              strokeOpacity=".45"
              strokeWidth="2"
            />
          )}
        </g>
      )}

      {p.pecas.meiao && (
        <g fill={cMeiao[0]}>
          <path d="M193 477 L237 477 L231 552 Q213 563 177 552 L178 539 L190 529 Z" stroke="#07130e" strokeWidth="3" />
          <path d="M263 477 L307 477 L310 529 L323 539 L323 552 Q287 563 269 552 Z" stroke="#07130e" strokeWidth="3" />
          <path d="M190 491h45 M265 491h44 M184 508h50 M267 508h49" stroke={cMeiao[1] || cMeiao[0]} strokeWidth="6" />
        </g>
      )}

      {logosVisiveis.map((l) => {
        const x = l.tipo === 'escudo' ? xDoEscudo(p.posicaoEscudo) : l.x;
        const y = l.tipo === 'escudo' ? Y_DO_ESCUDO : l.y;
        const selecionado = !mini && logoSelecionado === l.id;
        return (
          <g
            key={l.id}
            data-logo-id={l.id}
            style={{ cursor: 'grab' }}
            transform={`translate(${x} ${y}) rotate(${l.rotacao})`}
          >
            <image
              href={l.src}
              x={-l.tamanho / 2}
              y={-l.tamanho / 2}
              width={l.tamanho}
              height={l.tamanho}
              preserveAspectRatio="xMidYMid meet"
              pointerEvents="all"
            />
            {!mini && (
              <rect
                x={-l.tamanho / 2}
                y={-l.tamanho / 2}
                width={l.tamanho}
                height={l.tamanho}
                fill="transparent"
                stroke={selecionado ? '#ffffff' : 'none'}
                strokeWidth="2"
                strokeDasharray="5 4"
                pointerEvents="all"
              />
            )}
          </g>
        );
      })}
    </>
  );
}
