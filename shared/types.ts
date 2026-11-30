// Tipos compartilhados entre o client (React) e o server (Node).

export type Peca = 'camisa' | 'calcao' | 'meiao';
export type Lado = 'frente' | 'costas';
export type Escopo = 'ambos' | 'camisa' | 'calcao';
export type Estampa = 'lisa' | 'listras' | 'vertical' | 'degrade' | 'diagonal' | 'sublimacao';
export type ModeloCamisa = 'Clássica' | 'Polo' | 'Regata' | 'Performance';
export type ModeloCalcao = 'Tradicional' | 'Slim' | 'Com faixa';
export type TipoGola = 'Careca' | 'V' | 'Polo' | 'Redonda alta';
export type DetalheChave = 'fecho' | 'bolso' | 'faixa' | 'manga' | 'punho';
export type PosicaoEscudo = 'esquerdo' | 'direito' | 'centro';
export type LadoTexto = 'frente' | 'costas' | 'ambos';
export type PosicaoTexto = 'alto' | 'centro' | 'baixo';
export type FonteTexto = 'Inter' | 'Arial' | 'Georgia' | 'Impact';
export type PosicaoLogo = 'Peito' | 'Barriga' | 'Manga' | 'Costas' | 'Calção';
export type TipoLogo = 'escudo' | 'patrocinio' | 'imagem';
export type Tamanho = 'PP' | 'P' | 'M' | 'G' | 'GG' | 'XGG';
export type TipoPeca = 'Kit completo' | 'Camisa' | 'Calção' | 'Meião';

export interface Logo {
  id: string;
  tipo: TipoLogo;
  nome: string;
  /** data URL da imagem enviada pelo usuário */
  src: string;
  posicao: PosicaoLogo;
  x: number;
  y: number;
  tamanho: number;
  rotacao: number;
}

export interface Jogador {
  nome: string;
  numero: string;
  tamanho: Tamanho;
  peca: TipoPeca;
  quantidade: number;
}

export interface Contato {
  nome: string;
  telefone: string;
  cidade: string;
  observacoes: string;
}

export interface Projeto {
  pecas: Record<Peca, boolean>;
  modeloCamisa: ModeloCamisa;
  modeloCalcao: ModeloCalcao;
  estampa: Estampa;
  escopo: Escopo;
  cores: Record<Peca, string[]>;
  gola: TipoGola;
  coresGola: string[];
  detalhes: Record<DetalheChave, boolean>;
  posicaoEscudo: PosicaoEscudo;
  time: string;
  numero: string;
  ladoTexto: LadoTexto;
  posicaoTexto: PosicaoTexto;
  fonte: FonteTexto;
  corTexto: string;
  logos: Logo[];
  goleiro: boolean;
  corGoleiro: string;
  jogadores: Jogador[];
  nomeSimulacao: string;
  contato: Contato;
}
