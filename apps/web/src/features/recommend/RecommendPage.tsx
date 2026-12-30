'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeftIcon } from '@/components/icons';
import type { T } from '@/lib/i18n/core';
import { useT } from '@/lib/i18n/client';
import { ResultCard } from './ResultCard';
import { RecommendGuide, type GuideMood } from './RecommendGuide';
import { flyInto } from './fly-into';
import { RegionArt, TasteArt, TasteArtDefs } from './TasteArt';
import { EMPTY_MEMORY, clearMemory, readMemory, writeMemory } from './memory';
import { LINES, NEEDS, REGIONS, TASTES } from './questions';
import { recommend, type Recommendation } from './recommend';
import { SAMPLE_PLACES } from './sample-places';
import type { Answers, Memory, Need, RecommendKind } from './types';
import * as styles from './RecommendPage.css';

const HELLO_MS = 1700;
const THINK_MS = 700;
const STEPS = ['region', 'taste', 'needs'] as const;
type Step = (typeof STEPS)[number];
type Phase = 'hello' | 'again' | Step | 'think' | 'result';

const EMPTY_ANSWERS: Answers = { region: null, taste: null, needs: [] };

const regionLabel = (t: T, answers: Answers) =>
  t(REGIONS.find((o) => o.value === answers.region)?.label ?? '한국 어디든');

