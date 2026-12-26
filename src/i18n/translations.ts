import { AppLang } from '../context/LanguageContext';
import { CategoryId } from '../game/categories';
import { RunnerStyle, TrackType } from '../game/raceData';

export const CATEGORY_TRANSLATIONS: Record<
  AppLang,
  Record<
    CategoryId,
    { label: string; description: string; items: Record<string, string> }
  >
> = {
  pt: {
    'Natureza e plantas': {
      label: 'Natureza e plantas',
      description: 'Observe elementos da natureza como flor, árvore e sementes.',
      items: {
        bean: 'Feijão',
        flower: 'Flor',
        tree: 'Árvore',
        plant: 'Planta',
        rose: 'Rosa',
        seeds: 'Sementes',
      },
    },
    'Partes do corpo': {
      label: 'Partes do corpo',
      description: 'Reconheça e associe partes do corpo humano.',
      items: {
        head: 'Cabeça',
        eye: 'Olho',
        ear: 'Orelha',
        nose: 'Nariz',
        hand: 'Mão',
        foot: 'Pé',
      },
    },
    Numerais: {
      label: 'Numerais',
      description: 'Pratique o reconhecimento dos números de 1 a 6.',
      items: {
        '1': 'Um',
        '2': 'Dois',
        '3': 'Três',
        '4': 'Quatro',
        '5': 'Cinco',
        '6': 'Seis',
      },
    },
    'Letras do ABC': {
      label: 'Letras do ABC',
      description: 'Associe as primeiras letras do alfabeto: A até F.',
      items: {
        A: 'Letra A',
        B: 'Letra B',
        C: 'Letra C',
        D: 'Letra D',
        E: 'Letra E',
        F: 'Letra F',
      },
    },
    'Símbolos da escrita moderna': {
      label: 'Símbolos da escrita moderna',
      description: 'Identifique sinais de pontuação e símbolos matemáticos.',
      items: {
        '?': 'Interrogação',
        '!': 'Exclamação',
        '+': 'Mais',
        '−': 'Menos',
        '=': 'Igual',
        '@': 'Arroba',
      },
    },
  },
  en: {
    'Natureza e plantas': {
      label: 'Nature & Plants',
      description: 'Spot nature elements like flower, tree, and seeds.',
      items: {
        bean: 'Bean',
        flower: 'Flower',
        tree: 'Tree',
        plant: 'Plant',
        rose: 'Rose',
        seeds: 'Seeds',
      },
    },
    'Partes do corpo': {
      label: 'Body Parts',
      description: 'Recognize and match parts of the human body.',
      items: {
        head: 'Head',
        eye: 'Eye',
        ear: 'Ear',
        nose: 'Nose',
        hand: 'Hand',
        foot: 'Foot',
      },
    },
    Numerais: {
      label: 'Numbers',
      description: 'Practice recognizing numbers from 1 to 6.',
      items: {
        '1': 'One',
        '2': 'Two',
        '3': 'Three',
        '4': 'Four',
        '5': 'Five',
        '6': 'Six',
      },
    },
    'Letras do ABC': {
      label: 'ABC Letters',
      description: 'Match the first letters of the alphabet: A through F.',
      items: {
        A: 'Letter A',
        B: 'Letter B',
        C: 'Letter C',
        D: 'Letter D',
        E: 'Letter E',
        F: 'Letter F',
      },
    },
    'Símbolos da escrita moderna': {
      label: 'Writing Symbols',
      description: 'Identify punctuation marks and math symbols.',
      items: {
        '?': 'Question Mark',
        '!': 'Exclamation',
        '+': 'Plus',
        '−': 'Minus',
        '=': 'Equals',
        '@': 'At Sign',
      },
    },
  },
};

export const RUNNER_STYLE_TRANSLATIONS: Record<
  AppLang,
  Record<RunnerStyle, { label: string; description: string }>
> = {
  pt: {
    Veloz: { label: 'Veloz', description: 'Arranque rápido' },
    Resistente: { label: 'Resistente', description: 'Ritmo constante' },
    Explosivo: { label: 'Explosivo', description: 'Sprint no final' },
    Equilibrado: { label: 'Equilibrado', description: 'Ritmo equilibrado' },
  },
  en: {
    Veloz: { label: 'Fast', description: 'Quick start' },
    Resistente: { label: 'Endurance', description: 'Steady pace' },
    Explosivo: { label: 'Explosive', description: 'Strong finish' },
    Equilibrado: { label: 'Balanced', description: 'Even pace' },
  },
};

export const TRACK_TRANSLATIONS: Record<
  AppLang,
  Record<TrackType, { label: string; surfaceNote: string }>
> = {
  pt: {
    stadium: { label: 'Estádio', surfaceNote: 'Piso sintético equilibrado' },
    dirt: { label: 'Barro', surfaceNote: 'Mais resistência na passada' },
    pro: { label: 'Profissional', surfaceNote: 'Piso rápido de competição' },
  },
  en: {
    stadium: { label: 'Stadium', surfaceNote: 'Balanced synthetic track' },
    dirt: { label: 'Dirt', surfaceNote: 'More stride resistance' },
    pro: { label: 'Pro', surfaceNote: 'Fast competition surface' },
  },
};

export const ACCESSORY_TRANSLATIONS: Record<AppLang, Record<number, string>> = {
  pt: {
    0: 'Faixa esportiva',
    1: 'Óculos de corrida',
    2: 'Tênis especial',
    3: 'Boné esportivo',
    4: 'Pulseira de energia',
    5: 'Medalha dourada',
    6: 'Munhequeira',
    7: 'Mochila esportiva',
    8: 'Coroa de campeão',
    9: 'Óculos brilhantes',
  },
  en: {
    0: 'Sports Headband',
    1: 'Running Goggles',
    2: 'Speed Sneakers',
    3: 'Sports Cap',
    4: 'Energy Band',
    5: 'Gold Medal',
    6: 'Wristband',
    7: 'Sports Backpack',
    8: 'Champion Crown',
    9: 'Shining Glasses',
  },
};

export function formatDecimal(
  value: number,
  decimals: number,
  lang: AppLang
): string {
  const fixed = value.toFixed(decimals);
  return lang === 'pt' ? fixed.replace('.', ',') : fixed;
}

export function formatOrdinal(place: number, lang: AppLang): string {
  if (lang === 'pt') return `${place}º`;
  if (place === 1) return '1st';
  if (place === 2) return '2nd';
  if (place === 3) return '3rd';
  return `${place}th`;
}
