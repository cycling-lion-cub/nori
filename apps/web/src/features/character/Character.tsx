'use client';

import { useRef } from 'react';
import { Buddy, type Mood } from '@/features/companion/Buddy';
import { useLook } from '@/features/companion/use-look';
import type { CharacterMood, CharacterProps } from './types';

const DRAWN: Record<CharacterMood, Mood> = {
  idle: 'calm',
  hop: 'happy',
  wonder: 'curious',
  hello: 'happy',
  think: 'curious',
  search: 'search',
  happy: 'happy',
  sad: 'sleepy',
  sleep: 'sleepy',
};

// 우리 캐릭터(시안). 다른 화면은 이 컴포넌트만 부른다. 안의 그림은 입체로 바뀌지만 받는 값은 그대로 둔다.
export function Character({ mood = 'idle', size, className }: CharacterProps) {
  const ref = useRef<HTMLDivElement>(null);
  useLook(ref);
  return (
    <div ref={ref} className={className} style={{ width: size ?? '100%' }}>
      <Buddy mood={DRAWN[mood]} />
    </div>
  );
}
