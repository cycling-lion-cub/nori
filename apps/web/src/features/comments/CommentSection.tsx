import { StateMessage } from '@/components/StateMessage';
import { fetchMe } from '@/features/auth/api';
import { getT } from '@/lib/i18n/server';
import { fetchComments, fetchMyComment } from './api';
import { CommentList } from './CommentList';
import * as styles from './CommentSection.css';

type Props = {
  contentId: number;
  // 본인 것까지 더한 댓글 수
  total: number;
  isUpcoming: boolean;
};

// 상세 페이지의 댓글 영역. 첫 페이지는 서버에서 받아 오고 이후 동작은 클라이언트에서 처리한다.
export async function CommentSection({ contentId, total, isUpcoming }: Props) {
  const t = await getT();
  const me = await fetchMe();
  let data;
  try {
    data = await Promise.all([
      fetchComments(contentId, t.lang),
      me ? fetchMyComment(contentId, t.lang) : null,
    ]);
  } catch {
    return (
      <section className={styles.section}>
        <StateMessage
          kind="error"
          message={t('댓글을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.')}
        />
      </section>
    );
  }
  const [firstPage, myComment] = data;

  return (
    <section className={styles.section}>
      {/* 로그인·로그아웃으로 회원이 바뀌면 목록과 쓰던 글을 새로 시작한다. */}
      <CommentList
        key={me?.id ?? 'visitor'}
        contentId={contentId}
        total={total}
        firstPage={firstPage}
        myComment={myComment}
        isLoggedIn={me !== null}
        isUpcoming={isUpcoming}
      />
    </section>
  );
}
