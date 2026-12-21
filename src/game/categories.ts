export type CategoryId =
  | 'Partes do corpo'
  | 'Numerais'
  | 'Símbolos da escrita moderna'
  | 'Letras do ABC'
  | 'Natureza e plantas';

export interface MemoryItem {
  label: string;
  type: string;
}

export interface CategoryMeta {
  id: CategoryId;
  shortLabel: string;
  description: string;
  items: MemoryItem[];
  tileBg: string;
  glyphColor: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'Natureza e plantas',
    shortLabel: 'Natureza e plantas',
    description: 'Observe elementos da natureza como flor, árvore e sementes.',
    tileBg: '#edf6ee',
    glyphColor: '#256b43',
    items: [
      { label: 'Feijão', type: 'bean' },
      { label: 'Flor', type: 'flower' },
      { label: 'Árvore', type: 'tree' },
      { label: 'Planta', type: 'plant' },
      { label: 'Rosa', type: 'rose' },
      { label: 'Sementes', type: 'seeds' },
    ],
  },
  {
    id: 'Partes do corpo',
    shortLabel: 'Partes do corpo',
    description: 'Reconheça e associe partes do corpo humano.',
    tileBg: '#fdf2eb',
    glyphColor: '#8d5336',
    items: [
      { label: 'Cabeça', type: 'head' },
      { label: 'Olho', type: 'eye' },
      { label: 'Orelha', type: 'ear' },
      { label: 'Nariz', type: 'nose' },
      { label: 'Mão', type: 'hand' },
      { label: 'Pé', type: 'foot' },
    ],
  },
  {
    id: 'Numerais',
    shortLabel: 'Numerais',
    description: 'Pratique o reconhecimento dos números de 1 a 6.',
    tileBg: '#eef4fc',
    glyphColor: '#27598a',
    items: [
      { label: 'Um', type: '1' },
      { label: 'Dois', type: '2' },
      { label: 'Três', type: '3' },
      { label: 'Quatro', type: '4' },
      { label: 'Cinco', type: '5' },
      { label: 'Seis', type: '6' },
    ],
  },
  {
    id: 'Letras do ABC',
    shortLabel: 'Letras do ABC',
    description: 'Associe as primeiras letras do alfabeto: A até F.',
    tileBg: '#fbf5e4',
    glyphColor: '#8f6415',
    items: [
      { label: 'Letra A', type: 'A' },
      { label: 'Letra B', type: 'B' },
      { label: 'Letra C', type: 'C' },
      { label: 'Letra D', type: 'D' },
      { label: 'Letra E', type: 'E' },
      { label: 'Letra F', type: 'F' },
    ],
  },
  {
    id: 'Símbolos da escrita moderna',
    shortLabel: 'Símbolos da escrita moderna',
    description: 'Identifique sinais de pontuação e símbolos matemáticos.',
    tileBg: '#f6eff6',
    glyphColor: '#6f3e78',
    items: [
      { label: 'Interrogação', type: '?' },
      { label: 'Exclamação', type: '!' },
      { label: 'Mais', type: '+' },
      { label: 'Menos', type: '−' },
      { label: 'Igual', type: '=' },
      { label: 'Arroba', type: '@' },
    ],
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CategoryId, CategoryMeta>
);
