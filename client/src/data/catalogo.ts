import type {
  DetalheChave,
  Estampa,
  FonteTexto,
  ModeloCalcao,
  ModeloCamisa,
  Peca,
  PosicaoEscudo,
  PosicaoLogo,
  Tamanho,
  TipoGola,
  TipoPeca,
} from '@shared/types';

export const ETAPAS = [
  'Peças',
  'Modelo',
  'Estampa',
  'Cores',
  'Gola',
  'Detalhes',
  'Escudo',
  'Nome e número',
  'Selo e patrocínio',
  'Upload de imagens',
  'Goleiro',
  'Jogadores',
] as const;

export const PALETA = [
  '#57a8ff', '#132b30', '#f6f7ef', '#ef5b57', '#3984ed',
  '#f7b846', '#a668dc', '#111827', '#14b8a6', '#f472b6',
];

export const ESTAMPAS: { id: Estampa; nome: string; simbolo: string }[] = [
  { id: 'lisa', nome: 'Lisa', simbolo: '▰' },
  { id: 'listras', nome: 'Listras', simbolo: '▥' },
  { id: 'vertical', nome: 'Faixas verticais', simbolo: '▤' },
  { id: 'degrade', nome: 'Degradê', simbolo: '◩' },
  { id: 'diagonal', nome: 'Diagonal', simbolo: '◪' },
  { id: 'sublimacao', nome: 'Sublimação', simbolo: '✦' },
];

export const MODELOS_CAMISA: { nome: ModeloCamisa; simbolo: string }[] = [
  { nome: 'Clássica', simbolo: '◈' },
  { nome: 'Polo', simbolo: '♢' },
  { nome: 'Regata', simbolo: '◇' },
  { nome: 'Performance', simbolo: '✦' },
];

export const MODELOS_CALCAO: ModeloCalcao[] = ['Tradicional', 'Slim', 'Com faixa'];
export const GOLAS: TipoGola[] = ['Careca', 'V', 'Polo', 'Redonda alta'];
export const FONTES: FonteTexto[] = ['Inter', 'Arial', 'Georgia', 'Impact'];
export const TAMANHOS: Tamanho[] = ['PP', 'P', 'M', 'G', 'GG', 'XGG'];
export const TIPOS_PECA: TipoPeca[] = ['Kit completo', 'Camisa', 'Calção', 'Meião'];
export const POSICOES_LOGO: PosicaoLogo[] = ['Peito', 'Barriga', 'Manga', 'Costas', 'Calção'];

export const ITENS_PECAS: { chave: Peca; nome: string; descricao: string }[] = [
  { chave: 'camisa', nome: 'Camisa', descricao: 'Parte superior' },
  { chave: 'calcao', nome: 'Calção', descricao: 'Parte inferior' },
  { chave: 'meiao', nome: 'Meião', descricao: 'Completa o visual' },
];

export const NOMES_PECAS: Record<Peca, string> = {
  camisa: 'Camisa',
  calcao: 'Calção',
  meiao: 'Meião',
};

export const ITENS_DETALHES: { chave: DetalheChave; nome: string }[] = [
  { chave: 'fecho', nome: 'Fecho frontal' },
  { chave: 'bolso', nome: 'Bolso no calção' },
  { chave: 'faixa', nome: 'Faixa lateral' },
  { chave: 'manga', nome: 'Manga contrastante' },
  { chave: 'punho', nome: 'Punho contrastante' },
];

export const POSICOES_ESCUDO: { id: PosicaoEscudo; nome: string }[] = [
  { id: 'esquerdo', nome: 'Peito esquerdo' },
  { id: 'direito', nome: 'Peito direito' },
  { id: 'centro', nome: 'Centro' },
];

/** Coordenadas (no SVG 500x600) de cada posição de aplicação. */
export function posicaoPadraoLogo(posicao: PosicaoLogo): { x: number; y: number } {
  const mapa: Record<PosicaoLogo, { x: number; y: number }> = {
    Peito: { x: 206, y: 139 },
    Barriga: { x: 250, y: 222 },
    Manga: { x: 130, y: 155 },
    Costas: { x: 250, y: 185 },
    Calção: { x: 212, y: 398 },
  };
  return mapa[posicao];
}

export function xDoEscudo(posicao: PosicaoEscudo): number {
  return posicao === 'direito' ? 291 : posicao === 'centro' ? 250 : 209;
}
export const Y_DO_ESCUDO = 143;
