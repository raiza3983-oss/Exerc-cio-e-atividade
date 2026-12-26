export type CompetitionGender = 'girls' | 'boys';
export type TrackType = 'stadium' | 'dirt' | 'pro';
export type RunnerStyle = 'Veloz' | 'Resistente' | 'Explosivo' | 'Equilibrado';
export type HairType =
  | 'long'
  | 'straight'
  | 'curly'
  | 'coily'
  | 'short'
  | 'fade'
  | 'spiky'
  | 'short_curly';

export interface Competitor {
  name: string;
  skin: string;
  hair: string;
  style: RunnerStyle;
  hairType: HairType;
  gender?: CompetitionGender;
  shirtColor?: string;
  pantsColor?: string;
  shoeColor?: string;
  eyeColor?: string;
  fullPants?: boolean;
  lushCurls?: boolean;
  hideBib?: boolean;
}

export interface StyleConfig {
  base: number;
  accel: number;
  description: string;
}

export interface TrackConfig {
  id: TrackType;
  label: string;
  badge: string;
  multiplier: number;
  surfaceNote: string;
}

export interface AccessoryItem {
  id: number;
  name: string;
  price: number;
  kind:
    | 'headband'
    | 'goggles'
    | 'shoes'
    | 'cap'
    | 'wristband_energy'
    | 'medal'
    | 'wristband'
    | 'backpack'
    | 'crown'
    | 'glasses_shine';
}

export interface RaceSave {
  points: number;
  owned: number[];
  equipped: number[];
  racesCompleted: number;
}

export const COMPETITORS: Record<CompetitionGender, Competitor[]> = {
  girls: [
    {
      name: 'RA',
      skin: '#f6d2b3',
      hair: '#f2c144',
      style: 'Veloz',
      hairType: 'curly',
      shirtColor: '#f7f7f2',
      pantsColor: '#167038',
      shoeColor: '#1c2329',
      eyeColor: '#694026',
      fullPants: true,
      lushCurls: true,
      hideBib: true,
    },
    { name: 'Isabela', skin: '#e8b98e', hair: '#5a3426', style: 'Resistente', hairType: 'straight' },
    { name: 'Manuela', skin: '#75452f', hair: '#17151a', style: 'Explosivo', hairType: 'curly' },
    { name: 'Júlia', skin: '#d79a70', hair: '#38251f', style: 'Equilibrado', hairType: 'coily' },
  ],
  boys: [
    { name: 'Miguel', skin: '#a96743', hair: '#231c21', style: 'Veloz', hairType: 'spiky', gender: 'boys' },
    { name: 'Davi', skin: '#e8b98e', hair: '#4a2b1f', style: 'Resistente', hairType: 'short', gender: 'boys' },
    { name: 'Arthur', skin: '#75452f', hair: '#17151a', style: 'Explosivo', hairType: 'fade', gender: 'boys' },
    { name: 'Gabriel', skin: '#d79a70', hair: '#30201a', style: 'Equilibrado', hairType: 'short_curly', gender: 'boys' },
  ],
};

export const RUNNER_STYLES: Record<RunnerStyle, StyleConfig> = {
  Veloz: { base: 1.02, accel: 1.28, description: 'Arranque rápido' },
  Resistente: { base: 1.08, accel: 1.02, description: 'Ritmo constante' },
  Explosivo: { base: 0.94, accel: 1.13, description: 'Sprint no final' },
  Equilibrado: { base: 1.02, accel: 1.12, description: 'Ritmo equilibrado' },
};

export const TRACKS: TrackConfig[] = [
  {
    id: 'stadium',
    label: 'Estádio',
    badge: 'ESTÁDIO',
    multiplier: 1,
    surfaceNote: 'Piso sintético equilibrado',
  },
  {
    id: 'dirt',
    label: 'Barro',
    badge: 'PISTA DE BARRO',
    multiplier: 0.93,
    surfaceNote: 'Mais resistência na passada',
  },
  {
    id: 'pro',
    label: 'Profissional',
    badge: 'PISTA PROFISSIONAL',
    multiplier: 1.04,
    surfaceNote: 'Piso rápido de competição',
  },
];

export const TRACK_MAP: Record<TrackType, TrackConfig> = {
  stadium: TRACKS[0],
  dirt: TRACKS[1],
  pro: TRACKS[2],
};

export const ACCESSORIES: AccessoryItem[] = [
  { id: 0, name: 'Faixa esportiva', price: 5, kind: 'headband' },
  { id: 1, name: 'Óculos de corrida', price: 8, kind: 'goggles' },
  { id: 2, name: 'Tênis especial', price: 10, kind: 'shoes' },
  { id: 3, name: 'Boné esportivo', price: 6, kind: 'cap' },
  { id: 4, name: 'Pulseira de energia', price: 7, kind: 'wristband_energy' },
  { id: 5, name: 'Medalha dourada', price: 10, kind: 'medal' },
  { id: 6, name: 'Munhequeira', price: 4, kind: 'wristband' },
  { id: 7, name: 'Mochila esportiva', price: 9, kind: 'backpack' },
  { id: 8, name: 'Coroa de campeão', price: 10, kind: 'crown' },
  { id: 9, name: 'Óculos brilhantes', price: 8, kind: 'glasses_shine' },
];

export const RACE_DISTANCE_METERS = 20;
export const PLACE_POINTS = [10, 5, 2, 0] as const;

const SAVE_KEY = 'exercicioCorridaSave';

export function loadRaceSave(): RaceSave {
  if (typeof window === 'undefined') {
    return { points: 0, owned: [], equipped: [], racesCompleted: 0 };
  }
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return { points: 0, owned: [], equipped: [], racesCompleted: 0 };
    const parsed = JSON.parse(raw) as Partial<RaceSave>;
    return {
      points: Number(parsed.points) || 0,
      owned: Array.isArray(parsed.owned) ? parsed.owned.filter((n) => typeof n === 'number') : [],
      equipped: Array.isArray(parsed.equipped)
        ? parsed.equipped.filter((n) => typeof n === 'number')
        : [],
      racesCompleted: Number(parsed.racesCompleted) || 0,
    };
  } catch {
    return { points: 0, owned: [], equipped: [], racesCompleted: 0 };
  }
}

export function saveRaceData(data: RaceSave) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors.
  }
}
