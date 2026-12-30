import { useEffect, type RefObject } from 'react';

// 상자 안 캐릭터의 눈동자가 마우스 쪽을 보게 한다.
export function useLook(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const look = (event: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height * 0.6);
      const far = Math.max(Math.hypot(dx, dy), 1);
      const reach = Math.min(far / 40, 4);
      el.style.setProperty('--look-x', `${(dx / far) * reach}px`);
      el.style.setProperty('--look-y', `${(dy / far) * reach}px`);
    };
    window.addEventListener('pointermove', look, { passive: true });
    return () => window.removeEventListener('pointermove', look);
  }, [ref]);
}
