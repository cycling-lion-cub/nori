import { Character } from '@/features/character/Character';
import type { CharacterMood } from '@/features/character/types';
import * as styles from './RecommendGuide.css';

// 캐릭터가 지금 하는 일. 캐릭터를 바꾸면 이 파일만 고친다.
export type GuideMood = 'hello' | 'ask' | 'think' | 'happy' | 'sorry';

const MOODS: Record<GuideMood, CharacterMood> = {
  hello: 'hello',
  ask: 'wonder',
  think: 'search',
  happy: 'happy',
  sorry: 'sad',
};

// 너비는 부모를 따른다. 뜻은 말풍선의 글이 전하므로 그림은 화면 낭독기에서 숨긴다.
export function RecommendGuide({ mood }: { mood: GuideMood }) {
  return (
    <div className={styles.stage} aria-hidden>
      <div className={styles.halo} />
      {/* key를 주지 않는다. 다시 만들면 3D가 준비되는 동안 캐릭터가 사라진다. */}
      <div className={`${styles.body} ${styles.moods[mood]}`}>
        <Character mood={MOODS[mood]} />
      </div>
      <div className={styles.shadow} />
    </div>
  );
}
