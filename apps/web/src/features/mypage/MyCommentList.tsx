'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { loadMoreMyComments } from '@/features/comments/actions';
import { appendItems } from '@/features/contents/mapper';
import type { MyCommentPage } from '@/interfaces/comment';
import { errorMessage, type ErrorCode } from '@/lib/api-error';
import { contentPath } from '@/lib/content-path';
import { useT } from '@/lib/i18n/client';
import * as styles from './MyPage.css';

// 내가 쓴 댓글. 누르면 그 상세로 간다. 10개씩 받아 이어 붙인다.
export function MyCommentList({ firstPage }: { firstPage: MyCommentPage }) {
  const t = useT();
  const [comments, setComments] = useState(firstPage.comments);
  const [nextCursor, setNextCursor] = useState(firstPage.nextCursor);
  const [failure, setFailure] = useState<ErrorCode | null>(null);
  const [pending, startTransition] = useTransition();

  const loadMore = (after: string) => {
    setFailure(null);
    startTransition(async () => {
      const result = await loadMoreMyComments(after);
      if (!result.ok) return setFailure(result.code);
      setComments((prev) => appendItems(prev, result.data.comments));
      setNextCursor(result.data.nextCursor);
    });
  };

  return (
    <>
      <ul className={styles.commentList}>
        {comments.map(({ id, content, target }) => (
          <li key={id}>
            <Link
              href={contentPath(target.category, target.id)}
              className={styles.commentRow}
            >
              <span className={styles.commentTitle}>{target.title}</span>
              <span className={styles.commentBody}>{content}</span>
            </Link>
          </li>
        ))}
      </ul>
      {failure && (
        <p className={styles.empty} role="alert">
          {t(errorMessage(failure))}
        </p>
      )}
      {nextCursor && (
        <div className={styles.cardFoot}>
          <button
            type="button"
            className={styles.outlineButton}
            onClick={() => loadMore(nextCursor)}
            disabled={pending}
          >
            {pending ? t('불러오는 중…') : t('더 보기')}
          </button>
        </div>
      )}
    </>
  );
}
