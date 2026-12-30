import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { isPickKind } from '@/features/picks/data';
import { PickFlow } from '@/features/picks/PickFlow';
import { getT } from '@/lib/i18n/server';

type Props = { params: Promise<{ kind: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kind } = await params;
  if (!isPickKind(kind)) notFound();
  const t = await getT();
  return {
    title: kind === 'food' ? t('음식점 추천') : t('카페 추천'),
    // 샘플 데이터로 만든 시안이라 검색에 올리지 않는다.
    robots: { index: false },
  };
}

export default function PicksPage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <Picks params={params} />
    </Suspense>
  );
}

async function Picks({ params }: Props) {
  const { kind } = await params;
  if (!isPickKind(kind)) notFound();
  // 음식점과 카페를 오가면 처음부터 다시 등장한다.
  return <PickFlow key={kind} kind={kind} />;
}
