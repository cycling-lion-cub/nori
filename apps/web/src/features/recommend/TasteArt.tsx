import type { ReactNode } from 'react';
import type { RegionKey, Taste } from './types';

// 찰흙으로 빚은 듯한 음식 그림(자체 제작). 사진이 없는 샘플에 쓰고, 선택지에도 같은 그림을 쓴다.
// 빛은 왼쪽 위에서 온다. 그러데이션은 TasteArtDefs에 한 번만 두고 함께 쓴다.
const GRADIENTS: Record<string, [light: string, base: string, dark: string]> = {
  white: ['#ffffff', '#f1ece4', '#cdc3b4'],
  clay: ['#7a5a48', '#4a3329', '#2a1b15'],
  amber: ['#ffd98a', '#f2a63b', '#c26f17'],
  red: ['#ff9a86', '#e2543f', '#a82f22'],
  green: ['#b9e08a', '#6fae4b', '#3d7430'],
  cream: ['#fffaf0', '#fbe6bd', '#dfb878'],
  brown: ['#c98a5a', '#8d5230', '#54301b'],
  blue: ['#b6e3f5', '#58a9d6', '#2a6c9c'],
  pink: ['#ffd9d3', '#f7a79c', '#d4705f'],
};
const fill = (name: string) => `url(#taste-${name})`;

export function TasteArtDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      <defs>
        {Object.entries(GRADIENTS).map(([name, [light, base, dark]]) => (
          <radialGradient
            key={name}
            id={`taste-${name}`}
            cx="35%"
            cy="25%"
            r="85%"
          >
            <stop offset="0" stopColor={light} />
            <stop offset="0.55" stopColor={base} />
            <stop offset="1" stopColor={dark} />
          </radialGradient>
        ))}
      </defs>
    </svg>
  );
}

const Shine = ({ d }: { d: string }) => (
  <path
    d={d}
    fill="none"
    stroke="#fff"
    strokeOpacity="0.55"
    strokeWidth="4"
    strokeLinecap="round"
  />
);
const Bowl = ({ color }: { color: string }) => (
  <>
    <path
      d="M14 58h92c0 26-17 42-34 44H48C31 100 14 84 14 58z"
      fill={fill(color)}
    />
    <Shine d="M24 68c2 10 7 17 13 22" />
    <ellipse cx="60" cy="58" rx="46" ry="15" fill={fill(color)} />
  </>
);

