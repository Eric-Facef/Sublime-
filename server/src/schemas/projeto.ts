import { z } from 'zod';
import type {
  DetalheChave,
  Escopo,
  Estampa,
  FonteTexto,
  LadoTexto,
  ModeloCalcao,
  ModeloCamisa,
  Peca,
  PosicaoEscudo,
  PosicaoLogo,
  PosicaoTexto,
  Tamanho,
  TipoGola,
  TipoLogo,
  TipoPeca,
} from '../../../shared/types';

// As listas abaixo precisam bater com os tipos de shared/types.ts
// (`satisfies` avisa no typecheck se algum valor não existir no tipo).
const PECAS = ['camisa', 'calcao', 'meiao'] as const satisfies readonly Peca[];
const ESTAMPAS = [
  'lisa',
  'listras',
  'vertical',
  'degrade',
  'diagonal',
  'sublimacao',
] as const satisfies readonly Estampa[];
const ESCOPOS = ['ambos', 'camisa', 'calcao'] as const satisfies readonly Escopo[];
const MODELOS_CAMISA = [
  'Clássica',
  'Polo',
  'Regata',
  'Performance',
] as const satisfies readonly ModeloCamisa[];
const MODELOS_CALCAO = ['Tradicional', 'Slim', 'Com faixa'] as const satisfies readonly ModeloCalcao[];
const GOLAS = ['Careca', 'V', 'Polo', 'Redonda alta'] as const satisfies readonly TipoGola[];
const DETALHES = ['fecho', 'bolso', 'faixa', 'manga', 'punho'] as const satisfies readonly DetalheChave[];
const POSICOES_ESCUDO = ['esquerdo', 'direito', 'centro'] as const satisfies readonly PosicaoEscudo[];
const LADOS_TEXTO = ['frente', 'costas', 'ambos'] as const satisfies readonly LadoTexto[];
const POSICOES_TEXTO = ['alto', 'centro', 'baixo'] as const satisfies readonly PosicaoTexto[];
const FONTES = ['Inter', 'Arial', 'Georgia', 'Impact'] as const satisfies readonly FonteTexto[];
const POSICOES_LOGO = [
  'Peito',
  'Barriga',
  'Manga',
  'Costas',
  'Calção',
] as const satisfies readonly PosicaoLogo[];
const TIPOS_LOGO = ['escudo', 'patrocinio', 'imagem'] as const satisfies readonly TipoLogo[];
const TAMANHOS = ['PP', 'P', 'M', 'G', 'GG', 'XGG'] as const satisfies readonly Tamanho[];
const TIPOS_PECA = ['Kit completo', 'Camisa', 'Calção', 'Meião'] as const satisfies readonly TipoPeca[];

/** Limites do pedido (protegem o servidor e o banco). */
export const LIMITES = {
  maxLogos: 8,
  maxJogadores: 500,
  maxBytesImagem: 3 * 1024 * 1024,
} as const;

const texto = (max: number) => z.string().trim().max(max);
const numero = z.number().finite();
const cor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Cor inválida.');
const listaCores = z.array(cor).min(1).max(6);

/** Mapeia as chaves de um enum para booleanos: { camisa: boolean, ... }. */
const booleanosPor = <T extends readonly [string, ...string[]]>(chaves: T) =>
  z.object(Object.fromEntries(chaves.map((c) => [c, z.boolean()])) as Record<T[number], z.ZodBoolean>);

export const orcamentoEntradaSchema = z.object({
  pecas: booleanosPor(PECAS),
  quantidadeLogos: z.number().int().min(0).max(1000),
  temNomeNumero: z.boolean(),
  quantidade: z.number().int().min(0).max(100000),
});

const logoSchema = z.object({
  id: texto(80),
  tipo: z.enum(TIPOS_LOGO),
  nome: texto(200),
  /** data URL (data:image/...;base64,...) enviada pelo simulador */
  src: z
    .string()
    .max(Math.ceil((LIMITES.maxBytesImagem * 4) / 3) + 200, 'Imagem muito grande (limite: 3 MB).')
    .startsWith('data:image/', 'Formato de imagem inválido.'),
  posicao: z.enum(POSICOES_LOGO),
  x: numero,
  y: numero,
  tamanho: numero,
  rotacao: numero,
});

const jogadorSchema = z.object({
  nome: texto(60),
  numero: texto(4),
  tamanho: z.enum(TAMANHOS),
  peca: z.enum(TIPOS_PECA),
  quantidade: z.number().int().min(1).max(1000),
});

const contatoSchema = z.object({
  nome: texto(100).min(2, 'Informe seu nome.'),
  telefone: z
    .string()
    .transform((v) => v.replace(/\D/g, ''))
    .refine((v) => v.length >= 10 && v.length <= 13, 'Telefone inválido (use DDD + número).'),
  cidade: texto(100).default(''),
  observacoes: texto(1000).default(''),
});

export const projetoSchema = z.object({
  pecas: booleanosPor(PECAS),
  modeloCamisa: z.enum(MODELOS_CAMISA),
  modeloCalcao: z.enum(MODELOS_CALCAO),
  estampa: z.enum(ESTAMPAS),
  escopo: z.enum(ESCOPOS),
  cores: z.object({ camisa: listaCores, calcao: listaCores, meiao: listaCores }),
  gola: z.enum(GOLAS),
  coresGola: listaCores,
  detalhes: booleanosPor(DETALHES),
  posicaoEscudo: z.enum(POSICOES_ESCUDO),
  time: texto(60),
  numero: texto(4),
  ladoTexto: z.enum(LADOS_TEXTO),
  posicaoTexto: z.enum(POSICOES_TEXTO),
  fonte: z.enum(FONTES),
  corTexto: cor,
  logos: z.array(logoSchema).max(LIMITES.maxLogos, `Máximo de ${LIMITES.maxLogos} imagens por pedido.`),
  goleiro: z.boolean(),
  corGoleiro: cor,
  jogadores: z.array(jogadorSchema).min(1, 'Adicione ao menos um jogador.').max(LIMITES.maxJogadores),
  nomeSimulacao: texto(100).default(''),
  contato: contatoSchema,
});

export type ProjetoValidado = z.infer<typeof projetoSchema>;
