'use client';

import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { useT } from '@/lib/i18n/client';
import * as styles from './Popover.css';
import { buttonPill } from './ui.css';

// 안내 상자와 화면 가장자리 사이에 남기는 여백
const SCREEN_MARGIN = 16;

const focusTrigger = (trigger: HTMLElement | null) =>
  trigger?.querySelector<HTMLElement>('button, a')?.focus();

type Props = {
  open: boolean;
  onClose: () => void;
  // 상자를 여는 버튼. 상자는 이 버튼 바로 아래에 뜬다.
  trigger: ReactNode;
  // 안내 문장
  children: ReactNode;
  // 닫기 앞에 놓는 행동(로그인 링크 등)
  action?: ReactNode | undefined;
  // 버튼의 어느 쪽 끝에 맞출지
  align?: 'start' | 'end' | undefined;
};

// 버튼 바로 아래에 떠 있는 안내. 화면을 막지 않으며 Esc·바깥 누르기·닫기로 닫는다.
export function Popover({
  open,
  onClose,
  trigger,
  children,
  action,
  align = 'start',
}: Props) {
  const t = useT();
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) onClose();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      // 상자 안에 있던 포커스가 사라지지 않게 연 버튼으로 돌려보낸다.
      if (boxRef.current?.contains(document.activeElement)) {
        focusTrigger(triggerRef.current);
      }
      onClose();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  // 화면 밖으로 나가면 안쪽으로 민다. 이미 옮긴 자리가 아니라 원래 자리에서 잰다.
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const box = boxRef.current;
      const wrap = wrapRef.current;
      if (!box || !wrap) return;
      box.style.left = '';
      box.style.right = '';
      const { left, right } = box.getBoundingClientRect();
      const maxRight = document.documentElement.clientWidth - SCREEN_MARGIN;
      const shift =
        Math.max(SCREEN_MARGIN - left, 0) - Math.max(right - maxRight, 0);
      if (shift === 0) return;
      box.style.left = `${left + shift - wrap.getBoundingClientRect().left}px`;
      box.style.right = 'auto';
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [open]);

  return (
    <div className={styles.wrap} ref={wrapRef}>
      <span className={styles.trigger} ref={triggerRef}>
        {trigger}
      </span>
      {open && (
        <div className={styles.box[align]} ref={boxRef}>
          <div role="alert">{children}</div>
          <div className={styles.actions}>
            {action}
            <button
              type="button"
              className={buttonPill}
              onClick={() => {
                focusTrigger(triggerRef.current);
                onClose();
              }}
            >
              {t('닫기')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
