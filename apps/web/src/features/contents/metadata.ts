import type { Metadata } from 'next';
import { cacheLife } from 'next/cache';
import type { ContentCategory } from '@/interfaces/content';
import { contentPath } from '@/lib/content-path';
import { createT, type Lang } from '@/lib/i18n/core';
import { fetchContent } from './api';
import { pickText } from './format';

// 상세 화면의 제목·소개·대표 이미지. 외부 데이터라 잠시 기억해 둔다(요청마다 API를 또 부르지 않게).
// 언어도 인자라서 언어마다 따로 기억한다.
// 없는 ID·다른 카테고리·고른 언어로 볼 수 없는 콘텐츠는 검색에 올리지 않는다(noindex).
export async function contentMetadata(
  category: ContentCategory,
  rawId: string,
  lang: Lang,
): Promise<Metadata> {
  'use cache';
  cacheLife('minutes');

  const hidden: Metadata = {
    title: createT(lang)('제공되지 않음'),
    robots: { index: false, follow: false },
  };
  if (!/^\d{1,9}$/.test(rawId)) return hidden;

  let content;
  try {
    content = await fetchContent(Number(rawId), lang);
  } catch {
    return hidden;
  }
  if (!content || content.category !== category) return hidden;

  const title = pickText(content.titleEn, content.titleKo, lang) ?? 'Nori';
  const description = content.summary ?? undefined;
  const images = content.imageUrl ? [content.imageUrl] : undefined;
  const path = contentPath(category, content.id);

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, images, url: path },
    twitter: { title, description, images },
  };
}
