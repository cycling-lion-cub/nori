'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { useToast } from '@/components/Toast';
import { LoginLink } from '@/features/auth/LoginLink';
import {
  button as moreButton,
  footer as moreFooter,
} from '@/features/contents/ContentList.css';
import { moreArrow } from '@/features/contents/FilterLayout.css';
import { appendItems } from '@/features/contents/mapper';
import type { CommentData, CommentPage } from '@/interfaces/comment';
import type { Result } from '@/interfaces/result';
import { errorMessage, type ErrorCode } from '@/lib/api-error';
import { useT } from '@/lib/i18n/client';
import {
  editComment,
  loadMoreComments,
  removeComment,
  submitComment,
} from './actions';
import { CommentCard } from './CommentCard';
import { CommentForm } from './CommentForm';
import { MyComment } from './MyComment';
import type { CommentDraft, CommentInput } from './rules';
import * as styles from './CommentSection.css';

const EMPTY_DRAFT: CommentDraft = { rating: null, content: '' };

type Props = {
  contentId: number;
  total: number;
  // 다른 사람의 댓글 첫 쪽
  firstPage: CommentPage;
  myComment: CommentData | null;
  isLoggedIn: boolean;
  // 아직 시작하지 않은 축제에는 댓글을 쓸 수 없다.
  isUpcoming: boolean;
};

// 댓글 목록과 쓰는 칸. 저장하거나 지우면 화면을 다시 받아 평균 별점과 개수까지 맞춘다.
export function CommentList({
  contentId,
  total,
  firstPage,
  myComment,
  isLoggedIn,
  isUpcoming,
}: Props) {
  const t = useT();
  const router = useRouter();
  const toast = useToast();
  const [more, setMore] = useState<CommentPage | null>(null);
  const [moreFailure, setMoreFailure] = useState<ErrorCode | null>(null);
  const [loadingMore, startLoading] = useTransition();
  const [editing, setEditing] = useState(false);
  // 저장하지 못한 글. 그사이 내 댓글이 생기거나 사라져 쓰던 칸이 없어져도 다음 칸에서 이어 쓴다.
  const [draft, setDraft] = useState<CommentDraft | null>(null);
  const [failure, setFailure] = useState<ErrorCode | null>(null);
  const [saving, startSaving] = useTransition();

  const comments = appendItems(firstPage.comments, more?.comments ?? []);
  const nextCursor = more ? more.nextCursor : firstPage.nextCursor;

  const loadMore = (after: string) => {
    setMoreFailure(null);
    startLoading(async () => {
      const result = await loadMoreComments(contentId, after);
      if (!result.ok) return setMoreFailure(result.code);
      setMore({
        comments: [...(more?.comments ?? []), ...result.data.comments],
        nextCursor: result.data.nextCursor,
      });
    });
  };

  const save = (
    input: CommentInput,
    send: (input: CommentInput) => Promise<Result<void>>,
  ) => {
    setFailure(null);
    startSaving(async () => {
      const result = await send(input);
      if (result.ok) {
        setDraft(null);
        setEditing(false);
        toast(t('저장했습니다.'));
        router.refresh();
        return;
      }
      setFailure(result.code);
      // 이미 쓴 댓글이 있거나(CONFLICT) 고치던 댓글이 사라졌으면(NOT_FOUND) 지금 상태를 다시 받는다.
      if (result.code === 'CONFLICT' || result.code === 'NOT_FOUND') {
        setDraft(input);
        setEditing(false);
        router.refresh();
      }
    });
  };

  const remove = (id: number) => {
    setFailure(null);
    startSaving(async () => {
      const result = await removeComment(id);
      // 다른 곳에서 이미 지웠으면 지운 것과 같다.
      if (!result.ok && result.code !== 'NOT_FOUND') {
        return setFailure(result.code);
      }
      toast(t('댓글을 삭제했습니다.'));
      router.refresh();
    });
  };

  return (
    <>
      <h2 className={styles.title}>{t('댓글 ({n})', { n: total })}</h2>

      {!myComment && comments.length === 0 ? (
        <p className={styles.empty}>{t('아직 댓글이 없습니다.')}</p>
      ) : (
        <ul className={styles.list}>
          {myComment && (
            <MyComment
              comment={myComment}
              draft={draft}
              pending={saving}
              failure={failure}
              editing={editing}
              onEdit={(next) => {
                setFailure(null);
                setEditing(next);
                if (!next) setDraft(null);
              }}
              onSave={(input) =>
                save(input, (value) => editComment(myComment.id, value))
              }
              onDelete={() => remove(myComment.id)}
            />
          )}
          {comments.map((comment) => (
            <CommentCard key={comment.id} comment={comment} />
          ))}
        </ul>
      )}

      {myComment && !editing && failure === 'CONFLICT' && (
        <p className={styles.error} role="alert">
          {t(errorMessage(failure, 'comment'))}
        </p>
      )}

      {nextCursor && (
        <div className={moreFooter}>
          <button
            type="button"
            className={moreButton}
            onClick={() => loadMore(nextCursor)}
            disabled={loadingMore}
          >
            {loadingMore ? t('불러오는 중…') : t('더 보기')}
            <span className={moreArrow} aria-hidden />
          </button>
        </div>
      )}
      {moreFailure && (
        <p className={styles.error} role="alert">
          {t(errorMessage(moreFailure))}
        </p>
      )}

      {!myComment && (
        <div className={styles.form}>
          {isUpcoming ? (
            <p className={styles.notice}>
              {t('축제가 시작하면 댓글을 쓸 수 있습니다.')}
            </p>
          ) : isLoggedIn ? (
            <CommentForm
              initial={draft ?? EMPTY_DRAFT}
              submitLabel={t('등록')}
              pending={saving}
              failure={failure}
              onSubmit={(input) =>
                save(input, (value) => submitComment(contentId, value))
              }
            />
          ) : (
            <p className={styles.notice}>
              {t('다녀오셨나요? 로그인하고 별점과 후기를 남겨 보세요.')}{' '}
              <LoginLink className={styles.inlineLink}>{t('로그인')}</LoginLink>
            </p>
          )}
        </div>
      )}
    </>
  );
}
