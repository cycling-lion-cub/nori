import { describe, expect, it } from 'vitest';
import {
  hopPath,
  hopPose,
  pickSpot,
  standingPoints,
} from '@/features/companion/motion';

describe('캐릭터의 움직임', () => {
  it('제 모양으로 시작하고 끝나며 가운데에서 가장 높다', () => {
    expect(hopPose(0)).toEqual({ travel: 0, lift: 0, stretch: 1 });
    expect(hopPose(1)).toEqual({ travel: 1, lift: 0, stretch: 1 });
    expect(hopPose(0.49).lift).toBeCloseTo(1);
  });

  it('모양이 갑자기 튀지 않는다', () => {
    for (let p = 0; p < 1; p += 0.005) {
      const jump = hopPose(p + 0.005).stretch - hopPose(p).stretch;
      expect(Math.abs(jump)).toBeLessThan(0.05);
    }
  });

  it('먼 길은 나눠 뛰고 목적지에서 끝난다', () => {
    const path = hopPath({ x: 0, y: 0 }, { x: 300, y: 0 });
    expect(path).toHaveLength(3);
    expect(path.at(-1)).toEqual({ x: 300, y: 0 });
    expect(hopPath({ x: 0, y: 0 }, { x: 5, y: 0 })).toEqual([]);
  });

  it('가까워도 내용을 가리는 자리보다 빈자리를 고른다', () => {
    const busy = { x: 100, y: 100, cost: 3 };
    const free = { x: 500, y: 100, cost: 0 };
    expect(pickSpot([busy, free], { x: 100, y: 100 }, 0)).toBe(free);
    expect(pickSpot([], { x: 0, y: 0 }, 0)).toBeNull();
  });

  it('후보는 모두 화면 안에 있다', () => {
    for (const p of standingPoints({ width: 375, height: 700 }, 66, 210)) {
      expect(p.x).toBeGreaterThanOrEqual(33);
      expect(p.x).toBeLessThanOrEqual(342);
      expect(p.y).toBeLessThanOrEqual(700);
    }
  });
});
