import { turnOf, prepare, type Moment, type Painter } from '../painter';
import type { Pose } from '../pose';
import {
  bodyOf,
  pawOf,
  petted,
  slowBlink,
  tailOf,
  yawning,
  type CatBody,
} from './motion';
import { CAT_FRAGMENT } from './shader';

const NAMES = [
  'uPixel',
  'uTurn',
  'uHead',
  'uTall',
  'uLift',
  'uLean',
  'uSwing',
  'uHandL',
  'uHandR',
  'uTail',
  'uEarL',
  'uEarR',
  'uPoke',
  'uGlass',
  'uLook',
  'uPupil',
  'uOpen',
  'uArc',
  'uSmile',
  'uMouth',
  'uWorry',
] as const;

const part = (pose: Pose, amount: number): Pose => ({
  ...pose,
  yaw: pose.yaw * amount,
  pitch: pose.pitch * amount,
  roll: pose.roll * amount,
});

export function createCatPainter(canvas: HTMLCanvasElement): Painter | null {
  const base = prepare(canvas, CAT_FRAGMENT, NAMES);
  if (!base) return null;
  const { gl, at } = base;
  let body: CatBody | null = null;
  // 뛰고 내려앉을 때 귀와 고개가 한 박자 늦게 따라온다.
  const flop = { lift: 0, speed: 0, x: 0, v: 0 };

  return {
    resize: base.resize,
    dispose: base.dispose,
    paint(given: Pose, look, swing, now: Moment) {
      const { time, still, mood, pet, poke } = now;
      const goal = bodyOf(mood, still ? 0 : now.since);
      const ease = still || !body ? 1 : 1 - Math.exp(-9 * now.gap);
      const next = { ...goal };
      if (body)
        for (const key of Object.keys(goal) as (keyof CatBody)[])
          next[key] = body[key] + (goal[key] - body[key]) * ease;
      body = next;

      let pose = petted(given, pet);
      const lids = still ? 1 : slowBlink(time);
      const yawn =
        still || mood !== 'idle' ? 0 : yawning(now.since) * (1 - pet);
      pose = {
        ...pose,
        open: pose.open * lids * (1 - yawn),
        mouth: pose.mouth + 1.5 * yawn,
        smile: pose.smile * (1 - yawn),
        pitch: pose.pitch - 0.16 * yawn,
        // 쓰다듬으면 그르렁거린다.
        tall: pose.tall * (1 + 0.005 * pet * Math.sin(time * 75)),
      };
      if (!still) {
        const speed = (pose.lift - flop.lift) / now.gap;
        flop.v += (speed - flop.speed) * 1.5;
        flop.v += (-210 * flop.x - 8.5 * flop.v) * now.gap;
        flop.x = Math.max(-0.5, Math.min(0.5, flop.x + flop.v * now.gap));
        flop.lift = pose.lift;
        flop.speed = speed;
        pose = { ...pose, pitch: pose.pitch + flop.x * 0.3 };
      }
      // 고개가 먼저 많이 돌고 몸은 조금만 따라간다.
      const sag = 0.55 * pet + 0.5 * yawn + 0.9 * flop.x;
      const raise = Math.max(
        0,
        Math.min(1, body.raise + pet * 0.5 - flop.x * 0.6),
      );

      gl.uniform1f(at.uPixel, 3.6 / canvas.width);
      gl.uniformMatrix3fv(at.uTurn, false, turnOf(part(pose, 0.34)));
      gl.uniformMatrix3fv(at.uHead, false, turnOf(part(pose, 0.8)));
      gl.uniform1f(at.uTall, pose.tall);
      gl.uniform1f(at.uLift, pose.lift);
      gl.uniform1f(at.uLean, swing[0] * 0.1);
      gl.uniform2f(at.uSwing, swing[0], swing[1]);
      gl.uniform3f(at.uHandL, ...pawOf(-1, pose.armL, 0));
      gl.uniform3f(at.uHandR, ...pawOf(1, pose.armR, pose.reach));
      gl.uniform3fv(
        at.uTail,
        tailOf({ ...body, raise }, still ? 0 : time, swing[0] * 0.5),
      );
      gl.uniform2f(at.uEarL, body.earL + sag * 0.5, body.foldL + sag * 0.4);
      gl.uniform2f(at.uEarR, body.earR + sag * 0.5, body.foldR + sag * 0.4);
      gl.uniform3f(at.uPoke, poke.x, poke.y, poke.depth);
      gl.uniform1f(at.uGlass, pose.glass);
      gl.uniform2f(at.uLook, look[0], look[1]);
      gl.uniform1f(at.uPupil, body.pupil + 0.12 * now.close);
      gl.uniform1f(at.uOpen, pose.open);
      gl.uniform1f(at.uArc, pose.arc);
      gl.uniform1f(at.uSmile, pose.smile);
      gl.uniform1f(at.uMouth, pose.mouth);
      gl.uniform1f(at.uWorry, pose.worry);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
