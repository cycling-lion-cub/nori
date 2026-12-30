'use client';

import { useEffect, useRef } from 'react';
import { Buddy, type Mood } from '@/features/companion/Buddy';
import { useLook } from '@/features/companion/use-look';
import * as styles from './Character.css';
import { createPainter } from './painter';
import { blink, follow, poseOf } from './pose';
import type { CharacterMood, CharacterProps } from './types';

// 3D를 쓸 수 없을 때 보여 줄 평면 그림의 표정
const FLAT: Record<CharacterMood, Mood> = {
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

const MAX_PIXELS = 576;
const MIN_PIXELS = 192;
// 초당 40번보다 느리면 그림을 거칠게 바꿔 부드러움을 지킨다.
const SLOW_SECONDS = 0.025;
const clamp = (value: number, limit: number) =>
  Math.max(-limit, Math.min(limit, value));

// 우리 캐릭터(시안): 색동 띠를 두르고 노리개를 단 복주머니.
// 다른 화면은 이 컴포넌트만 부른다. 쓰는 법은 docs/05_enhancement/CHARACTER.md에 있다.
export function Character({
  mood = 'idle',
  look = 'pointer',
  size,
  className,
}: CharacterProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<HTMLSpanElement>(null);
  useLook(rootRef);
  // 그리는 반복은 한 번만 켜고, 바뀐 값은 여기서 읽는다.
  const wanted = useRef({ mood, look });
  const redraw = useRef<(() => void) | null>(null);

  useEffect(() => {
    wanted.current = { mood, look };
    redraw.current?.();
  }, [mood, look]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let painter = createPainter(canvas);
    if (!painter) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let visible = true;
    let last = 0;
    let playing = wanted.current.mood;
    let since = 0;
    let pose = poseOf(playing, 0);
    let pixels = 0;
    let limit = MAX_PIXELS;
    let slow = 0;
    let ticked = 0;
    const pointer = { x: 0, y: 0, seen: false };
    const gaze = { x: 0, y: 0 };
    // 노리개는 몸이 움직인 만큼 뒤처져 흔들린다.
    const swing = { x: 0, y: 0, vx: 0, vy: 0 };
    const body = { x: 0, y: 0, vx: 0, vy: 0, known: false };

    const draw = (time: number) => {
      if (!painter) return;
      const box = canvas.getBoundingClientRect();
      if (!box.width) return;
      const gap = last ? Math.min(time - last, 0.05) : 0.016;
      last = time;
      const now = wanted.current;
      if (now.mood !== playing) {
        playing = now.mood;
        since = time;
      }
      const goal = poseOf(playing, reduced.matches ? 0.8 : time - since);
      pose = reduced.matches ? goal : follow(pose, goal, gap);

      // 커질 때만 다시 잡는다. 늘었다 줄 때마다 바꾸면 깜빡인다.
      const sharp = Math.min(Math.max(window.devicePixelRatio, 1.5), 2);
      const need = Math.min(limit, Math.ceil((box.width * sharp) / 48) * 48);
      if (need > pixels) {
        pixels = need;
        painter.resize(pixels);
      }

      let to = { x: pose.gazeX, y: pose.gazeY };
      if (now.look !== 'pointer') {
        to = {
          x: to.x + clamp(now.look.x, 1) * pose.free,
          y: to.y - clamp(now.look.y, 1) * pose.free,
        };
      } else if (pointer.seen && !reduced.matches) {
        const dx = pointer.x - (box.left + box.width / 2);
        const dy = pointer.y - (box.top + box.height * 0.6);
        const far = Math.max(Math.hypot(dx, dy), 1);
        const reach = Math.min(far / (box.width * 0.6), 1) * pose.free;
        to = { x: to.x + (dx / far) * reach, y: to.y - (dy / far) * reach };
      }
      const ease = reduced.matches ? 1 : 1 - Math.exp(-11 * gap);
      gaze.x += (to.x - gaze.x) * ease;
      gaze.y += (to.y - gaze.y) * ease;

      if (!reduced.matches) {
        const x = box.left + box.width / 2;
        const y = box.top - (pose.lift * box.height) / 3.6;
        const vx = body.known ? (x - body.x) / box.width / gap : 0;
        const vy = body.known ? (y - body.y) / box.width / gap : 0;
        const push = clamp(vx - body.vx, 6) * 2.4;
        const bump = clamp(vy - body.vy, 6) * 1.6;
        Object.assign(body, { x, y, vx, vy, known: true });
        swing.vx += (-52 * swing.x - 5 * swing.vx) * gap - push * 0.5;
        swing.vy += (-46 * swing.y - 5 * swing.vy) * gap + bump * 0.4;
        swing.x = clamp(swing.x + swing.vx * gap, 0.7);
        swing.y = clamp(swing.y + swing.vy * gap, 0.45);
      }

      const lids = reduced.matches ? 1 : blink(time);
      painter.paint(
        {
          ...pose,
          // 눈만이 아니라 고개도 조금 따라간다.
          yaw: pose.yaw + gaze.x * 0.27,
          pitch: pose.pitch - gaze.y * 0.13,
          open: pose.open * lids,
          // 깜빡일 때는 감은 눈을 납작하게 그린다.
          arc: pose.open > 0.5 ? -0.3 : pose.arc,
        },
        [gaze.x, gaze.y],
        [swing.x - pose.roll * 0.7, swing.y],
      );
      canvas.dataset.ready = 'true';
    };

    const run = (ms: number) => {
      frame = requestAnimationFrame(run);
      const time = ms / 1000;
      // 탭을 바꾸는 등으로 한 번 크게 쉰 것은 세지 않는다.
      const beat = time - ticked;
      ticked = time;
      if (beat < 0.2) slow = Math.max(0, slow + (beat > SLOW_SECONDS ? 1 : -1));
      if (slow > 40 && pixels > MIN_PIXELS && painter) {
        slow = 0;
        limit = Math.max(MIN_PIXELS, Math.round(pixels * 0.72));
        pixels = limit;
        painter.resize(pixels);
      }
      // 가만히 있을 때는 초당 30번이면 충분하다.
      const calm = playing === 'idle' || playing === 'sleep';
      if (calm && wanted.current.mood === playing && time - last < 0.03) return;
      draw(time);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (!visible || !painter) return;
      if (reduced.matches)
        frame = requestAnimationFrame((ms) => draw(ms / 1000));
      else frame = requestAnimationFrame(run);
    };
    redraw.current = () => {
      if (reduced.matches) start();
    };

    const onPointer = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.seen = true;
    };
    const onLost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(frame);
      painter = null;
      // 평면 그림으로 돌아간다.
      delete canvas.dataset.ready;
    };
    const onRestored = () => {
      painter = createPainter(canvas);
      pixels = 0;
      start();
    };
    // 보이지 않을 때는 그리지 않는다.
    const watcher = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      last = 0;
      body.known = false;
      start();
    });
    watcher.observe(canvas);
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('pointerdown', onPointer, { passive: true });
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);
    reduced.addEventListener('change', start);
    return () => {
      cancelAnimationFrame(frame);
      redraw.current = null;
      watcher.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onPointer);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      reduced.removeEventListener('change', start);
      painter?.dispose();
    };
  }, []);

  return (
    <span
      ref={rootRef}
      className={[styles.root, className].filter(Boolean).join(' ')}
      style={{ width: size ?? '100%' }}
      aria-hidden
    >
      <canvas ref={canvasRef} className={styles.canvas} />
      <span className={styles.flat}>
        <Buddy mood={FLAT[mood]} />
      </span>
    </span>
  );
}
