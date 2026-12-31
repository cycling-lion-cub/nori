import { hopPose } from '@/features/companion/motion';
import type { Pose } from '../pose';
import type { CharacterMood } from '../types';

// 고양이만의 몸짓. 화면을 만지지 않아 테스트할 수 있다.
export type CatBody = {
  // 귀를 옆으로 눕힌 각도와 뒤로 접은 각도
  earL: number;
  earR: number;
  foldL: number;
  foldR: number;
  // 꼬리를 세운 정도(0은 바닥에 눕힘, 1은 곧게 세움)와 앞으로 감은 정도
  raise: number;
  curl: number;
  sway: number;
  pupil: number;
};

const wave = (time: number, period: number) =>
  Math.sin((time / period) * Math.PI * 2);
const bump = (time: number, from: number, length: number) => {
  const t = (time - from) / length;
  return t > 0 && t < 1 ? Math.sin(t * Math.PI) : 0;
};

// 귀가 한 번씩 파르르 떨린다.
const flick = (time: number, from: number) =>
  bump(time, from, 0.34) * Math.sin((time - from) * 34);

const REST: CatBody = {
  earL: 0,
  earR: 0,
  foldL: 0,
  foldR: 0,
  raise: 0.45,
  curl: 0,
  sway: 0.16,
  pupil: 1,
};

// 귀와 꼬리의 뜻은 Cats Protection의 안내를 따랐다. 꼬리를 세우면 반가움, 처진 귀는 시무룩함이다.
export function bodyOf(mood: CharacterMood, time: number): CatBody {
  const beat = time % 9;
  const twitch = {
    earL: 0.22 * flick(beat, 3.1),
    earR: 0.22 * flick(beat, 6.8),
  };
  switch (mood) {
    case 'idle':
      return { ...REST, ...twitch };
    case 'hop':
      return { ...REST, raise: 0.8, sway: 0.1, foldL: 0.16, foldR: 0.16 };
    case 'wonder':
      return { ...REST, ...twitch, raise: 0.7, earL: -0.12, pupil: 1.32 };
    case 'hello':
      return { ...REST, raise: 1, sway: 0.13, pupil: 1.15 };
    case 'think':
      return {
        ...REST,
        raise: 0.55,
        sway: 0.24,
        earR: 0.3 + 0.12 * wave(time, 2.2),
        foldR: 0.2,
      };
    case 'search':
      return {
        ...REST,
        raise: 0.75,
        sway: 0.2,
        earL: -0.08,
        earR: -0.08,
        pupil: 1.25,
      };
    case 'happy':
      return { ...REST, raise: 1, sway: 0.2, foldL: -0.08, foldR: -0.08 };
    case 'sad':
      return {
        ...REST,
        raise: 0,
        curl: 0.8,
        sway: 0.03,
        earL: 0.4,
        earR: 0.4,
        foldL: 0.3,
        foldR: 0.3,
        pupil: 1.2,
      };
    case 'sleep':
      return {
        ...REST,
        raise: 0,
        curl: 1,
        sway: 0.03,
        earL: 0.26 + 0.12 * flick(beat, 5),
        earR: 0.26,
        foldL: 0.14,
        foldR: 0.14,
      };
  }
}

const LINKS = 8;
const LINK = 0.13;

// 꼬리의 마디. 뿌리에서 끝으로 갈수록 늦게 따라와 물결친다. 점 아홉 개를 이어 적는다.
export function tailOf(body: CatBody, time: number, drag: number): number[] {
  let x = -0.68;
  let y = -0.84;
  let z = -0.3 + 0.2 * body.curl;
  const points = [x, y, z];
  for (let i = 0; i < LINKS; i += 1) {
    const along = i / (LINKS - 1);
    // 180도는 왼쪽, 90도는 위. 옆으로 나왔다가 서고, 끝은 다시 바깥으로 말린다.
    const t = Math.min(
      1,
      Math.max(0, (along - 0.05) / (0.95 - 0.15 * body.raise)),
    );
    const up = t * t * (3 - 2 * t);
    const hook = Math.max(0, along - 0.6) * 1.9 * body.raise;
    const bend = 3.2 - up * (1.65 + 0.2 * body.raise) + hook;
    const lift = Math.min(1, body.raise / 0.35);
    const sway =
      body.sway * (0.35 + along * 1.5) * wave(time - along * 0.42, 2.4);
    const angle =
      3.14 + (bend - 3.14) * lift + sway + drag * (0.3 + along * 0.9);
    // 앞으로 감으면 몸 앞쪽으로 돌아 나온다.
    const round = body.curl * along * 2.5;
    x += LINK * Math.cos(angle) * Math.cos(round) * (1 - 0.15 * body.curl);
    z += LINK * (Math.sin(round) + 0.2 * (1 - body.curl));
    y = Math.max(-0.9, y + LINK * Math.sin(angle));
    points.push(x, y, z);
  }
  return points;
}