const ART: Record<Taste, ReactNode> = {
  soup: (
    <>
      <Bowl color="clay" />
      <ellipse cx="60" cy="58" rx="39" ry="11" fill={fill('cream')} />
      <ellipse cx="46" cy="56" rx="12" ry="5" fill={fill('brown')} />
      <ellipse cx="68" cy="60" rx="13" ry="5" fill={fill('brown')} />
      <circle cx="58" cy="52" r="3.5" fill={fill('green')} />
      <circle cx="82" cy="55" r="3.5" fill={fill('green')} />
      <circle cx="38" cy="62" r="3" fill={fill('green')} />
      <path
        d="M44 38c-7-8 7-12 0-21M62 36c-7-8 7-12 0-21M80 38c-7-8 7-12 0-21"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.75"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </>
  ),
  grill: (
    <>
      <path
        d="M20 66h80l-9 30a8 8 0 0 1-8 6H37a8 8 0 0 1-8-6z"
        fill={fill('clay')}
      />
      <ellipse cx="60" cy="64" rx="47" ry="17" fill={fill('clay')} />
      <ellipse cx="60" cy="62" rx="39" ry="12" fill={fill('red')} />
      <path
        d="M30 60h60M27 66h66M38 54h44"
        stroke="#2a1b15"
        strokeWidth="2.5"
      />
      <rect
        x="32"
        y="41"
        width="28"
        height="17"
        rx="8"
        transform="rotate(-10 46 50)"
        fill={fill('pink')}
      />
      <rect
        x="60"
        y="44"
        width="28"
        height="17"
        rx="8"
        transform="rotate(9 74 52)"
        fill={fill('brown')}
      />
      <Shine d="M37 47c5-2 9-3 13-3" />
      <Shine d="M66 49c5 0 9 1 13 2" />
      <path
        d="M42 32c-6-7 6-10 0-18M76 34c-6-7 6-10 0-18"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.7"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </>
  ),
  noodle: (
    <>
      <Bowl color="white" />
      <ellipse cx="60" cy="58" rx="39" ry="11" fill={fill('amber')} />
      <path
        d="M30 58c8-9 16 7 24-1s16 7 24-1 10 2 14 1M34 63c8-7 15 5 23-1s15 5 24-1"
        fill="none"
        stroke={fill('cream')}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="78" cy="54" r="9" fill={fill('white')} />
      <circle cx="78" cy="54" r="4.5" fill={fill('amber')} />
      <path
        d="M46 54 84 10M53 56 95 16"
        stroke={fill('brown')}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M50 50V34M56 52V28M62 52V24"
        stroke={fill('cream')}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </>
  ),
  seafood: (
    <>
      <ellipse cx="60" cy="82" rx="50" ry="17" fill={fill('white')} />
      <ellipse cx="60" cy="79" rx="38" ry="11" fill="#e6ddcf" />
      <path
        d="M18 58c14-24 46-28 68-8l18-13c-3 14-3 26 1 40L86 66c-22 20-54 16-68-8z"
        fill={fill('blue')}
      />
      <path
        d="M44 48c8 6 8 16 0 23"
        fill="none"
        stroke="#2a6c9c"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="33" cy="55" r="5" fill="#fff" />
      <circle cx="33" cy="55" r="2.6" fill="#1a1d23" />
      <Shine d="M44 40c9-5 20-5 29 0" />
      <path d="M78 86a13 13 0 0 1 24-5z" fill={fill('amber')} />
    </>
  ),
  street: (
    <>
      <path
        d="M94 104 26 16"
        stroke={fill('brown')}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <rect
        x="22"
        y="22"
        width="34"
        height="25"
        rx="12"
        transform="rotate(-38 39 34)"
        fill={fill('red')}
      />
      <rect
        x="39"
        y="43"
        width="34"
        height="25"
        rx="12"
        transform="rotate(-38 56 55)"
        fill={fill('amber')}
      />
      <rect
        x="56"
        y="64"
        width="34"
        height="25"
        rx="12"
        transform="rotate(-38 73 76)"
        fill={fill('red')}
      />
      <Shine d="M29 35c3-4 7-7 12-9" />
      <Shine d="M46 56c3-4 7-7 12-9" />
      <Shine d="M63 77c3-4 7-7 12-9" />
    </>
  ),
  greens: (
    <>
      <Bowl color="amber" />
      <ellipse cx="60" cy="58" rx="39" ry="11" fill={fill('white')} />
      <path d="M22 56c2-18 18-26 32-20 2 10-6 24-18 26z" fill={fill('green')} />
      <path
        d="M98 56c-2-18-18-26-32-20-2 10 6 24 18 26z"
        fill={fill('green')}
      />
      <circle cx="60" cy="52" r="13" fill={fill('white')} />
      <circle cx="60" cy="51" r="7" fill={fill('amber')} />
      <circle cx="42" cy="62" r="6" fill={fill('red')} />
      <circle cx="79" cy="62" r="6" fill={fill('brown')} />
    </>
  ),
  coffee: (
    <>
      <ellipse cx="56" cy="98" rx="46" ry="10" fill={fill('white')} />
      <path
        d="M88 54c22-4 22 30-6 28"
        fill="none"
        stroke={fill('white')}
        strokeWidth="9"
      />
      <path
        d="M20 46h72c0 30-10 50-26 52H46C30 96 20 76 20 46z"
        fill={fill('white')}
      />
      <ellipse cx="56" cy="46" rx="36" ry="11" fill={fill('white')} />
      <ellipse cx="56" cy="46" rx="29" ry="7.5" fill={fill('brown')} />
      <path
        d="M56 51c-12-4-10-9-5-8 3 0 5 2 5 3 0-1 2-3 5-3 5-1 7 4-5 8z"
        fill="#fbe6bd"
      />
      <Shine d="M29 58c1 11 5 20 10 27" />
      <path
        d="M44 30c-6-7 6-10 0-18M66 30c-6-7 6-10 0-18"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.75"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </>
  ),
  tea: (
    <>
      <path
        d="M86 60c22-6 24 28 0 26"
        fill="none"
        stroke={fill('green')}
        strokeWidth="8"
      />
      <path
        d="M24 62C10 62 8 48 12 40l8 2c0 8 6 10 12 10z"
        fill={fill('green')}
      />
      <ellipse cx="58" cy="72" rx="38" ry="28" fill={fill('green')} />
      <ellipse cx="58" cy="47" rx="20" ry="7" fill={fill('green')} />
      <circle cx="58" cy="37" r="6.5" fill={fill('brown')} />
      <Shine d="M30 68c2-7 7-12 13-14" />
      <path d="M58 86c-10-4-10-16 0-20 10 4 10 16 0 20z" fill="#dff1c4" />
      <ellipse cx="58" cy="101" rx="26" ry="4" fill="#2a1b15" opacity="0.18" />
    </>
  ),
  dessert: (
    <>
      <path d="M50 78h20l4 18H46z" fill={fill('blue')} />
      <ellipse cx="60" cy="98" rx="24" ry="6" fill={fill('blue')} />
      <path d="M20 54h80c-2 20-18 30-40 30S22 74 20 54z" fill={fill('blue')} />
      <path
        d="M24 55c-2-12 10-16 14-20 6-14 38-14 44 0 4 4 16 8 14 20z"
        fill={fill('white')}
      />
      <path
        d="M38 38c4-14 40-14 44 0-4 8-12 3-16 8s-10-3-15-1-10 0-13-7z"
        fill={fill('brown')}
      />
      <circle cx="60" cy="22" r="8" fill={fill('red')} />
      <rect x="32" y="44" width="12" height="9" rx="3" fill={fill('cream')} />
      <rect x="74" y="45" width="12" height="9" rx="3" fill={fill('cream')} />
      <Shine d="M30 62c3 6 8 11 14 13" />
    </>
  ),
  view: (
    <>
      <rect x="14" y="16" width="92" height="82" rx="16" fill={fill('brown')} />
      <rect x="23" y="25" width="74" height="64" rx="9" fill={fill('blue')} />
      <circle cx="76" cy="44" r="10" fill={fill('amber')} />
      <path
        d="M23 72c14-26 24-26 38-6 9-12 20-12 36 6v8a9 9 0 0 1-9 9H32a9 9 0 0 1-9-9z"
        fill={fill('green')}
      />
      <path d="M60 25v64M23 57h74" stroke={fill('brown')} strokeWidth="6" />
      <rect
        x="8"
        y="94"
        width="104"
        height="11"
        rx="5.5"
        fill={fill('cream')}
      />
    </>
  ),
};

