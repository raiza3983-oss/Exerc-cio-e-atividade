interface CardIllustrationProps {
  type: string;
  label: string;
  tileBg: string;
  glyphColor: string;
}

const GLYPHS = new Set([
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  '?',
  '!',
  '+',
  '−',
  '=',
  '@',
]);

function IllustrationArtwork({ type, glyphColor }: { type: string; glyphColor: string }) {
  if (GLYPHS.has(type)) {
    return (
      <text
        x="100"
        y="138"
        textAnchor="middle"
        fontSize="112"
        fontWeight="800"
        fill={glyphColor}
        style={{ fontFamily: '"Bricolage Grotesque", system-ui, sans-serif' }}
      >
        {type}
      </text>
    );
  }

  switch (type) {
    case 'bean':
      return (
        <g>
          <ellipse cx="106" cy="148" rx="46" ry="12" fill="#d9e5d6" />
          <g transform="rotate(-32 100 100)">
            <path
              d="M52 102 C52 68 82 54 114 66 C140 76 154 98 142 122 C131 142 98 144 74 132 C58 124 52 114 52 102 Z"
              fill="#a86838"
              stroke="#784623"
              strokeWidth="4.5"
            />
            <path
              d="M72 92 C86 78 112 78 128 88"
              stroke="#d9a574"
              strokeWidth="7"
              strokeLinecap="round"
              fill="none"
            />
            <ellipse
              cx="102"
              cy="126"
              rx="14"
              ry="6"
              fill="#f3e2c7"
              stroke="#784623"
              strokeWidth="3"
            />
          </g>
        </g>
      );

    case 'flower':
      return (
        <g>
          <ellipse cx="100" cy="174" rx="34" ry="8" fill="#d4e7d2" />
          <path
            d="M100 104 V170"
            stroke="#2f7e49"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M100 144 C72 128 55 140 62 154 C74 166 94 156 100 146 Z"
            fill="#57a86b"
            stroke="#2f7e49"
            strokeWidth="3.5"
          />
          <path
            d="M100 150 C126 132 146 144 139 158 C126 170 106 160 100 152 Z"
            fill="#57a86b"
            stroke="#2f7e49"
            strokeWidth="3.5"
          />
          <g transform="translate(100 76)">
            {[0, 60, 120, 180, 240, 300].map((angle) => (
              <ellipse
                key={angle}
                cx="0"
                cy="-31"
                rx="16"
                ry="26"
                fill="#f29cb5"
                stroke="#d16c8b"
                strokeWidth="2.5"
                transform={`rotate(${angle})`}
              />
            ))}
            <circle r="19" fill="#f2c44e" stroke="#cb9621" strokeWidth="3" />
            <circle cx="-6" cy="-5" r="3" fill="#fff0b5" />
          </g>
        </g>
      );

    case 'tree':
      return (
        <g>
          <ellipse cx="100" cy="175" rx="52" ry="10" fill="#cde1cb" />
          <path
            d="M84 114 L78 175 H122 L116 114 Z"
            fill="#8d5735"
            stroke="#663d23"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d="M95 130 V168" stroke="#a66f4a" strokeWidth="4" strokeLinecap="round" />
          <circle cx="65" cy="95" r="30" fill="#3e8f56" />
          <circle cx="135" cy="95" r="30" fill="#3e8f56" />
          <circle cx="100" cy="67" r="42" fill="#4da364" />
          <circle cx="80" cy="60" r="14" fill="#70be82" opacity="0.7" />
          <circle cx="118" cy="88" r="10" fill="#f2c44e" />
          <circle cx="72" cy="96" r="6" fill="#e06f7a" />
          <circle cx="106" cy="54" r="5" fill="#e06f7a" />
        </g>
      );

    case 'plant':
      return (
        <g>
          <ellipse cx="100" cy="179" rx="44" ry="8" fill="#d3e3d1" />
          <path
            d="M100 132 V72"
            stroke="#2f7e49"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M100 112 C62 84 48 106 58 122 C70 136 92 128 100 118 Z"
            fill="#57a86b"
            stroke="#2f7e49"
            strokeWidth="3.5"
          />
          <path
            d="M100 94 C136 62 154 88 142 106 C128 122 108 112 100 102 Z"
            fill="#66b879"
            stroke="#2f7e49"
            strokeWidth="3.5"
          />
          <path
            d="M100 72 C84 52 98 32 114 48 C116 58 108 66 100 72 Z"
            fill="#7bc98b"
            stroke="#2f7e49"
            strokeWidth="3"
          />
          <path
            d="M66 136 H134 L124 178 H76 Z"
            fill="#d98957"
            stroke="#9f5932"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect
            x="59"
            y="128"
            width="82"
            height="15"
            rx="6"
            fill="#e39d6d"
            stroke="#9f5932"
            strokeWidth="4"
          />
        </g>
      );

    case 'rose':
      return (
        <g>
          <ellipse cx="100" cy="176" rx="34" ry="8" fill="#d7e4d5" />
          <path d="M100 102 V173" stroke="#2f7e49" strokeWidth="8" strokeLinecap="round" />
          <path
            d="M100 140 C70 120 56 134 64 148 C76 160 94 150 100 144 Z"
            fill="#4da063"
            stroke="#2f7e49"
            strokeWidth="3.5"
          />
          <path
            d="M100 128 C126 112 138 124 132 136 C122 146 106 138 100 132 Z"
            fill="#4da063"
            stroke="#2f7e49"
            strokeWidth="3.5"
          />
          <g fill="#cf4b6c" stroke="#9e2f4b" strokeWidth="2.5">
            <circle cx="77" cy="70" r="20" />
            <circle cx="123" cy="70" r="20" />
            <circle cx="84" cy="95" r="20" />
            <circle cx="116" cy="95" r="20" />
            <circle cx="100" cy="59" r="20" />
          </g>
          <circle cx="100" cy="78" r="22" fill="#e06582" stroke="#9e2f4b" strokeWidth="2.5" />
          <path
            d="M89 78 C91 68 108 68 110 78 C111 86 98 89 96 81 C95 76 103 75 103 79"
            fill="none"
            stroke="#f9c9d4"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      );

    case 'seeds':
      return (
        <g>
          {[
            { cx: 66, cy: 84, rx: 14, ry: 22, r: -32, f: '#d4a355' },
            { cx: 112, cy: 64, rx: 14, ry: 22, r: 24, f: '#c28d40' },
            { cx: 142, cy: 106, rx: 14, ry: 21, r: 42, f: '#dab065' },
            { cx: 82, cy: 138, rx: 15, ry: 22, r: 28, f: '#c89549' },
            { cx: 126, cy: 150, rx: 14, ry: 20, r: -34, f: '#b78138' },
          ].map((seed, idx) => (
            <g key={idx} transform={`rotate(${seed.r} ${seed.cx} ${seed.cy})`}>
              <ellipse
                cx={seed.cx}
                cy={seed.cy}
                rx={seed.rx}
                ry={seed.ry}
                fill={seed.f}
                stroke="#855a24"
                strokeWidth="3.5"
              />
              <ellipse
                cx={seed.cx - 4}
                cy={seed.cy - 6}
                rx="3.5"
                ry="8"
                fill="#f6dfb0"
                opacity="0.7"
              />
            </g>
          ))}
        </g>
      );

    case 'head':
      return (
        <g>
          <circle cx="52" cy="106" r="11" fill="#eab386" stroke="#a66c49" strokeWidth="3.5" />
          <circle cx="148" cy="106" r="11" fill="#eab386" stroke="#a66c49" strokeWidth="3.5" />
          <circle cx="100" cy="102" r="49" fill="#f2c096" stroke="#a66c49" strokeWidth="4" />
          <path
            d="M52 94 C52 44 82 36 104 38 C136 40 151 56 148 94 C132 70 112 68 98 72 C78 66 64 74 52 94 Z"
            fill="#5d4232"
            stroke="#3f2b1f"
            strokeWidth="3"
          />
          <circle cx="82" cy="104" r="5" fill="#2c221d" />
          <circle cx="118" cy="104" r="5" fill="#2c221d" />
          <circle cx="72" cy="116" r="6" fill="#e99a8a" opacity="0.55" />
          <circle cx="128" cy="116" r="6" fill="#e99a8a" opacity="0.55" />
          <path
            d="M84 124 Q100 138 116 124"
            stroke="#944d41"
            strokeWidth="4.5"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      );

    case 'eye':
      return (
        <g>
          <path
            d="M32 100 C62 52 138 52 168 100 C138 148 62 148 32 100 Z"
            fill="#ffffff"
            stroke="#3b6e52"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <circle cx="100" cy="100" r="28" fill="#5aa196" stroke="#2c5f57" strokeWidth="3.5" />
          <circle cx="100" cy="100" r="14" fill="#1d332f" />
          <circle cx="91" cy="91" r="6" fill="#ffffff" />
          <circle cx="110" cy="109" r="3" fill="#e3f6f3" />
          <path d="M56 66 L50 54 M82 54 L80 40 M118 54 L120 40 M144 66 L150 54" stroke="#3b6e52" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      );

    case 'ear':
      return (
        <g>
          <path
            d="M104 38 C146 34 152 80 144 108 C136 138 116 164 92 162 C78 160 72 146 78 134 C82 126 70 118 72 96 C74 64 82 40 104 38 Z"
            fill="#f2c096"
            stroke="#a66c49"
            strokeWidth="5"
          />
          <path
            d="M96 64 C118 56 132 76 128 98 C124 118 108 136 96 134"
            fill="none"
            stroke="#a66c49"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M96 90 C110 86 116 98 110 110 C106 118 96 120 92 114"
            fill="none"
            stroke="#a66c49"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </g>
      );

    case 'nose':
      return (
        <g>
          <path
            d="M100 44 C94 82 78 108 66 126 C56 142 68 158 88 154 C94 160 106 160 112 154 C132 158 144 142 134 126 C122 108 106 82 100 44 Z"
            fill="#f2c096"
            stroke="#a66c49"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <ellipse cx="83" cy="142" rx="7" ry="4.5" fill="#7a4c32" />
          <ellipse cx="117" cy="142" rx="7" ry="4.5" fill="#7a4c32" />
          <path
            d="M102 68 C100 94 94 116 88 128"
            stroke="#fae1cb"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      );

    case 'hand':
      return (
        <g>
          <path
            d="M66 164 L54 112 C52 96 68 92 74 106 L79 116 L76 66 C76 50 92 48 94 64 L96 100 L100 50 C102 36 118 36 118 52 L116 98 L124 62 C128 48 144 52 140 68 L131 112 L144 96 C154 84 166 96 154 114 L134 156 C126 174 110 180 94 180 C78 180 68 174 66 164 Z"
            fill="#f2c096"
            stroke="#a66c49"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <path
            d="M84 146 Q104 156 122 140"
            stroke="#cb8e6a"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      );

    case 'foot':
      return (
        <g>
          <path
            d="M78 52 C110 42 126 68 124 102 C122 122 146 132 152 148 C158 164 144 176 118 176 C84 176 58 162 56 136 C54 112 64 56 78 52 Z"
            fill="#f2c096"
            stroke="#a66c49"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <circle cx="80" cy="48" r="10" fill="#f2c096" stroke="#a66c49" strokeWidth="4" />
          <circle cx="99" cy="44" r="8" fill="#f2c096" stroke="#a66c49" strokeWidth="4" />
          <circle cx="115" cy="48" r="7" fill="#f2c096" stroke="#a66c49" strokeWidth="4" />
          <circle cx="129" cy="56" r="6" fill="#f2c096" stroke="#a66c49" strokeWidth="4" />
          <circle cx="140" cy="68" r="5" fill="#f2c096" stroke="#a66c49" strokeWidth="4" />
        </g>
      );

    default:
      return null;
  }
}

export function CardIllustration({ type, label, tileBg, glyphColor }: CardIllustrationProps) {
  return (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label={label}
      className="h-full w-full"
    >
      <rect x="6" y="6" width="188" height="188" rx="26" fill={tileBg} />
      <circle cx="164" cy="36" r="10" fill="#f4d474" opacity="0.8" />
      <IllustrationArtwork type={type} glyphColor={glyphColor} />
    </svg>
  );
}