// 어깨에서 본 앞발의 자리. 내리면 바닥을 짚고, 들면 얼굴 옆으로 온다.
export function pawOf(
  side: number,
  angle: number,
  reach: number,
): [number, number, number] {
  const up = Math.min(Math.max((angle + 0.75) / 1.7, 0), 1.15);
  const turn = up * 2.05;
  const long = 0.47 + 0.35 * up;
  const at = [
    0.35 + long * Math.sin(turn),
    -0.42 - long * Math.cos(turn),
    0.5 + 0.22 * up,
  ] as const;
  const front = [0.6, -0.08, 0.98] as const;
  return [
    side * (at[0] + (front[0] - at[0]) * reach),
    at[1] + (front[1] - at[1]) * reach,
    at[2] + (front[2] - at[2]) * reach,
  ];
}

// 원래 고양이처럼 눈을 천천히 깜빡인다. 믿는 상대에게 하는 고양이 인사다.
export function slowBlink(time: number): number {
  const at = time % 8.2;
  const shut = (from: number, length: number) => {
    const t = (at - from) / length;
    if (t <= 0 || t >= 1) return 0;
    // 반쯤 감긴 눈은 노려보는 것 같다. 빨리 감고 감은 채로 머문다.
    return Math.min(1, (Math.sin(t * Math.PI) * length) / 0.13);
  };
  return 1 - Math.max(shut(2.2, 0.2), shut(5.4, 0.85));
}

// 가만히 두면 가끔 하품한다. 0~1
export const yawning = (time: number) => {
  const t = ((time % 19) - 12) / 1.9;
  return t > 0 && t < 1 ? Math.min(1, Math.sin(t * Math.PI) * 1.35) : 0;
};

// 볼 것이 없을 때 여기저기 둘러본다.
export function wander(time: number): { x: number; y: number } {
  const step = Math.floor(time / 1.9);
  const at = (n: number) => {
    const s = Math.sin(n * 12.9898) * 43758.5453;
    return s - Math.floor(s);
  };
  if (at(step + 7) < 0.35) return { x: 0, y: 0 };
  return { x: at(step) * 1.5 - 0.75, y: at(step + 31) * 0.9 - 0.35 };
}

// 쓰다듬으면 눈을 감고 귀를 살짝 젖히며 고개를 기댄다.
export function petted(pose: Pose, amount: number): Pose {
  // 반쯤 감은 눈은 노려보는 것 같아서 빨리 지나간다.
  const shut = Math.min(1, Math.max(0, (amount - 0.35) * 6));
  return {
    ...pose,
    open: pose.open * (1 - shut),
    arc: pose.arc + (1 - pose.arc) * amount,
    smile: pose.smile + (1 - pose.smile) * amount,
    roll: pose.roll + 0.1 * amount,
    pitch: pose.pitch - 0.1 * amount,
  };
}

export function spring(progress: number, height: number) {
  const { lift, stretch } = hopPose(progress);
  return { lift: lift * height, tall: stretch };
}

// 콩, 콩 두 번 튀는 박자. from부터 시작한다.
function twice(time: number, from: number, height: number) {
  const first = (time - from) / 0.5;
  const second = (time - from - 0.5) / 0.42;
  if (first > 0 && first < 1) return spring(first, height);
  if (second > 0 && second < 1) return spring(second, height * 0.6);
  return { lift: 0, tall: 1 };
}

// 복주머니보다 더 발랄하게: 가만히 있어도 통통거리고, 뛸 때는 높이 뛰며 몸을 비튼다.
export function lively(pose: Pose, mood: CharacterMood, time: number): Pose {
  switch (mood) {
    case 'idle': {
      const hop = twice(time % 4.2, 2.6, 0.34);
      const side = Math.floor(time / 4.2) % 2 ? 1 : -1;
      return {
        ...pose,
        lift: hop.lift,
        tall: pose.tall * hop.tall * (1 + 0.022 * wave(time, 0.9)),
        roll: pose.roll + 0.03 * wave(time, 1.8) + side * 0.4 * hop.lift,
        armL: pose.armL + 1.6 * hop.lift,
        armR: pose.armR + 1.6 * hop.lift,
      };
    }
    case 'hop': {
      const hop = spring((time % 0.62) / 0.62, 0.48);
      const side = Math.floor(time / 0.62) % 2 ? 1 : -1;
      return {
        ...pose,
        ...hop,
        roll: side * 0.32 * hop.lift,
        yaw: side * 0.5 * hop.lift,
        armL: -0.6 + 2 * hop.lift,
        armR: -0.6 + 2 * hop.lift,
      };
    }
    case 'happy': {
      const hop = spring((time % 0.52) / 0.52, 0.4);
      return { ...pose, ...hop, roll: 0.14 * wave(time, 1.04) };
    }
    case 'hello': {
      const hop = twice(time % 2.6, 0.05, 0.3);
      return {
        ...pose,
        lift: hop.lift,
        tall: pose.tall * hop.tall,
        roll: pose.roll + 0.05 * wave(time, 0.5),
      };
    }
    case 'wonder': {
      const hop = twice(time % 4.4, 2, 0.16);
      return { ...pose, lift: hop.lift, tall: pose.tall * hop.tall };
    }
    default:
      return pose;
  }
}
