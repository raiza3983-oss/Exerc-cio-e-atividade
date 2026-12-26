import { useId } from 'react';
import { Competitor } from './raceData';

interface RunnerSvgProps {
  person: Competitor;
  laneIndex: number;
  running: boolean;
  equippedIds?: number[];
  variant?: 'track' | 'card';
  className?: string;
}

const JERSEY_PALETTES = [
  { main: '#1e8a55', dark: '#115836', light: '#4ec483', trim: '#f2c965', shorts: '#18242e' },
  { main: '#2a7da8', dark: '#164d6b', light: '#5bb4e0', trim: '#f5f8fc', shorts: '#1b2633' },
  { main: '#c84f43', dark: '#882b23', light: '#e87e72', trim: '#fce4b0', shorts: '#21222c' },
  { main: '#c9881d', dark: '#8a5809', light: '#f2b850', trim: '#ffffff', shorts: '#1d242e' },
];

function darkenHex(hex: string, amount = 0.22): string {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const r = Math.max(0, Math.round(((num >> 16) & 255) * (1 - amount)));
  const g = Math.max(0, Math.round(((num >> 8) & 255) * (1 - amount)));
  const b = Math.max(0, Math.round((num & 255) * (1 - amount)));
  return `rgb(${r}, ${g}, ${b})`;
}

function lightenHex(hex: string, amount = 0.2): string {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const r = Math.min(255, Math.round(((num >> 16) & 255) + (255 - ((num >> 16) & 255)) * amount));
  const g = Math.min(255, Math.round(((num >> 8) & 255) + (255 - ((num >> 8) & 255)) * amount));
  const b = Math.min(255, Math.round((num & 255) + (255 - (num & 255)) * amount));
  return `rgb(${r}, ${g}, ${b})`;
}

