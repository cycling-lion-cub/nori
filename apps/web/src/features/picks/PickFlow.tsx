'use client';

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import { Glyph } from '@/components/Glyph';
import { Buddy, type Mood } from '@/features/companion/Buddy';
import { useLook } from '@/features/companion/use-look';
import { useT } from '@/lib/i18n/client';
import { QUESTIONS, SAMPLES, type PickKind } from './data';
import * as styles from './PickFlow.css';
import { learn, recommend, type Answers } from './recommend';
import { readMemory, saveMemory } from './taste';

const HELLO: Record<PickKind, string> = {
  food: '원하는 음식점을 찾아 드릴게요.',
  cafe: '마음에 드는 카페를 찾아 드릴게요.',
};
const PICKING_MS = 1300;
const PAGE = 4;

type Step = 'hello' | number | 'picking' | 'done';

// 추천 화면(시안). 캐릭터가 등장해 짧게 묻고, 답에 맞는 곳을 주머니에서 꺼내 준다.
export function PickFlow({ kind }: { kind: PickKind }) {
  const t = useT();
  const questions = QUESTIONS[kind];
  const [step, setStep] = useState<Step>('hello');
  const [answers, setAnswers] = useState<Answers>({});
  const [offset, setOffset] = useState(0);
  const [cheer, setCheer] = useState(0);
  // 지난번에 고른 것. 브라우저에만 있어 인사할 때 읽는다.
  const [last, setLast] = useState<Answers | null>(null);
  const buddyRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  useLook(buddyRef);

  useEffect(() => {
    if (step === 'hello') {
      const timer = window.setTimeout(() => setLast(readMemory(kind).last), 0);
      return () => window.clearTimeout(timer);
    }
    if (step === 'picking') {
      const timer = window.setTimeout(() => setStep('done'), PICKING_MS);
      return () => window.clearTimeout(timer);
    }
    // 화면이 바뀌면 새 질문부터 읽게 한다.
    headingRef.current?.focus({ preventScroll: true });
  }, [step, kind]);

  const finish = (all: Answers) => {
    const memory = readMemory(kind);
    saveMemory(kind, {
      taste: learn(memory.taste, Object.values(all)),
      last: all,
    });
    setAnswers(all);
    setOffset(0);
    setStep('picking');
  };

  const choose = (event: MouseEvent<HTMLButtonElement>, tag: string) => {
    if (typeof step !== 'number') return;
    fly(event.currentTarget, buddyRef.current);
    const all = { ...answers, [questions[step]!.id]: tag };
    setAnswers(all);
    setCheer((n) => n + 1);
    if (step + 1 < questions.length) setStep(step + 1);
    else finish(all);
  };

  const restart = () => {
    setAnswers({});
    setStep(0);
  };

  const required = questions.filter((q) => q.required).map((q) => q.id);
  const results =
    step === 'done'
      ? recommend(SAMPLES[kind], answers, required, readMemory(kind).taste)
      : [];
  const page = results.slice(offset, offset + PAGE);
  const labels = new Map(
    questions.flatMap((q) => q.options.map((o) => [o.tag, o.label] as const)),
  );
  const question = typeof step === 'number' ? questions[step]! : null;
  const mood: Mood =
    step === 'picking' ? 'search' : step === 'done' ? 'happy' : 'calm';

  return (
    <main
      className={`${styles.stage} ${styles.tone[kind]}`}
      data-companion-stage
    >
      <div className={styles.light} aria-hidden />
      <div className={step === 'done' ? styles.layoutDone : styles.layout}>
        <div
          ref={buddyRef}
          className={step === 'done' ? styles.buddySmall : styles.buddy}
        >
          <div className={styles.drop}>
            <div
              key={`${cheer}-${step === 'picking'}`}
              className={
                step === 'picking'
                  ? styles.shake
                  : cheer > 0
                    ? styles.gulp
                    : undefined
              }
            >
              <Buddy mood={mood} />
            </div>
          </div>
          <span className={styles.shadow} aria-hidden />
        </div>

        <div className={styles.talk} aria-live="polite">
          {step === 'hello' && (
            <div className={styles.hello}>
              <h1 className={styles.heading}>{t(HELLO[kind])}</h1>
              <p className={styles.sub}>
                {t('{n}가지만 여쭤볼게요.', { n: questions.length })}
              </p>
              <div className={styles.row}>
                <button
                  type="button"
                  className={styles.primary}
                  onClick={restart}
                >
                  {t('좋아요, 시작할게요')}
                </button>
                {last && (
                  <button
                    type="button"
                    className={styles.quiet}
                    onClick={() => finish(last)}
                  >
                    {t('지난번처럼 골라 주세요')}
                  </button>
                )}
              </div>
            </div>
          )}

          {question && typeof step === 'number' && (
            <div key={question.id}>
              <p className={styles.count}>
                {step + 1} / {questions.length}
              </p>
              <h1 ref={headingRef} tabIndex={-1} className={styles.heading}>
                {t(question.ask)}
              </h1>
              <div className={styles.options}>
                {question.options.map((option, i) => (
                  <button
                    key={option.tag}
                    type="button"
                    className={
                      option.glyph ? styles.optionLarge : styles.option
                    }
                    style={{ animationDelay: `${120 + i * 70}ms` }}
                    onClick={(event) => choose(event, option.tag)}
                  >
                    {option.glyph && (
                      <Glyph name={option.glyph} className={styles.glyph} />
                    )}
                    {t(option.label)}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className={styles.back}
                onClick={() => setStep(step === 0 ? 'hello' : step - 1)}
              >
                {t('이전으로')}
              </button>
            </div>
          )}

          {step === 'picking' && (
            <p className={styles.heading}>{t('주머니에서 꺼내는 중이에요…')}</p>
          )}

          {step === 'done' && (
            <div className={styles.doneHead}>
              <h1 ref={headingRef} tabIndex={-1} className={styles.heading}>
                {t('이런 곳은 어떠세요?')}
              </h1>
              <p className={styles.sub}>
                {t('시안용 샘플이에요. 실제 가게가 아닙니다.')}
              </p>
            </div>
          )}
        </div>

        {step === 'done' && (
          <>
            <ul key={offset} className={styles.results}>
              {page.map(({ place, matched }, i) => (
                <li
                  key={place.id}
                  className={styles.card}
                  style={{ '--n': i } as CSSProperties}
                >
                  <div className={styles.picture}>
                    <Glyph name={place.glyph} className={styles.pictureGlyph} />
                    <span className={styles.sample}>{t('샘플')}</span>
                  </div>
                  <h2 className={styles.name}>
                    {t.lang === 'ko' ? place.ko : place.en}
                  </h2>
                  <p className={styles.note}>
                    {t.lang === 'ko' ? place.noteKo : place.noteEn}
                  </p>
                  {matched.length > 0 && (
                    <p className={styles.why}>
                      {matched.map((tag) => (
                        <span key={tag} className={styles.tag}>
                          {t(labels.get(tag) ?? tag)}
                        </span>
                      ))}
                    </p>
                  )}
                </li>
              ))}
            </ul>
            <div className={styles.rowCenter}>
              {results.length > PAGE && (
                <button
                  type="button"
                  className={styles.primary}
                  onClick={() => {
                    setCheer((n) => n + 1);
                    setOffset(
                      offset + PAGE < results.length ? offset + PAGE : 0,
                    );
                  }}
                >
                  {t('다른 곳도 꺼내 주세요')}
                </button>
              )}
              <button type="button" className={styles.quiet} onClick={restart}>
                {t('다시 고를게요')}
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

// 고른 답이 캐릭터의 주머니로 날아 들어간다. 장식이라 실패해도 흐름에는 영향이 없다.
function fly(from: HTMLElement, to: HTMLElement | null) {
  if (!to || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return;
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  const ghost = from.cloneNode(true) as HTMLElement;
  ghost.setAttribute('aria-hidden', 'true');
  ghost.tabIndex = -1;
  Object.assign(ghost.style, {
    position: 'fixed',
    left: `${a.left}px`,
    top: `${a.top}px`,
    width: `${a.width}px`,
    height: `${a.height}px`,
    margin: '0',
    zIndex: '30',
    animation: 'none',
    pointerEvents: 'none',
  });
  document.body.append(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height * 0.14 - (a.top + a.height / 2);
  ghost
    .animate(
      [
        { transform: 'none', opacity: 1 },
        {
          transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 90}px) scale(0.7) rotate(-8deg)`,
          opacity: 1,
          offset: 0.55,
        },
        {
          transform: `translate(${dx}px, ${dy}px) scale(0.08) rotate(20deg)`,
          opacity: 0.6,
        },
      ],
      { duration: 460, easing: 'cubic-bezier(0.4, 0, 0.7, 1)' },
    )
    .finished.finally(() => ghost.remove());
}
