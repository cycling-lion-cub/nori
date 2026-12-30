import type { Metadata } from 'next';
import { RecommendPage } from '@/features/recommend/RecommendPage';
import { getT } from '@/lib/i18n/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t('음식점'),
    description: t('몇 가지만 고르면 입맛에 맞는 음식점 세 곳을 골라 드려요.'),
    alternates: { canonical: '/recommend/food' },
    // 지어낸 샘플이라 실제 데이터를 이을 때까지 검색에 넣지 않는다.
    robots: { index: false },
  };
}

export default function FoodRecommendPage() {
  return <RecommendPage key="food" kind="food" />;
}
