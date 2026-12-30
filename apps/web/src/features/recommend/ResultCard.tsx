import { HeartIcon } from '@/components/icons';
import { useT } from '@/lib/i18n/client';
import { TasteArt } from './TasteArt';
import { NEED_REASON, REGIONS, TASTES } from './questions';
import type { Recommendation } from './recommend';
import * as styles from './ResultCard.css';

type Badge = 'best' | 'good' | 'new';
const BADGES: Record<Badge, string> = {
  best: '가장 잘 맞아요',
  good: '이곳도 좋아요',
  new: '새로 골랐어요',
};

// 왜 골랐는지를 이름보다 먼저 보여 준다. 조건을 지키는 까닭은 고른 것만 적는다.
export function ResultCard({
  pick,
  lead,
  badge,
  liked,
  onLike,
  onSwap,
}: {
  pick: Recommendation;
  // 맨 앞의 큰 카드
  lead: boolean;
  badge: Badge;
  liked: boolean;
  onLike: () => void;
  onSwap: () => void;
}) {
  const t = useT();
  const { place } = pick;
  const region = REGIONS.find((option) => option.value === place.region)!;
  const taste = TASTES[place.kind].find((o) => o.value === place.taste)!;
  const reasons = [
    ...(pick.tasteMatch ? [t(taste.label)] : []),
    ...(pick.likedBefore ? [t('좋아한 곳과 비슷해요')] : []),
    ...pick.needs.map((need) => t(NEED_REASON[need])),
  ];
  const name = place.name[t.lang];

  return (
    <li className={`${styles.card} ${lead ? styles.lead : ''}`}>
      <div className={`${styles.picture} ${styles.tones[place.taste]}`}>
        <span className={styles.art}>
          <TasteArt taste={place.taste} />
        </span>
        <span
          className={`${styles.badge} ${badge === 'best' ? styles.bestBadge : ''}`}
        >
          {t(BADGES[badge])}
        </span>
        <span className={styles.sample}>{t('샘플')}</span>
      </div>
      <div className={styles.body}>
        <p className={styles.place}>
          {t(region.label)} · {place.area[t.lang]}
          {pick.elsewhere && ` · ${t('다른 지역')}`}
        </p>
        <h2 className={styles.name}>{name}</h2>
        <p className={styles.blurb}>{place.blurb[t.lang]}</p>
        {reasons.length > 0 && (
          <ul className={styles.reasons} aria-label={t('고른 까닭')}>
            {reasons.map((reason) => (
              <li key={reason} className={styles.reason}>
                {reason}
              </li>
            ))}
          </ul>
        )}
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.like}
            aria-pressed={liked}
            aria-label={t('{name} 좋아요', { name })}
            onClick={onLike}
          >
            <HeartIcon filled={liked} />
            {t('좋아요#pick')}
          </button>
          <button
            type="button"
            className={styles.swap}
            aria-label={t('{name} 말고 다른 곳', { name })}
            onClick={onSwap}
          >
            {t('다른 곳 볼래요')}
          </button>
        </div>
      </div>
    </li>
  );
}
