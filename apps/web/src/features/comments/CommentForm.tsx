'use client';

import { useRef, useState, type FormEvent } from 'react';
import { TextArea } from '@/components/Field';
import { RatingInput } from '@/components/Rating';
import { LoginLink } from '@/features/auth/LoginLink';
import { errorMessage, type ErrorCode } from '@/lib/api-error';
import { useT } from '@/lib/i18n/client';
import {
  MAX_COMMENT_LENGTH,
  validateComment,
  type CommentDraft,
  type CommentInput,
} from './rules';
import * as styles from './CommentSection.css';

type Props = {
  initial: CommentDraft;
  submitLabel: string;
  pending: boolean;
  // 저장에 실패한 까닭. 쓰던 글은 그대로 둔다.
  failure: ErrorCode | null;
  onSubmit: (input: CommentInput) => void;
  // 있으면 취소 버튼을 보여 준다(수정할 때).
  onCancel?: () => void;
};

// 별점과 글을 받는 칸. 새 댓글과 수정이 함께 쓴다.
// 빠진 칸은 처음 제출한 뒤부터 알리고, 제출할 때 첫 번째 잘못된 칸으로 포커스를 옮긴다.
export function CommentForm({
  initial,
  submitLabel,
  pending,
  failure,
  onSubmit,
  onCancel,
}: Props) {
  const t = useT();
  const [rating, setRating] = useState(initial.rating);
  const [content, setContent] = useState(initial.content);
  const [submitted, setSubmitted] = useState(false);
  const ratingRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const errors = submitted ? validateComment({ rating, content }) : {};

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (pending) return;
    setSubmitted(true);
    const found = validateComment({ rating, content });
    if (rating === null || found.rating) {
      ratingRef.current?.focus();
    } else if (found.content) {
      contentRef.current?.focus();
    } else {
      onSubmit({ rating, content });
    }
  };

  return (
    <form className={styles.fields} onSubmit={submit} noValidate>
      <RatingInput
        label={t('별점')}
        value={rating}
        onChange={setRating}
        error={errors.rating && t(errors.rating)}
        required
        disabled={pending}
        ref={ratingRef}
      />
      <TextArea
        label={onCancel ? t('내 댓글 수정') : t('댓글 작성')}
        value={content}
        onChange={(event) => setContent(event.target.value)}
        limit={MAX_COMMENT_LENGTH}
        error={errors.content && t(errors.content)}
        placeholder={t('다녀온 느낌이나 도움이 될 이야기를 남겨 주세요.')}
        aria-required
        readOnly={pending}
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- 수정을 시작한 직후 바로 입력할 수 있게 한다.
        autoFocus={onCancel !== undefined}
        ref={contentRef}
      />
      {failure && (
        <p className={styles.error} role="alert">
          {t(errorMessage(failure, 'comment'))}{' '}
          {failure === 'UNAUTHENTICATED' && (
            <LoginLink className={styles.inlineLink}>{t('로그인')}</LoginLink>
          )}
        </p>
      )}
      <div className={styles.formButtons}>
        {onCancel && (
          <button
            type="button"
            className={styles.cancel}
            onClick={onCancel}
            disabled={pending}
          >
            {t('취소')}
          </button>
        )}
        <button type="submit" className={styles.submit} disabled={pending}>
          {pending ? t('저장하는 중…') : submitLabel}
        </button>
      </div>
    </form>
  );
}
