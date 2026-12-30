import { useId } from 'react';
import * as styles from './Buddy.css';

export type Mood = 'calm' | 'curious' | 'happy' | 'search' | 'sleepy';

const INK = '#2b1a12';

// 임시 캐릭터: 복주머니(자체 제작 그림). 끈 끝에 노리개 술이 달려 있다.
// 어떤 캐릭터로 할지는 아직 정하지 않았다. 바꿀 때는 이 파일의 그림만 바꾼다.
export function Buddy({ mood }: { mood: Mood }) {
  // 한 화면에 여럿 있어도 색이 섞이지 않게 한다.
  const id = useId();
  const closed = mood === 'happy' || mood === 'sleepy';
  return (
    <svg viewBox="0 0 120 124" className={styles.figure} aria-hidden>
      <defs>
        <radialGradient id={`${id}body`} cx="38%" cy="30%" r="78%">
          <stop offset="0" stopColor="#ffc56b" />
          <stop offset="0.55" stopColor="#fb9a3c" />
          <stop offset="1" stopColor="#e26f1f" />
        </radialGradient>
        <linearGradient id={`${id}frill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd08a" />
          <stop offset="1" stopColor="#ee8129" />
        </linearGradient>
      </defs>

      {/* 발 */}
      <ellipse cx="45" cy="116" rx="12" ry="7" fill="#c95c17" />
      <ellipse cx="75" cy="116" rx="12" ry="7" fill="#c95c17" />

      <g className={`${styles.torso} ${styles.tilt[mood]}`}>
        {/* 주머니 입구의 주름 */}
        <path
          d="M38 35C30 28 27 17 32 13c5-3 9 3 13 2 5-1 6-10 13-10s8 9 13 10c4 1 9-5 14-1 5 5 1 15-6 21z"
          fill={`url(#${id}frill)`}
        />
        {/* 몸 */}
        <path
          d="M39 34C20 43 9 62 9 81c0 23 20 36 51 36s51-13 51-36c0-19-11-38-30-47z"
          fill={`url(#${id}body)`}
        />
        <ellipse
          cx="35"
          cy="58"
          rx="9"
          ry="14"
          transform="rotate(32 35 58)"
          fill="#ffffff"
          opacity="0.38"
        />
        {/* 끈과 노리개 술 */}
        <path
          d="M37 35q23 9 46 0"
          fill="none"
          stroke="#2f8f83"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <g className={styles.tassel}>
          <path
            d="M82 36q13 3 15 14"
            fill="none"
            stroke="#2f8f83"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="97" cy="52" r="5" fill="#f4e3b5" />
          <path d="M92 56h10l3 17q-8 4-16 0z" fill="#2f8f83" />
        </g>

        {/* 얼굴 */}
        <ellipse cx="29" cy="88" rx="8" ry="5" fill="#f2603f" opacity="0.5" />
        <ellipse cx="91" cy="88" rx="8" ry="5" fill="#f2603f" opacity="0.5" />
        {closed ? (
          <path
            d={
              mood === 'happy'
                ? 'M34 78q8-10 16 0M70 78q8-10 16 0'
                : 'M34 76q8 7 16 0M70 76q8 7 16 0'
            }
            fill="none"
            stroke={INK}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        ) : (
          <g className={styles.blink}>
            {[42, 78].map((x) => (
              <g key={x}>
                <circle cx={x} cy="76" r="11" fill="#ffffff" />
                <g className={styles.pupil}>
                  <circle cx={x} cy="76" r="7" fill={INK} />
                  <circle cx={x + 2.5} cy="73" r="2.4" fill="#ffffff" />
                </g>
              </g>
            ))}
          </g>
        )}
        {(mood === 'curious' || mood === 'search') && (
          <path
            d="M33 61q8-4 16-1M70 55q9-5 17 1"
            fill="none"
            stroke={INK}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        )}
        {mood === 'curious' ? (
          <ellipse cx="60" cy="93" rx="3.6" ry="4.4" fill={INK} />
        ) : (
          <path
            d={mood === 'happy' ? 'M51 88q9 13 18 0z' : 'M54 91q6 6 12 0'}
            fill={mood === 'happy' ? INK : 'none'}
            stroke={INK}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {/* 찾는 중에는 돋보기를 든다 */}
        {mood === 'search' && (
          <g>
            <path
              d="M95 97l12 14"
              stroke="#7a4a2a"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <circle
              cx="86"
              cy="84"
              r="16"
              fill="#dff4ff"
              fillOpacity="0.4"
              stroke="#7a4a2a"
              strokeWidth="5"
            />
          </g>
        )}
      </g>
    </svg>
  );
}