// 캐릭터가 등장해 세 가지만 묻고 세 곳을 뽑아 준다. 다시 오면 지난번 취향으로 바로 뽑을 수 있다.
export function RecommendPage({ kind }: { kind: RecommendKind }) {
  const t = useT();
  const lines = LINES[kind];
  const [phase, setPhase] = useState<Phase>('hello');
  const [answers, setAnswers] = useState<Answers>(EMPTY_ANSWERS);
  // localStorage는 브라우저에만 있어서 인사가 끝날 때 읽는다.
  const [memory, setMemory] = useState<Memory>(EMPTY_MEMORY);
  const [results, setResults] = useState<Recommendation[]>([]);
  // 이번에 이미 보여 준 곳. "별로예요"로 바꿀 때 다시 나오지 않게 한다.
  const [shown, setShown] = useState<string[]>([]);
  const [reaction, setReaction] = useState<
    'liked' | 'swapped' | 'empty' | null
  >(null);
  // 방금 바꿔 넣은 곳
  const [swappedIn, setSwappedIn] = useState<string | null>(null);
  const guideRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // 다른 탭에 다녀와도 화면의 상태가 남는다(Next.js가 화면을 숨겨 둔다). 다시 오면 인사부터 하게 한다.
  useEffect(
    () => () => {
      setPhase('hello');
      setAnswers(EMPTY_ANSWERS);
    },
    [],
  );

  const start = () => {
    const saved = readMemory();
    setMemory(saved);
    setPhase(saved.answers[kind] ? 'again' : 'region');
  };

  useEffect(() => {
    if (phase !== 'hello') return;
    const timer = window.setTimeout(() => {
      const saved = readMemory();
      setMemory(saved);
      setPhase(saved.answers[kind] ? 'again' : 'region');
    }, HELLO_MS);
    return () => window.clearTimeout(timer);
  }, [phase, kind]);

  useEffect(() => {
    if (phase !== 'think') return;
    const timer = window.setTimeout(() => setPhase('result'), THINK_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  // 누른 버튼이 사라지므로 새 질문으로 초점을 옮긴다. 화면 낭독기도 질문을 읽는다.
  useEffect(() => {
    if (phase !== 'hello' && phase !== 'think') {
      headingRef.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    }
  }, [phase]);

  const remember = (next: Memory) => {
    setMemory(next);
    writeMemory(next);
  };

  const show = (final: Answers) => {
    const next = { ...memory, answers: { ...memory.answers, [kind]: final } };
    const picks = recommend(SAMPLE_PLACES, kind, final, next);
    remember(next);
    setAnswers(final);
    setResults(picks);
    setShown(picks.map((pick) => pick.place.id));
    setSwappedIn(null);
    setReaction(null);
    setPhase('think');
  };

  const restart = () => {
    setAnswers(EMPTY_ANSWERS);
    setPhase('region');
  };

  const like = (id: string) => {
    const on = !memory.liked.includes(id);
    remember({
      ...memory,
      liked: on
        ? [...memory.liked, id]
        : memory.liked.filter((value) => value !== id),
    });
    setReaction(on ? 'liked' : null);
  };

  // 마음에 들지 않는 카드만 다음 후보로 바꾼다.
  const swap = (id: string) => {
    const next = {
      ...memory,
      liked: memory.liked.filter((value) => value !== id),
      disliked: [...memory.disliked.filter((value) => value !== id), id],
    };
    const [other] = recommend(SAMPLE_PLACES, kind, answers, next, {
      exclude: shown,
      count: 1,
    });
    remember(next);
    if (other) setShown([...shown, other.place.id]);
    setResults(
      results.flatMap((pick) =>
        pick.place.id !== id ? [pick] : other ? [other] : [],
      ),
    );
    setSwappedIn(other?.place.id ?? null);
    setReaction(other ? 'swapped' : 'empty');
  };

  const forget = () => {
    clearMemory();
    setMemory(EMPTY_MEMORY);
    restart();
  };

  // 지역과 취향이 모두 맞을 때만 "가장 잘 맞아요"라고 말한다.
  const fits = (pick: Recommendation) =>
    !pick.elsewhere && (answers.taste === null || pick.tasteMatch);
  const near = results.filter((pick) => !pick.elsewhere).length;
  const resultLine = () => {
    if (reaction === 'liked') return t('좋아요! 이런 취향, 기억해 둘게요.');
    if (reaction === 'swapped') return t('그럼 이런 곳은 어때요?');
    if (reaction === 'empty') return t('보여 드릴 곳을 다 보여 드렸어요.');
    if (results.length === 0) return t('조건에 맞는 곳을 못 찾았어요.');
    if (near < results.length) {
      return near === 0
        ? t('{region}에는 맞는 곳이 없어서 다른 지역에서 골랐어요.', {
            region: regionLabel(t, answers),
          })
        : t('{region}에 맞는 곳이 적어서 다른 지역도 같이 골랐어요.', {
            region: regionLabel(t, answers),
          });
    }
    if (!results.some(fits)) {
      return t('딱 맞는 곳은 없어서 {region}의 다른 곳을 골랐어요.', {
        region: regionLabel(t, answers),
      });
    }
    return t('딱 {n}곳만 골랐어요. 어때요?', { n: results.length });
  };

  const speech =
    phase === 'hello'
      ? t(lines.hello)
      : phase === 'again'
        ? t('또 만났네요! 지난번처럼 골라 드릴까요?')
        : phase === 'think'
          ? t('주머니에서 꺼내는 중이에요…')
          : phase === 'result'
            ? resultLine()
            : t(lines[phase]);

  const mood: GuideMood =
    phase === 'hello' || phase === 'think'
      ? phase
      : phase === 'result'
        ? results.length === 0 || reaction === 'empty'
          ? 'sorry'
          : reaction === 'swapped'
            ? 'think'
            : 'happy'
        : 'ask';

  const stepIndex = STEPS.indexOf(phase as Step);
  const centered = phase === 'hello' || phase === 'think';

  return (
    <main
      className={`${styles.page} ${styles.themes[kind]}`}
      data-companion-stage
    >
      <TasteArtDefs />
      <div className={styles.light} aria-hidden />
      <div
        className={[
          styles.inner,
          centered
            ? styles.centered
            : phase === 'result'
              ? styles.withResults
              : styles.asking,
        ].join(' ')}
      >
        <div className={styles.host}>
          <div ref={guideRef} className={styles.guide}>
            <RecommendGuide mood={mood} />
          </div>
          <h1
            key={speech}
            ref={headingRef}
            tabIndex={-1}
            className={`${styles.speech} ${phase === 'hello' ? styles.late : ''}`}
            aria-live="polite"
          >
            {speech}
          </h1>
        </div>

        {phase === 'hello' && (
          <button type="button" className={styles.textButton} onClick={start}>
            {t('바로 시작하기')}
          </button>
        )}

        {phase === 'again' && (
          <div className={styles.panel}>
            <ul className={styles.summary} aria-label={t('지난번에 고른 것')}>
              {summarize(t, kind, memory.answers[kind] ?? EMPTY_ANSWERS).map(
                (label) => (
                  <li key={label} className={styles.tag}>
                    {label}
                  </li>
                ),
              )}
            </ul>
            <div className={styles.row}>
              <button
                type="button"
                className={styles.primary}
                onClick={() => show(memory.answers[kind] ?? EMPTY_ANSWERS)}
              >
                {t('지난번처럼 바로 추천')}
              </button>
              <button
                type="button"
                className={styles.secondary}
                onClick={restart}
              >
                {t('새로 고를래요')}
              </button>
            </div>
            <button
              type="button"
              className={styles.textButton}
              onClick={forget}
            >
              {t('기억한 취향 지우기')}
            </button>
          </div>
        )}

        {stepIndex >= 0 && (
          <div key={phase} className={styles.panel}>
            <div className={styles.progressRow}>
              <button
                type="button"
                className={styles.back}
                onClick={() => setPhase(STEPS[stepIndex - 1] ?? 'region')}
                disabled={stepIndex === 0}
                aria-label={t('이전 질문')}
              >
                <ArrowLeftIcon />
              </button>
              <div className={styles.track} aria-hidden>
                <div
                  className={styles.bar}
                  style={{
                    width: `${((stepIndex + 1) / STEPS.length) * 100}%`,
                  }}
                />
              </div>
              <span className={styles.count}>
                {stepIndex + 1} / {STEPS.length}
              </span>
            </div>

            {phase === 'region' && (
              <>
                <div className={styles.options}>
                  {REGIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`${styles.option} ${styles.pictured}`}
                      onClick={(event) => {
                        flyInto(event.currentTarget, guideRef.current);
                        setAnswers({ ...answers, region: option.value });
                        setPhase('taste');
                      }}
                    >
                      <span className={styles.art}>
                        <RegionArt region={option.value} />
                      </span>
                      {t(option.label)}
                      <span className={styles.hint}>{t(option.hint)}</span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className={styles.textButton}
                  onClick={() => {
                    setAnswers({ ...answers, region: null });
                    setPhase('taste');
                  }}
                >
                  {t('어디든 좋아요')}
                </button>
              </>
            )}

            {phase === 'taste' && (
              <>
                <div className={styles.options}>
                  {TASTES[kind].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`${styles.option} ${styles.pictured}`}
                      onClick={(event) => {
                        flyInto(event.currentTarget, guideRef.current);
                        setAnswers({ ...answers, taste: option.value });
                        setPhase('needs');
                      }}
                    >
                      <span className={styles.art}>
                        <TasteArt taste={option.value} />
                      </span>
                      {t(option.label)}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className={styles.textButton}
                  onClick={() => {
                    setAnswers({ ...answers, taste: null });
                    setPhase('needs');
                  }}
                >
                  {t('다 좋아요')}
                </button>
              </>
            )}

            {phase === 'needs' && (
              <>
                <div className={styles.chips}>
                  {NEEDS[kind].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={styles.chip}
                      aria-pressed={answers.needs.includes(option.value)}
                      onClick={() =>
                        setAnswers({
                          ...answers,
                          needs: toggle(answers.needs, option.value),
                        })
                      }
                    >
                      {t(option.label)}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className={styles.primary}
                  onClick={() => show(answers)}
                >
                  {answers.needs.length > 0
                    ? t('이렇게 골라 주세요')
                    : t('없어요, 바로 보여 주세요')}
                </button>
              </>
            )}
          </div>
        )}

        {phase === 'result' && (
          <div className={styles.results}>
            <p className={styles.notice}>
              <strong>{t('샘플')}</strong>{' '}
              {t('화면을 보여 드리려고 지어낸 곳이에요. 실제 가게가 아니에요.')}
            </p>
            {results.length > 0 && (
              <ul className={styles.cards}>
                {results.map((pick, index) => (
                  <ResultCard
                    key={pick.place.id}
                    pick={pick}
                    lead={index === 0}
                    badge={
                      pick.place.id === swappedIn
                        ? 'new'
                        : index === 0 && fits(pick)
                          ? 'best'
                          : 'good'
                    }
                    liked={memory.liked.includes(pick.place.id)}
                    onLike={() => like(pick.place.id)}
                    onSwap={() => swap(pick.place.id)}
                  />
                ))}
              </ul>
            )}
            <div className={styles.row}>
              {answers.needs.length > 0 && (
                <button
                  type="button"
                  className={styles.secondary}
                  onClick={() => setPhase('needs')}
                >
                  {t('조건 바꾸기')}
                </button>
              )}
              <button
                type="button"
                className={styles.secondary}
                onClick={restart}
              >
                {t('처음부터 다시')}
              </button>
              <Link
                className={styles.secondary}
                href={
                  answers.region
                    ? `/events?region=${answers.region}`
                    : '/events'
                }
              >
                {answers.region
                  ? t('{region} 축제도 보기', {
                      region: regionLabel(t, answers),
                    })
                  : t('축제도 보기')}
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

const toggle = (needs: Need[], need: Need) =>
  needs.includes(need)
    ? needs.filter((value) => value !== need)
    : [...needs, need];

const summarize = (t: T, kind: RecommendKind, answers: Answers) => [
  regionLabel(t, answers),
  t(TASTES[kind].find((o) => o.value === answers.taste)?.label ?? '다 좋아요'),
  ...NEEDS[kind]
    .filter((option) => answers.needs.includes(option.value))
    .map((option) => t(option.label)),
];
