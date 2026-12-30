'use client';

import Link from 'next/link';
import { useEffect, useRef, type CSSProperties } from 'react';
import { Glyph, type GlyphName } from '@/components/Glyph';
import { Buddy } from '@/features/companion/Buddy';
import { useLook } from '@/features/companion/use-look';
import { useT } from '@/lib/i18n/client';
import * as styles from './Landing.css';
import { BEATS, clamp01, mix, phase, tileLayout } from './story';

const TILE_LOOKS: { glyph: GlyphName; back: string; ink: string }[] = [
  { glyph: 'lantern', back: '#e2473a', ink: '#ffe3b0' },
  { glyph: 'bowl', back: '#ffd27a', ink: '#8c3a12' },
  { glyph: 'mountain', back: '#2f8f83', ink: '#dff5e6' },
  { glyph: 'cup', back: '#f4e8d8', ink: '#7a4a2a' },
  { glyph: 'hanok', back: '#3d5a9c', ink: '#f6f1dc' },
  { glyph: 'skewer', back: '#ff9d5c', ink: '#6e1f14' },
  { glyph: 'wave', back: '#8fd0e8', ink: '#1c4f7a' },
  { glyph: 'cake', back: '#ffc9cf', ink: '#a32c48' },
  { glyph: 'grill', back: '#5a2a3c', ink: '#ff9d84' },
  { glyph: 'tea', back: '#cfe3b4', ink: '#3b6034' },
];
const TILES = tileLayout(34);

const PICKS: { glyph: GlyphName; label: string; ink: string }[] = [
  { glyph: 'bowl', label: '음식점', ink: '#d9571e' },
  { glyph: 'lantern', label: '축제', ink: '#c9362b' },
  { glyph: 'cup', label: '카페', ink: '#7a4a2a' },
];

// 단어마다 차례로 떠오르는 문장. 진행은 감싼 요소의 --in이다.
function Rise({ text }: { text: string }) {
  const words = text.split(/(?<= )/);
  return words.map((word, i) => (
    <span
      key={i}
      className={styles.word}
      style={{ '--i': (i * 2) / words.length } as CSSProperties}
    >
      {word}
    </span>
  ));
}

