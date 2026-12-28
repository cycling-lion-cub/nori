import * as styles from './CommentSection.css';

// 댓글 작성자를 나타내는 원. 회원 사진은 저장하지 않아 이름 첫 글자를 보여 준다.
export function CommentAvatar({ name }: { name: string }) {
  return (
    <span className={styles.avatarFallback} aria-hidden="true">
      {name.trim().slice(0, 1).toUpperCase()}
    </span>
  );
}