export function TasteArt({ taste }: { taste: Taste }) {
  return (
    <svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden>
      {ART[taste]}
    </svg>
  );
}

// 지역 선택지의 그림. 서울 남산의 탑, 부산 바다, 전주 한옥, 제주 오름과 귤
const REGION_ART: Record<RegionKey, ReactNode> = {
  Seoul: (
    <>
      <path d="M6 100c18-34 36-42 54-42s36 8 54 42z" fill={fill('green')} />
      <rect x="56" y="6" width="8" height="26" rx="4" fill={fill('red')} />
      <path d="M52 52h16l4 28H48z" fill={fill('white')} />
      <rect x="40" y="30" width="40" height="24" rx="11" fill={fill('white')} />
      <rect x="45" y="37" width="30" height="8" rx="4" fill={fill('blue')} />
    </>
  ),
  Busan: (
    <>
      <circle cx="82" cy="36" r="19" fill={fill('amber')} />
      <path
        d="M8 70c12-26 40-30 50-12-14-4-20 8-10 14 14 8 26-10 38-10s18 6 26 8v20a14 14 0 0 1-14 14H22A14 14 0 0 1 8 90z"
        fill={fill('blue')}
      />
      <Shine d="M18 66c6-10 14-15 23-15" />
      <Shine d="M30 90c10 5 18-5 28 0s18-5 28 0" />
    </>
  ),
  Jeonbuk: (
    <>
      <rect x="24" y="56" width="72" height="40" rx="5" fill={fill('cream')} />
      <path d="M30 56h8v40h-8zM82 56h8v40h-8z" fill={fill('brown')} />
      <rect x="48" y="66" width="24" height="30" rx="3" fill={fill('brown')} />
      <path
        d="M4 58c14-2 22-14 28-30h56c6 16 14 28 28 30-6 8-14 6-20 4H24c-6 2-14 4-20-4z"
        fill={fill('clay')}
      />
      <path
        d="M44 34 36 56M60 34v22M76 34l8 22"
        stroke="#fff"
        strokeOpacity="0.3"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <rect x="16" y="94" width="88" height="9" rx="4.5" fill={fill('white')} />
    </>
  ),
  Jeju: (
    <>
      <path
        d="M4 98c16-14 26-50 40-52 6 8 14 8 20 0 18 4 30 38 52 52z"
        fill={fill('green')}
      />
      <circle cx="84" cy="80" r="22" fill={fill('amber')} />
      <path d="M84 60c2-12 14-14 20-10-2 8-10 12-20 10z" fill={fill('green')} />
      <Shine d="M71 76c1-5 4-8 8-10" />
    </>
  ),
};

export function RegionArt({ region }: { region: RegionKey }) {
  return (
    <svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden>
      {REGION_ART[region]}
    </svg>
  );
}
