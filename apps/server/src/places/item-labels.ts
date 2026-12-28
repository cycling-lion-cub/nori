// TourAPI의 코드와 화면에 보여줄 영어 이름. 영어 이름은 임시로 정한 것이다.
// 코드와 이름은 docs/designs/mvp-1/02-items.md의 표를 따른다.

const REGION_LABELS: ReadonlyMap<string, string> = new Map([
  ['11', 'Seoul'],
  ['26', 'Busan'],
  ['27', 'Daegu'],
  ['28', 'Incheon'],
  ['30', 'Daejeon'],
  ['31', 'Ulsan'],
  ['36110', 'Sejong'],
  ['41', 'Gyeonggi'],
  ['51', 'Gangwon'],
  ['43', 'Chungbuk'],
  ['44', 'Chungnam'],
  ['52', 'Jeonbuk'],
  ['12', 'Jeonnam-Gwangju'],
  ['47', 'Gyeongbuk'],
  ['48', 'Gyeongnam'],
  ['50', 'Jeju'],
]);

const CATEGORY_LABELS: ReadonlyMap<string, string> = new Map([
  ['HS', 'History'],
  ['NA', 'Nature'],
  ['VE', 'Culture'],
  ['EX', 'Experience'],
]);

// 필터에서 고를 항목. 표에 적은 순서대로 돌려준다.
export function itemFilters() {
  return {
    regions: toOptions(REGION_LABELS),
    categories: toOptions(CATEGORY_LABELS),
  };
}

function toOptions(labels: ReadonlyMap<string, string>) {
  return [...labels].map(([code, name]) => ({ code, name }));
}

// 코드가 없거나 표에 없으면 null을 돌려준다. 화면에서는 그 정보만 뺀다.
export function regionLabel(code: string | null): string | null {
  return REGION_LABELS.get(code ?? '') ?? null;
}

export function categoryLabel(code: string | null): string | null {
  return CATEGORY_LABELS.get(code ?? '') ?? null;
}