// 메인의 첫 구역(시안). 스크롤하면 넘치는 장소를 캐릭터의 복주머니가 담고, 맞는 것만 꺼내 준다.
// 하늘과 산은 일월오봉도의 달, 해, 봉우리에서 가져왔다.
export function Landing() {
  const t = useT();
  const trackRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  useLook(heroRef);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const find = (name: string) =>
      track.querySelector<HTMLElement>(`[data-part="${name}"]`)!;
    const all = (name: string) => [
      ...track.querySelectorAll<HTMLElement>(`[data-part="${name}"]`),
    ];
    const stage = find('stage');
    const [dawn, moon, sun, far, near, front] = [
      'dawn',
      'moon',
      'sun',
      'far',
      'near',
      'front',
    ].map(find) as HTMLElement[];
    const [intro, tired, collect, ending, cue] = [
      'intro',
      'tired',
      'collect',
      'ending',
      'cue',
    ].map(find) as HTMLElement[];
    const tiles = all('tile');
    const picks = all('pick');
    const hero = find('hero');
    const heroBody = find('hero-body');
    const heroShadow = find('hero-shadow');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const paint = (p: number, time: number) => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const small = w < 768;
      const at = (beat: readonly [number, number]) => phase(p, ...beat);

      dawn!.style.opacity = `${phase(p, 0.35, 0.85)}`;
      moon!.style.transform = `translateY(${mix(h * 0.13, h * 0.75, phase(p, 0.05, 0.6))}px)`;
      sun!.style.transform = `translateY(${mix(h * 0.8, h * 0.2, phase(p, 0.4, 0.95))}px)`;
      far!.style.transform = `translateY(${mix(0, h * 0.1, p)}px)`;
      near!.style.transform = `translateY(${mix(0, h * 0.2, p)}px)`;
      front!.style.transform = `translateY(${mix(0, h * 0.05, p)}px)`;

      const out = at(BEATS.titleOut);
      intro!.style.opacity = `${1 - out}`;
      intro!.style.transform = `translateY(${-out * h * 0.18}px)`;
      intro!.style.visibility = out === 1 ? 'hidden' : 'visible';
      cue!.style.opacity = `${1 - out}`;

      const show = (
        el: HTMLElement,
        into: number,
        leave: number,
        rise = 0.08,
      ) => {
        el.style.opacity = into > 0 ? `${1 - leave}` : '0';
        el.style.setProperty('--in', `${into}`);
        el.style.transform = `translateY(${-leave * h * rise}px)`;
        el.style.visibility = into > 0 && leave < 1 ? 'visible' : 'hidden';
      };
      show(tired!, at(BEATS.tiredIn), at(BEATS.tiredOut));
      show(collect!, at(BEATS.collectIn), at(BEATS.collectOut));
      show(ending!, at(BEATS.finalIn), 0);

      // 캐릭터: 산마루에서 놀다가 가운데로 뛰어와 커진다. 스크롤한 만큼 콩콩 뛴다.
      const center = at(BEATS.center);
      const collecting = at(BEATS.collect);
      const picking = at(BEATS.picksIn);
      const scale =
        mix(small ? 0.42 : 0.62, small ? 0.92 : 1.3, center) *
        mix(1, small ? 0.72 : 0.7, picking);
      const travel = Math.sin(center * Math.PI);
      const play = Math.abs(Math.sin(time / 420)) * (1 - center);
      const hop =
        Math.abs(Math.sin(center * Math.PI * 3)) * h * 0.16 * travel +
        play * 34;
      const x = mix(w * (small ? 0.72 : 0.7), w * 0.5, center);
      const y = mix(h * 0.84, h * 0.93, center);
      // 카드가 하나씩 들어갈 때마다 꿀꺽하고, 꺼내기 전에 힘을 모은다.
      const active = collecting > 0.05 && collecting < 1 ? 1 : 0;
      const gulp = Math.sin(collecting * Math.PI * 18) * 0.055 * active;
      const full = Math.sin(collecting * Math.PI * 0.5) * 0.14 * (1 - picking);
      const squat = Math.sin(clamp01((p - 0.7) / 0.07) * Math.PI) * 0.2;
      const land = play < 0.18 && center === 0 ? (0.18 - play) * 0.9 : 0;
      const tall = 1 - gulp - squat - land;
      hero.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      heroBody.style.transform = `translateY(${-hop / scale}px) scale(${(1 / tall) * (1 + full)}, ${tall * (1 + full * 0.5)})`;
      heroShadow.style.transform = `scale(${1 - Math.min(hop / 240, 0.5)})`;

      // 주머니 입구
      const mouthY = y - 205 * scale - h / 2;
      const mouthX = x - w / 2;
      tiles.forEach((tile, i) => {
        const spot = TILES[i]!;
        const into = clamp01((at(BEATS.tilesIn) - spot.delay * 0.6) / 0.4);
        const gone = clamp01((collecting - spot.delay * 0.72) / 0.28);
        const pull = gone * gone;
        const spread = mix(1.9, 1, into);
        const sx = spot.x * w * spread * (small ? 1.05 : 1);
        const sy = spot.y * h * spread;
        const drift = Math.sin(time / 1100 + i * 1.7) * 6 * (1 - gone);
        // 곧장 가지 않고 휘어 들어간다.
        const bend = Math.sin(pull * Math.PI) * w * 0.09 * (i % 2 ? 1 : -1);
        tile.style.opacity = `${into * (1 - clamp01((gone - 0.86) / 0.14))}`;
        tile.style.transform = `translate(-50%, -50%) translate(${mix(sx, mouthX, pull) + bend}px, ${mix(sy, mouthY, pull) + drift}px) rotate(${spot.turn + pull * 240}deg) scale(${mix(1, 0.16, pull)})`;
      });

      picks.forEach((pick, i) => {
        const go = clamp01((picking - i * 0.16) / 0.68);
        // 살짝 지나쳤다가 돌아온다.
        const spring = 1 - Math.pow(1 - go, 3) * Math.cos(go * Math.PI * 1.6);
        const side = i - 1;
        const gap = Math.min(w * 0.29, 300);
        const toY = (side === 0 ? -0.01 : 0.03) * h;
        pick.style.opacity = `${clamp01(go * 5)}`;
        pick.style.transform = `translate(-50%, -50%) translate(${mix(mouthX, side * gap, spring)}px, ${mix(mouthY, toY, spring)}px) rotate(${side * 7 * spring + (1 - go) * 50}deg) scale(${mix(0.12, 1, spring)})`;
        pick.style.visibility = go > 0 ? 'visible' : 'hidden';
      });
    };

    if (reduced.matches) {
      paint(0, 0);
      return;
    }

    let frame = 0;
    let shown = -1;
    const run = (time: number) => {
      frame = requestAnimationFrame(run);
      const box = track.getBoundingClientRect();
      if (box.bottom < 0) return;
      const goal = clamp01(-box.top / (box.height - window.innerHeight));
      // 휠이 뚝뚝 끊겨도 부드럽게 따라간다. 새로고침한 자리에서는 바로 맞춘다.
      shown = shown < 0 ? goal : shown + (goal - shown) * 0.14;
      paint(shown, time);
    };
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, []);

  const buttons = (
    <div className={styles.actions}>
      <Link href="/recommend/food" className={styles.ctaMain}>
        {t('음식점 추천받기')}
      </Link>
      <Link href="/recommend/cafe" className={styles.ctaSub}>
        {t('카페 추천받기')}
      </Link>
    </div>
  );

  return (
    <section
      ref={trackRef}
      className={styles.track}
      aria-label={t('노리 소개')}
      data-companion-stage
      data-header-over
    >
      <div className={styles.stage} data-part="stage">
        <div className={styles.night} />
        <div className={styles.dawn} data-part="dawn" />
        <div className={styles.moon} data-part="moon" />
        <div className={styles.sun} data-part="sun" />
        <svg
          className={styles.ridge}
          data-part="far"
          viewBox="0 0 1440 500"
          preserveAspectRatio="none"
          aria-hidden
        >
          <path
            d="M0 500V300C60 292 78 190 128 190S196 280 250 290C316 280 330 110 402 110S486 268 556 282C622 262 640 40 720 40S820 262 886 282C954 268 968 110 1040 110S1124 280 1190 290C1244 280 1262 190 1312 190S1380 292 1440 300V500z"
            fill="#33559a"
          />
        </svg>
        <svg
          className={styles.ridge}
          data-part="near"
          viewBox="0 0 1440 500"
          preserveAspectRatio="none"
          aria-hidden
        >
          <path
            d="M0 500V260C70 250 96 210 150 214S250 330 330 342C420 338 440 236 520 236S640 356 730 362C820 350 850 220 930 220S1050 330 1130 336C1220 326 1240 190 1320 190S1400 250 1440 256V500z"
            fill="#1f6f73"
          />
        </svg>
        <svg
          className={styles.ridge}
          data-part="front"
          viewBox="0 0 1440 500"
          preserveAspectRatio="none"
          aria-hidden
        >
          <path
            d="M0 500V400C200 350 420 380 640 400S1140 350 1440 372V500z"
            fill="#17474f"
          />
        </svg>

        <div className={styles.intro} data-part="intro">
          <h1 className={styles.title}>
            {t('찾지 마세요.')}
            <br />
            {t('노리가 골라 드려요.')}
          </h1>
          <p className={styles.lead}>
            {t('축제, 여행지, 음식점, 카페까지. 몇 번만 고르면 돼요.')}
          </p>
          {buttons}
        </div>

        <p className={`${styles.middle} ${styles.line}`} data-part="tired">
          <Rise text={t('가고 싶은 곳은 많은데 찾다가 지치죠.')} />
        </p>
        <p className={`${styles.upper} ${styles.line}`} data-part="collect">
          <Rise text={t('노리가 전부 담아 둘게요.')} />
        </p>
        <div className={styles.ending} data-part="ending">
          <h2 className={styles.line}>
            <Rise text={t('딱 맞는 것만 꺼내 드려요.')} />
          </h2>
          {buttons}
        </div>

        {TILES.map((_, i) => {
          const look = TILE_LOOKS[i % TILE_LOOKS.length]!;
          return (
            <span
              key={i}
              className={styles.tile}
              data-part="tile"
              style={
                {
                  background: look.back,
                  color: look.ink,
                  '--glyph-line': look.back,
                } as CSSProperties
              }
              aria-hidden
            >
              <Glyph name={look.glyph} className={styles.tileIcon} />
            </span>
          );
        })}
        {PICKS.map((pick) => (
          <span
            key={pick.label}
            className={styles.pick}
            data-part="pick"
            style={
              { color: pick.ink, '--glyph-line': '#ffffff' } as CSSProperties
            }
            aria-hidden
          >
            <Glyph name={pick.glyph} className={styles.pickIcon} />
            <span className={styles.pickName}>{t(pick.label)}</span>
          </span>
        ))}

        <div ref={heroRef} className={styles.hero} data-part="hero" aria-hidden>
          <span className={styles.heroShadow} data-part="hero-shadow" />
          <div className={styles.heroBody} data-part="hero-body">
            <Buddy mood="calm" />
          </div>
        </div>

        <svg
          className={styles.cue}
          data-part="cue"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="m5 9 7 7 7-7" />
        </svg>
      </div>
    </section>
  );
}
