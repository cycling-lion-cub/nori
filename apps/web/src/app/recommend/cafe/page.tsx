import type { Metadata } from 'next';
import { RecommendPage } from '@/features/recommend/RecommendPage';
import { getT } from '@/lib/i18n/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t('카페'),
    description: t('몇 가지만 고르면 취향에 맞는 카페 세 곳을 골라 드려요.'),
    alternates: { canonical: '/recommend/cafe' },
    // 지어낸 샘플이라 실제 데이터를 이을 때까지 검색에 넣지 않는다.
    robots: { index: false },
  };
}

export default function CafeRecommendPage() {
  return <RecommendPage key="cafe" kind="cafe" />;
}
