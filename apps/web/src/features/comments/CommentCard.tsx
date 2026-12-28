import type { ReactNode } from 'react';
import { RatingStars } from '@/components/Rating';
import type { CommentData } from '@/interfaces/comment';
import { useT } from '@/lib/i18n/client';
import { CommentAvatar } from './CommentAvatar';
import * as styles from './CommentSection.css';

// 서버와 브라우저가 같은 결과를 내도록 시간대를 고정한다.
const dateFormatter = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: 'Asia/Seoul',
});

type Props = {
  comment: CommentData;
  // 이름 옆의 뱃지("내 댓글")와 오른쪽 끝의 메뉴. 본인 댓글에만 있다.
  label?: string;
  menu?: ReactNode;
};

export function CommentCard({ comment, label, menu }: Props) {
  const t = useT();
  return (
    <li className={styles.item}>
      <div className={styles.head}>
        <div className={styles.authorRow}>
          <CommentAvatar name={comment.authorName} />
          <span className={styles.author}>{comment.authorName}</span>
          {label && <span className={styles.mine}>{label}</span>}
        </div>
        {menu}
      </div>
      <div className={styles.rating}>
        <RatingStars value={comment.rating} />
      </div>
      <p className={styles.body}>{comment.content}</p>
      <p className={styles.foot}>
        <time dateTime={comment.createdAt}>
          {dateFormatter
            .format(new Date(comment.createdAt))
            .replaceAll('-', '.')}
        </time>
        {comment.isEdited && (
          <span className={styles.edited}>{t('(수정됨)')}</span>
        )}
      </p>
    </li>
  );
}
