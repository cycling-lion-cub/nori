import type { Score } from '@/components/Rating';
import type { ContentCategory } from './content';

export type CommentData = {
  id: number;
  authorName: string;
  content: string;
  rating: Score;
  createdAt: string;
  isEdited: boolean;
};

// 마이페이지·메인처럼 여러 장소의 댓글을 모아 보여 줄 때. target은 댓글이 달린 곳이다.
export type CommentWithTarget = CommentData & {
  target: { id: number; category: ContentCategory; title: string };
};

export type CommentPage = {
  comments: CommentData[];
  // 다음 쪽을 받을 때 보낼 값. 더 없으면 null
  nextCursor: string | null;
};

export type MyCommentPage = {
  comments: CommentWithTarget[];
  nextCursor: string | null;
  totalCount: number;
};
