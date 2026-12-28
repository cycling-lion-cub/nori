import type { ItemType, VisitInfoEntry } from './item.model.js';

// 저장한 항목과 화면에 보여줄 이름. 적은 순서대로 보여준다.
const VISIT_INFO_LABELS: Record<
  ItemType,
  readonly (readonly [key: string, label: string])[]
> = {
  FESTIVAL: [
    ['venue', 'Venue'],
    ['hours', 'Hours'],
    ['fee', 'Admission'],
    ['contact', 'Contact'],
  ],
  ATTRACTION: [
    ['hours', 'Hours'],
    ['closedDays', 'Closed'],
    ['fee', 'Admission'],
    ['parking', 'Parking'],
    ['contact', 'Contact'],
  ],
};

// 비어 있는 항목은 넣지 않는다.
export function toVisitInfo(
  type: ItemType,
  visitInfo: Record<string, string | null> | null,
): VisitInfoEntry[] {
  return VISIT_INFO_LABELS[type].flatMap(([key, label]) => {
    const text = visitInfo?.[key]?.trim();
    return text ? [{ label, text }] : [];
  });
}
