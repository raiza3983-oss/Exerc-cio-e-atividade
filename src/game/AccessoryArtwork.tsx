import { useId } from 'react';
import { AccessoryItem } from './raceData';

interface AccessoryArtworkProps {
  kind: AccessoryItem['kind'];
  className?: string;
}

export function AccessoryArtwork({ kind, className }: AccessoryArtworkProps) {
  const uid = useId().replace(/:/g, '');

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff3bd" />
          <stop offset="48%" stopColor="#e8b331" />
          <stop offset="100%" stopColor="#94620b" />
        </linearGradient>
        <linearGradient id={`${uid}-green`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4ec986" />
          <stop offset="55%" stopColor="#1f7a4c" />
          <stop offset="100%" stopColor="#10492c" />
        </linearGradient>
        <linearGradient id={`${uid}-lens`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#c4f4ff" />
          <stop offset="45%" stopColor="#2f85ad" />
          <stop offset="100%" stopColor="#113146" />
        </linearGradient>
        <linearGradient id={`${uid}-leather`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e0a856" />
          <stop offset="60%" stopColor="#b57128" />
          <stop offset="100%" stopColor="#6e4010" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff5b8" />
          <stop offset="60%" stopColor="#f2bf3b" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#f2bf3b" stopOpacity="0" />
        </radialGradient>
      </defs>

      {kind === 'headband' ? (
        <g>
          <ellipse cx="32" cy="48" rx="18" ry="4" fill="#183828" opacity="0.12" />
          <path d="M48 31 L58 38 M46 35 L55 44" stroke="#c98e1b" strokeWidth="5" strokeLinecap="round" />
          <path d="M12 24 C20 18 44 18 52 24 L52 36 C44 30 20 30 12 36 Z" fill={`url(#${uid}-gold)`} stroke="#8a5d0e" strokeWidth="1.5" />
          <path d="M14 29 C22 24 42 24 50 29" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.65" />
          <path d="M16 25 C22 22 42 22 48 25" fill="none" stroke="#8a5d0e" strokeWidth="0.9" opacity="0.5" />
        </g>
      ) : null}

      {kind === 'goggles' ? (
        <g>
          <ellipse cx="32" cy="49" rx="20" ry="4" fill="#183828" opacity="0.12" />
          <path d="M8 29 C6 22 14 18 22 18 H42 C50 18 58 22 56 29" fill="none" stroke="#24333d" strokeWidth="4" strokeLinecap="round" />
          <path
            d="M11 26 C11 22 16 21 22 21 H26 C29 21 30 25 32 25 C34 25 35 21 38 21 H42 C48 21 53 22 53 26 L51 37 C50 42 44 43 38 41 C35 40 34 36 32 36 C30 36 29 40 26 41 C20 43 14 42 13 37 Z"
            fill={`url(#${uid}-lens)`}
            stroke="#1b2a35"
            strokeWidth="2.4"
          />
          <path d="M17 24 L23 36 M41 24 L45 33" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" opacity="0.65" />
        </g>
      ) : null}

      {kind === 'shoes' ? (
        <g>
          <ellipse cx="32" cy="50" rx="24" ry="4" fill="#183828" opacity="0.14" />
          <path
            d="M10 38 C10 29 14 20 19 20 C22 20 24 25 29 25 C35 25 40 29 48 32 C54 34 56 38 54 43 L10 43 Z"
            fill={`url(#${uid}-gold)`}
            stroke="#7d520b"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M8 42 H56 C56 46 53 48 48 48 H11 C9 48 8 46 8 42 Z" fill="#f7f9fa" stroke="#b9c6c0" strokeWidth="1.2" />
          <path d="M10 46 H54" stroke="#1f7a4c" strokeWidth="2.2" />
          <path d="M22 36 L44 39" stroke="#fff6cf" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M29 26 L32 30 M34 27.5 L36.5 31.5 M39 29 L41 33" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      ) : null}

      {kind === 'cap' ? (
        <g>
          <ellipse cx="32" cy="50" rx="21" ry="4" fill="#183828" opacity="0.13" />
          <path d="M12 36 C12 20 22 14 34 14 C44 14 50 22 50 36 Z" fill={`url(#${uid}-green)`} stroke="#0f472a" strokeWidth="1.6" />
          <path d="M31 15 C34 20 35 28 35 36" fill="none" stroke="#ffffff" strokeWidth="1.1" opacity="0.45" />
          <circle cx="31" cy="14" r="3" fill={`url(#${uid}-gold)`} stroke="#8a5d0e" strokeWidth="1" />
          <path d="M24 35 L58 37 C56 42 46 43 32 41 L22 38 Z" fill="#114d2f" stroke="#0d3822" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M28 37 L52 38" stroke="#68d694" strokeWidth="1.2" opacity="0.55" />
        </g>
      ) : null}

      {kind === 'wristband_energy' ? (
        <g>
          <circle cx="32" cy="32" r="24" fill={`url(#${uid}-glow)`} />
          <ellipse cx="32" cy="51" rx="16" ry="3.5" fill="#183828" opacity="0.12" />
          <ellipse cx="32" cy="31" rx="19" ry="11" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth="9" />
          <ellipse cx="32" cy="31" rx="19" ry="11" fill="none" stroke="#8a5d0e" strokeWidth="1.3" />
          <path d="M34 17 L26 32 H32 L29 45 L39 29 H33 Z" fill="#fff8cc" stroke="#9e6d0d" strokeWidth="1.2" strokeLinejoin="round" />
        </g>
      ) : null}

      {kind === 'medal' ? (
        <g>
          <ellipse cx="32" cy="55" rx="14" ry="3" fill="#183828" opacity="0.14" />
          <path d="M16 10 H26 L34 30 H24 Z" fill="#cf4555" stroke="#8a2431" strokeWidth="1.2" />
          <path d="M48 10 H38 L30 30 H40 Z" fill="#b83344" stroke="#8a2431" strokeWidth="1.2" />
          <rect x="27" y="25" width="10" height="5" rx="1.5" fill={`url(#${uid}-gold)`} stroke="#8a5d0e" strokeWidth="1" />
          <circle cx="32" cy="40" r="14" fill={`url(#${uid}-gold)`} stroke="#8a5d0e" strokeWidth="1.8" />
          <circle cx="32" cy="40" r="10.2" fill="none" stroke="#fff4c4" strokeWidth="1.2" />
          <path d="M32 32 L34.3 37 L39.8 37.5 L35.6 41 L36.8 46.5 L32 43.5 L27.2 46.5 L28.4 41 L24.2 37.5 L29.7 37 Z" fill="#fff3c2" stroke="#9c6a10" strokeWidth="0.9" />
        </g>
      ) : null}

      {kind === 'wristband' ? (
        <g>
          <ellipse cx="32" cy="50" rx="16" ry="3.5" fill="#183828" opacity="0.12" />
          <rect x="16" y="18" width="32" height="28" rx="9" fill={`url(#${uid}-green)`} stroke="#0f472a" strokeWidth="1.8" />
          <path d="M17 27 H47 M17 37 H47" stroke="#f2f9f3" strokeWidth="3.2" />
          <path d="M22 19 V45 M28 19 V45 M34 19 V45 M40 19 V45" stroke="#ffffff" strokeWidth="0.9" opacity="0.24" />
        </g>
      ) : null}

      {kind === 'backpack' ? (
        <g>
          <ellipse cx="32" cy="54" rx="17" ry="3.5" fill="#183828" opacity="0.14" />
          <path d="M25 14 C25 8 39 8 39 14" fill="none" stroke="#6e4010" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="16" y="14" width="32" height="38" rx="10" fill={`url(#${uid}-leather)`} stroke="#5c350c" strokeWidth="1.6" />
          <rect x="20" y="30" width="24" height="17" rx="5" fill="#9c6120" stroke="#5c350c" strokeWidth="1.2" />
          <line x1="22" y1="35" x2="42" y2="35" stroke="#f9e6b8" strokeWidth="2" strokeLinecap="round" />
          <line x1="22" y1="22" x2="42" y2="22" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
          <rect x="12" y="29" width="5" height="14" rx="2.5" fill="#824f18" />
          <rect x="47" y="29" width="5" height="14" rx="2.5" fill="#824f18" />
        </g>
      ) : null}

      {kind === 'crown' ? (
        <g>
          <ellipse cx="32" cy="50" rx="20" ry="3.8" fill="#183828" opacity="0.14" />
          <path
            d="M11 42 L8 18 L21 29 L32 11 L43 29 L56 18 L53 42 Z"
            fill={`url(#${uid}-gold)`}
            stroke="#8a5d0e"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <rect x="11" y="37" width="42" height="9" rx="3" fill="#c98f18" stroke="#8a5d0e" strokeWidth="1.4" />
          <circle cx="8" cy="17" r="3" fill="#fff0ad" stroke="#8a5d0e" strokeWidth="1" />
          <circle cx="32" cy="10" r="3.4" fill="#fff0ad" stroke="#8a5d0e" strokeWidth="1" />
          <circle cx="56" cy="17" r="3" fill="#fff0ad" stroke="#8a5d0e" strokeWidth="1" />
          <circle cx="32" cy="41.5" r="3" fill="#cf4154" stroke="#ffffff" strokeWidth="0.9" />
          <circle cx="20" cy="41.5" r="2.3" fill="#2e89c9" stroke="#ffffff" strokeWidth="0.8" />
          <circle cx="44" cy="41.5" r="2.3" fill="#2ca669" stroke="#ffffff" strokeWidth="0.8" />
        </g>
      ) : null}

      {kind === 'glasses_shine' ? (
        <g>
          <circle cx="48" cy="18" r="10" fill={`url(#${uid}-glow)`} />
          <ellipse cx="32" cy="48" rx="20" ry="3.5" fill="#183828" opacity="0.12" />
          <path d="M8 29 C8 22 14 21 20 21 H27 C29 21 30 24 32 24 C34 24 35 21 37 21 H44 C50 21 56 22 56 29 L53 38 C51 43 44 43 38 40 C35 38 34 32 32 32 C30 32 29 38 26 40 C20 43 13 43 11 38 Z" fill={`url(#${uid}-lens)`} stroke="#e3f7ff" strokeWidth="2.4" />
          <path d="M16 24 L23 38 M38 24 L43 35" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.75" />
          <path d="M48 11 L49.6 15.8 L54.5 17.5 L49.6 19.2 L48 24 L46.4 19.2 L41.5 17.5 L46.4 15.8 Z" fill="#fff7bf" />
        </g>
      ) : null}
    </svg>
  );
}