export function RunnerSvg({
  person,
  laneIndex,
  running,
  equippedIds = [],
  variant = 'track',
  className,
}: RunnerSvgProps) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const {
    skin,
    hair,
    hairType,
    shirtColor,
    pantsColor,
    shoeColor,
    eyeColor,
    fullPants,
    lushCurls,
    hideBib,
    gender,
  } = person;
  const isBoy = gender === 'boys';
  const basePalette = JERSEY_PALETTES[laneIndex % JERSEY_PALETTES.length];
  const palette = {
    main: shirtColor ?? basePalette.main,
    dark: shirtColor ? darkenHex(shirtColor, 0.14) : basePalette.dark,
    light: shirtColor ? '#ffffff' : basePalette.light,
    trim: shirtColor ? '#1f7a4c' : basePalette.trim,
    shorts: pantsColor ?? basePalette.shorts,
  };
  const bibNumber = `0${laneIndex + 1}`;

  const skinDark = darkenHex(skin, 0.22);
  const skinLight = lightenHex(skin, 0.16);
  const hairHighlight = lightenHex(hair, lushCurls ? 0.36 : 0.24);
  const hairDark = darkenHex(hair, lushCurls ? 0.22 : 0.28);

  const hasHeadband = equippedIds.includes(0);
  const hasGoggles = equippedIds.includes(1);
  const hasSpecialShoes = equippedIds.includes(2);
  const hasCap = equippedIds.includes(3);
  const hasEnergyBand = equippedIds.includes(4);
  const hasMedal = equippedIds.includes(5);
  const hasWristband = equippedIds.includes(6);
  const hasBackpack = equippedIds.includes(7);
  const hasCrown = equippedIds.includes(8);
  const hasShinyGlasses = equippedIds.includes(9);

  const shoeMain = hasSpecialShoes ? '#d9a126' : (shoeColor ?? '#1f2b36');
  const shoeAccent = hasSpecialShoes ? '#fff1b5' : (shoeColor ? '#4ea3d1' : palette.light);
  const shoeSole = hasSpecialShoes ? '#2b2415' : '#f4f7f8';
  const pantsDark = darkenHex(palette.shorts, 0.22);
  const pantsLight = lightenHex(palette.shorts, 0.18);

  const renderHairBack = () => {
    if (lushCurls) {
      return (
        <g fill={`url(#${uid}-hair)`} stroke={hairDark} strokeWidth="0.7">
          <circle cx="49" cy="21" r="7.5" />
          <circle cx="46" cy="28" r="6.8" />
          <circle cx="48" cy="35" r="6.2" />
          <circle cx="53" cy="36" r="5.6" />
          <circle cx="51" cy="14" r="6.5" />
          <circle cx="71" cy="29" r="4.8" />
        </g>
      );
    }
    if (hairType === 'long') {
      return (
        <path
          d="M52 24 C45 26 42 38 40 50 C44 54 50 55 54 51 C56 44 55 34 59 27 Z"
          fill={`url(#${uid}-hair)`}
          stroke={hairDark}
          strokeWidth="0.9"
        />
      );
    }
    return null;
  };

  const renderHairTop = () => {
    if (hairType === 'spiky') {
      return (
        <g>
          {/* Full solid hair base covering back, crown, and temples */}
          <path
            d="M52 24.5 C51.2 15.5 57.5 10.5 66.5 10.8 C73.2 11 76.8 14.5 76.4 19.2 C72.5 16.8 65.5 16.2 59.2 18.2 C57.2 18.8 56.8 21.8 56.6 25.5 L53.5 25.8 Z"
            fill={`url(#${uid}-hair)`}
            stroke={hairDark}
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
          {/* Bold athletic spikes rising above the crown */}
          <path
            d="M53.5 15 L54.8 9.2 L59.4 12.2 L62.5 6.8 L66.5 11.4 L70.2 7.2 L72.8 12.4 L76.8 10.2 L75.6 16.4 L53.8 16.5 Z"
            fill={`url(#${uid}-hair)`}
            stroke={hairDark}
            strokeWidth="0.75"
            strokeLinejoin="round"
          />
          {/* Hair shine streaks */}
          <path
            d="M58.5 13.5 L62 10.2 M66.5 13 L69.8 9.8 M56 17.5 C61 14.8 68 14.2 73.5 16.2"
            fill="none"
            stroke={hairHighlight}
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.55"
          />
        </g>
      );
    }
    if (hairType === 'fade') {
      return (
        <g>
          {/* Tapered fade side shadow */}
          <path
            d="M52.8 23.5 C52.2 19.5 54 16 58 15 L58 22.5 Z"
            fill={hair}
            opacity="0.32"
          />
          {/* Crisp flat-top athletic fade */}
          <path
            d="M53.2 18.5 C53 12.5 58 10 66 10.5 C72.2 11 75.2 13.8 75 17.5 C71 16 64 15.8 58 17.2 L55.5 21.5 L53.5 21 Z"
            fill={`url(#${uid}-hair)`}
            stroke={hairDark}
            strokeWidth="0.8"
          />
          <path
            d="M58 12.5 C63 11.8 68 12.2 72.5 13.8"
            fill="none"
            stroke={hairHighlight}
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.38"
          />
        </g>
      );
    }
    if (hairType === 'short') {
      return (
        <g>
          <path
            d="M52.2 22.8 C51.5 13.5 59.5 10.2 68 11.5 C73.5 12.4 76.2 15.5 75.8 19 C71.8 16.4 64.5 15.8 58.2 18.4 L55.2 23.5 L52.5 23.5 Z"
            fill={`url(#${uid}-hair)`}
            stroke={hairDark}
            strokeWidth="0.8"
          />
          <path
            d="M57 13.5 C62 12 68 12.5 73 15"
            fill="none"
            stroke={hairHighlight}
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.45"
          />
          {/* Sideburn */}
          <path d="M55.2 21.5 L57.5 21.5 L57 26 L55.4 25.5 Z" fill={hair} opacity="0.85" />
        </g>
      );
    }
    if (hairType === 'short_curly') {
      return (
        <g fill={`url(#${uid}-hair)`} stroke={hairDark} strokeWidth="0.65">
          {/* Tapered sides */}
          <path d="M52.8 23 C52.5 19.5 54 17 57 16.5 L57.5 23 Z" fill={hair} opacity="0.45" stroke="none" />
          {/* Short cropped curls only on top */}
          <circle cx="56.5" cy="15.2" r="3.6" />
          <circle cx="61.2" cy="12.6" r="4" />
          <circle cx="66.5" cy="12.5" r="3.8" />
          <circle cx="71.2" cy="14.2" r="3.4" />
          <circle cx="74" cy="17" r="2.6" />
          <circle cx="63.8" cy="15" r="3.2" />
          <path
            d="M58 12.5 C63 10.8 68.5 11.2 72.2 13.5"
            fill="none"
            stroke={hairHighlight}
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.42"
          />
        </g>
      );
    }
    if (lushCurls) {
      return (
        <g fill={`url(#${uid}-hair)`} stroke={hairDark} strokeWidth="0.75">
          <circle cx="52" cy="19" r="6.8" />
          <circle cx="57" cy="13.5" r="7.2" />
          <circle cx="64.5" cy="11.5" r="7.2" />
          <circle cx="71.5" cy="14" r="6.2" />
          <circle cx="75.5" cy="19.5" r="4.6" />
          <circle cx="51" cy="25.5" r="6" />
          <circle cx="56" cy="22" r="5" />
          <circle cx="61" cy="16" r="5.2" />
          <circle cx="68" cy="15.5" r="4.4" />
          {/* Golden curl highlights */}
          <path
            d="M55 12 C59 8 67 8 72 12.5"
            fill="none"
            stroke="#fff0a8"
            strokeWidth="2.1"
            strokeLinecap="round"
            opacity="0.75"
          />
          <path
            d="M49 21 C50 18 53 16 56 17"
            fill="none"
            stroke="#fff0a8"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.7"
          />
          <circle cx="65" cy="10.5" r="2.2" fill="#fff0a8" opacity="0.55" stroke="none" />
        </g>
      );
    }
    if (hairType === 'curly') {
      return (
        <g fill={`url(#${uid}-hair)`} stroke={hairDark} strokeWidth="0.7">
          <circle cx="57" cy="18" r="7.5" />
          <circle cx="64" cy="14" r="7.2" />
          <circle cx="71" cy="17" r="6.8" />
          <circle cx="53" cy="24" r="6.4" />
          <circle cx="60" cy="15" r="5.5" />
          <path
            d="M51 22 C54 14 66 11 73 17 C69 16 61 17 55 24 Z"
            fill={hairHighlight}
            opacity="0.35"
            stroke="none"
          />
        </g>
      );
    }
    if (hairType === 'coily') {
      return (
        <g fill={`url(#${uid}-hair)`} stroke={hairDark} strokeWidth="0.7">
          <circle cx="56" cy="19" r="6.5" />
          <circle cx="62" cy="13.5" r="6.4" />
          <circle cx="68.5" cy="14.5" r="6" />
          <circle cx="73" cy="19" r="5.2" />
          <circle cx="53" cy="25" r="5.8" />
          <circle cx="58" cy="20" r="4.5" />
          <circle cx="65" cy="18" r="4.2" />
          <ellipse cx="64" cy="13" rx="6" ry="2.4" fill={hairHighlight} opacity="0.28" stroke="none" />
        </g>
      );
    }
    if (hairType === 'long') {
      return (
        <g>
          <path
            d="M51 26 C49 14 59 9 69 12 C75 14 77 19 75 23 C72 19 66 18 61 21 C59 24 58 29 56 32 C53 31 51 29 51 26 Z"
            fill={`url(#${uid}-hair)`}
            stroke={hairDark}
            strokeWidth="0.8"
          />
          <path
            d="M56 15 C61 12 67 12 72 16"
            fill="none"
            stroke={hairHighlight}
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.45"
          />
        </g>
      );
    }
    return (
      <g>
        <path
          d="M51 24 C50 13 60 9 70 12 C75 14 77 19 75 22 C70 18 63 18 58 23 L54 27 Z"
          fill={`url(#${uid}-hair)`}
          stroke={hairDark}
          strokeWidth="0.8"
        />
        <path
          d="M56 14.5 C61 12 67 12 72 15.5"
          fill="none"
          stroke={hairHighlight}
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.45"
        />
      </g>
    );
  };

  return (
    <svg
      viewBox={variant === 'card' ? '14 2 94 106' : '12 2 98 106'}
      role="img"
      aria-label={person.name}
      className={className}
      style={{ overflow: 'visible' }}
    >
      <defs>
        <linearGradient id={`${uid}-skin`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={skinLight} />
          <stop offset="65%" stopColor={skin} />
          <stop offset="100%" stopColor={skinDark} />
        </linearGradient>
        <linearGradient id={`${uid}-hair`} x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor={hairHighlight} />
          <stop offset="55%" stopColor={hair} />
          <stop offset="100%" stopColor={hairDark} />
        </linearGradient>
        <linearGradient id={`${uid}-jersey`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette.light} />
          <stop offset="52%" stopColor={palette.main} />
          <stop offset="100%" stopColor={palette.dark} />
        </linearGradient>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff2b8" />
          <stop offset="48%" stopColor="#e8b434" />
          <stop offset="100%" stopColor="#9c6a10" />
        </linearGradient>
        <linearGradient id={`${uid}-lens-blue`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#b8f2ff" />
          <stop offset="45%" stopColor="#26799e" />
          <stop offset="100%" stopColor="#0f2f45" />
        </linearGradient>
        <linearGradient id={`${uid}-lens-shine`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f8ffff" />
          <stop offset="35%" stopColor="#6ce0ff" />
          <stop offset="75%" stopColor="#1e6b8e" />
          <stop offset="100%" stopColor="#122c3d" />
        </linearGradient>
        <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(12, 24, 18, 0.42)" />
          <stop offset="70%" stopColor="rgba(12, 24, 18, 0.16)" />
          <stop offset="100%" stopColor="rgba(12, 24, 18, 0)" />
        </radialGradient>
      </defs>

      {/* Ground contact shadow */}
      <ellipse cx="60" cy="100" rx={variant === 'card' ? 28 : 30} ry="6.5" fill={`url(#${uid}-shadow)`} />

      {/* Back arm */}
      <g className={running ? 'runner-arm-back' : ''}>
        <path
          d="M54 40 L43 51 L33 50"
          fill="none"
          stroke={skinDark}
          strokeWidth="6.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="31.5" cy="50" r="3.4" fill={skinDark} />
      </g>

      {/* Back leg */}
      <g className={running ? 'runner-leg-back' : ''}>
        <path
          d="M56 66 L44 79 L30 85"
          fill="none"
          stroke={fullPants ? pantsDark : skinDark}
          strokeWidth={fullPants ? 9.4 : 8.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Back sock (visible when wearing shorts) */}
        {!fullPants ? (
          <path
            d="M36 82.2 L29 85.4"
            fill="none"
            stroke="#e8edf0"
            strokeWidth="6.6"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M35 83 L29.5 85.5"
            fill="none"
            stroke={palette.shorts}
            strokeWidth="8.2"
            strokeLinecap="round"
          />
        )}
        {/* Back sneaker */}
        <g transform="translate(22 80) rotate(12)">
          <path
            d="M0 7 C1 2 6 0 11 2 L17 6 C19 8 18 11 15 11 L0 11 Z"
            fill={shoeMain}
            stroke="#10181f"
            strokeWidth="0.9"
          />
          <rect x="-1" y="9.5" width="18" height="3.2" rx="1.6" fill={shoeSole} />
          <path d="M5 4.5 L12 7" stroke={shoeAccent} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      </g>

      {/* Backpack (behind torso when equipped) */}
      {hasBackpack ? (
        <g className={running ? 'runner-torso' : ''}>
          <rect
            x="38"
            y="37"
            width="16"
            height="24"
            rx="5.5"
            fill="#d99a32"
            stroke="#7d5210"
            strokeWidth="1.2"
          />
          <rect x="41" y="42" width="10" height="12" rx="3" fill="#b8781d" />
          <line x1="42" y1="45" x2="50" y2="45" stroke="#fff3c9" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="40" y1="57" x2="51" y2="57" stroke="#f7f9fa" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
        </g>
      ) : null}

      {/* Front leg */}
      <g className={running ? 'runner-leg-front' : ''}>
        <path
          d="M62 66 L76 76 L72 92"
          fill="none"
          stroke={fullPants ? palette.shorts : `url(#${uid}-skin)`}
          strokeWidth={fullPants ? 10 : 8.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Leg / pants highlight */}
        <circle cx="75.5" cy="75.5" r="2.2" fill={fullPants ? pantsLight : skinLight} opacity="0.45" />
        {/* Front pant cuff or sock */}
        {!fullPants ? (
          <path
            d="M73 86 L72 92.5"
            fill="none"
            stroke="#ffffff"
            strokeWidth="7.2"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M64 68 L74.5 75.5"
            fill="none"
            stroke={pantsLight}
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.4"
          />
        )}
        {/* Front athletic sneaker */}
        <g transform="translate(65 89) rotate(-4)">
          <path
            d="M0 7 C1 2 7 0 13 2 L20 6.5 C23 8.2 21.5 11.2 18 11.2 L0 11.2 Z"
            fill={shoeMain}
            stroke="#10181f"
            strokeWidth="1"
          />
          <rect x="-1" y="9.6" width="22.5" height="3.5" rx="1.75" fill={shoeSole} />
          <path d="M5 4.2 L14.5 7.2" stroke={shoeAccent} strokeWidth="1.9" strokeLinecap="round" />
          <path d="M7.5 2 L9.5 4.5 M10.5 2.5 L12 4.8" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" />
          {hasSpecialShoes ? (
            <path d="M2 10.6 L19 10.6" stroke="#e8b434" strokeWidth="1.2" />
          ) : null}
        </g>
      </g>

      {/* Torso / Jersey / Shorts / Head */}
      <g className={running ? 'runner-torso' : ''}>
        {/* Shorts */}
        <path
          d="M49 58 L70 59 L74 71 L62 72 L60 66 L54 71 L45 69 Z"
          fill={palette.shorts}
          stroke="#0d141a"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path d="M51 60 L68 61" stroke="#ffffff" strokeWidth="1" opacity="0.22" strokeLinecap="round" />
        <path d="M71 61 L73 69" stroke={palette.trim} strokeWidth="1.5" strokeLinecap="round" opacity="0.85" />

        {/* Athletic jersey */}
        <path
          d={
            isBoy
              ? 'M50.5 34 C56 31.5 64.5 31.5 69.5 34.5 L73.5 59 L47 59 Z'
              : 'M52 34 C56 32 64 32 68 35 L73 59 L48 59 Z'
          }
          fill={`url(#${uid}-jersey)`}
          stroke={palette.dark}
          strokeWidth="1"
          strokeLinejoin="round"
        />
        {/* Side accent stripe */}
        <path d="M66 36 L71 58 L67 58 L62.5 36 Z" fill={palette.trim} opacity="0.28" />
        {/* Collar trim */}
        <path
          d="M55 34.5 Q61 39 67 35"
          fill="none"
          stroke={palette.trim}
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Bib race number */}
        {!hideBib ? (
          <>
            <rect x="57" y="43.5" width="12.5" height="9.5" rx="1.8" fill="#ffffff" opacity="0.96" />
            <text
              x="63.25"
              y="50.8"
              textAnchor="middle"
              fontSize="6.6"
              fontWeight="800"
              fill="#1a272f"
              style={{ fontFamily: '"Bricolage Grotesque", system-ui, sans-serif' }}
            >
              {bibNumber}
            </text>
          </>
        ) : (
          <path d="M55 43 C60 44.5 66 44 70 42.5" fill="none" stroke={palette.dark} strokeWidth="0.9" opacity="0.4" />
        )}

        {/* Backpack front shoulder strap */}
        {hasBackpack ? (
          <path d="M55 34 L53 56" stroke="#8a5c14" strokeWidth="2.6" strokeLinecap="round" />
        ) : null}

        {/* Gold Medal on chest */}
        {hasMedal ? (
          <g>
            <path d="M56 35 L62 45 L67 35" fill="none" stroke="#c23e4d" strokeWidth="2.4" strokeLinejoin="round" />
            <circle cx="62" cy="46.5" r="4.8" fill={`url(#${uid}-gold)`} stroke="#8c5f0f" strokeWidth="1" />
            <circle cx="62" cy="46.5" r="2.9" fill="none" stroke="#fff3c4" strokeWidth="0.7" />
          </g>
        ) : null}

        {/* Neck */}
        <path d="M58 29 L65 29 L65 36 L57 36 Z" fill={skin} />
        <path d="M58 31 Q62 34 65 32" fill={skinDark} opacity="0.35" />

        {/* Hair behind head (long styles) */}
        {renderHairBack()}

        {/* Sculpted Head */}
        <path
          d={
            isBoy
              ? 'M53.8 22 C53.8 14 60.8 11 68.2 12.5 C74.2 14 76.2 19 75.8 24.5 C75.4 29.8 72.2 33.4 64.2 33.4 C57.8 33.4 53.8 28.4 53.8 22 Z'
              : 'M54 22 C54 14 61 11 68 12.5 C74 14 76 19 75.5 24 C75 29.5 71 33.5 64 33 C58 32.5 54 28 54 22 Z'
          }
          fill={`url(#${uid}-skin)`}
          stroke={skinDark}
          strokeWidth="0.85"
        />

        {/* Ear with inner crease */}
        <ellipse cx="55.5" cy="24" rx="2.6" ry="3.4" fill={skin} stroke={skinDark} strokeWidth="0.8" />
        <path d="M55.2 22.8 C56.2 23 56.2 25 55.2 25.3" fill="none" stroke={skinDark} strokeWidth="0.8" />

        {/* Hair top */}
        {renderHairTop()}

        {/* Headband */}
        {hasHeadband ? (
          <g>
            <path
              d="M51 19 C57 16 69 15.5 75.5 18.5 L75.5 21.8 C69 19 57 19.5 51 22.5 Z"
              fill={`url(#${uid}-gold)`}
              stroke="#8c5f0f"
              strokeWidth="0.7"
            />
            <path d="M51 20 L44 24.5 M51 21.5 L45 27.5" stroke="#d9a126" strokeWidth="2" strokeLinecap="round" />
          </g>
        ) : null}

        {/* Sports Cap */}
        {hasCap ? (
          <g>
            <path
              d="M51 19.5 C52 10 64 7.5 74.5 14 C75.5 15.5 75.8 18 75 19.2 Z"
              fill="#1f7a4c"
              stroke="#124a2e"
              strokeWidth="0.9"
            />
            <path d="M62 10.5 C64 13 65 16 65 19" fill="none" stroke="#ffffff" strokeWidth="0.8" opacity="0.45" />
            <circle cx="62" cy="10" r="1.4" fill="#f2c965" />
            <path
              d="M66 17.5 L83.5 19 C83 20.5 79 21 71 20.2 L65 19.5 Z"
              fill="#145836"
              stroke="#0f3e26"
              strokeWidth="0.8"
            />
          </g>
        ) : null}

        {/* Champion Crown */}
        {hasCrown ? (
          <g transform="translate(52 -1)">
            <path
              d="M2 15 L0 4 L6.5 9.5 L11.5 1.5 L16.5 9.5 L23 4 L21 15 Z"
              fill={`url(#${uid}-gold)`}
              stroke="#8c5f0f"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
            <rect x="2" y="12.5" width="19" height="3.2" rx="1" fill="#c98d1a" />
            <circle cx="11.5" cy="14" r="1.3" fill="#d94a5b" />
            <circle cx="6" cy="14" r="1.05" fill="#2e8ec7" />
            <circle cx="17" cy="14" r="1.05" fill="#2ea86a" />
          </g>
        ) : null}

        {/* Facial details: brow, realistic eye, cheek blush (girls), nose, smile */}
        <path
          d={isBoy ? 'M65.6 20 L73.2 19.6' : 'M66 20.2 Q69.5 19.2 72.8 20.2'}
          fill="none"
          stroke={hairDark}
          strokeWidth={isBoy ? '1.9' : '1.25'}
          strokeLinecap="round"
        />

        {hasGoggles || hasShinyGlasses ? (
          <g>
            {/* Strap / temple arm */}
            <path d="M53 21.8 L64 22.8" stroke="#18222a" strokeWidth="1.8" strokeLinecap="round" />
            {/* Lens frame */}
            <rect
              x="63.5"
              y="20.4"
              width="12.8"
              height="6.2"
              rx="2.6"
              fill={hasShinyGlasses ? `url(#${uid}-lens-shine)` : `url(#${uid}-lens-blue)`}
              stroke={hasShinyGlasses ? '#e5f9ff' : '#1b2b36'}
              strokeWidth="1.2"
            />
            <path d="M66 21.6 L69 25.4" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
            <path d="M70.5 21.6 L72.5 24" stroke="#ffffff" strokeWidth="0.8" strokeLinecap="round" opacity="0.55" />
          </g>
        ) : (
          <g>
            <ellipse cx="69.6" cy="23.2" rx="2.6" ry="2.1" fill="#ffffff" />
            <circle cx="70.4" cy="23.2" r="1.5" fill={eyeColor ?? '#3a281d'} />
            <circle cx="70.8" cy="23.2" r="0.85" fill="#121417" />
            <circle cx="69.7" cy="22.4" r="0.55" fill="#ffffff" />
          </g>
        )}

        {/* Nose bridge */}
        <path d="M74.4 23.2 L76 26.2 L73.5 26.6" fill="none" stroke={skinDark} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
        {/* Warm smile */}
        <path d="M68 29 Q71.2 30.8 73.6 28.8" fill="none" stroke="#854238" strokeWidth="1.25" strokeLinecap="round" />
        {/* Subtle warm cheek highlight (girls only) */}
        {!isBoy ? (
          <ellipse cx="65.5" cy="27.4" rx="2.4" ry="1.3" fill="#df7a6f" opacity="0.28" />
        ) : null}
      </g>

      {/* Front arm (in front of torso) */}
      <g className={running ? 'runner-arm-front' : ''}>
        <path
          d="M61 40 L67 51 L78 46"
          fill="none"
          stroke={`url(#${uid}-skin)`}
          strokeWidth="6.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Forearm highlight */}
        <path d="M67 51 L76 47" fill="none" stroke={skinLight} strokeWidth="1.8" strokeLinecap="round" opacity="0.4" />
        {/* Wristband / Energy band */}
        {hasEnergyBand ? (
          <rect
            x="72"
            y="45"
            width="4.4"
            height="6.4"
            rx="1.6"
            fill="#ffd65a"
            stroke="#9f6d10"
            strokeWidth="0.8"
            transform="rotate(-24 74.2 48.2)"
          />
        ) : hasWristband ? (
          <rect
            x="72"
            y="45.2"
            width="4"
            height="6"
            rx="1.4"
            fill="#34a866"
            stroke="#ffffff"
            strokeWidth="0.8"
            transform="rotate(-24 74 48.2)"
          />
        ) : null}
        {/* Hand */}
        <circle cx="79.5" cy="45.2" r="3.6" fill={`url(#${uid}-skin)`} stroke={skinDark} strokeWidth="0.7" />
      </g>
    </svg>
  );
}
