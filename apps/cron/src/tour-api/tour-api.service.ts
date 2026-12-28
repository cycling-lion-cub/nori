import { Injectable } from '@nestjs/common';
import { z } from 'zod';
import { config } from '#config';
import { TourApiError, TourApiLimitError } from './tour-api.error.js';
import {
  attractionIntroSchema,
  bodySchema,
  commonSchema,
  CONTENT_TYPE_ID,
  englishPlaceSchema,
  festivalIntroSchema,
  festivalSchema,
  imageSchema,
  infoSchema,
  placeSchema,
} from './tour-api.schema.js';

const BASE_URL = 'https://apis.data.go.kr/B551011';
const KOREAN_SERVICE = 'KorService2';
const ENGLISH_SERVICE = 'EngService2';
const TIMEOUT_MS = 60_000;

const SUCCESS = '0000';
const NO_DATA = '03';
const LIMIT_EXCEEDED = '22';
const LIMIT_EXCEEDED_MESSAGE =
  'LIMITED_NUMBER_OF_SERVICE_REQUESTS_EXCEEDS_ERROR';

type Params = Record<string, string | number | undefined>;
type Page = { pageNo: number; numOfRows: number };

const headerSchema = z.object({
  resultCode: z.coerce.string(),
  resultMsg: z.string().optional(),
});
// 실패하면 response 없이 resultCode만 오기도 한다.
const envelopeSchema = z.union([
  z.object({
    response: z.object({ header: headerSchema, body: z.unknown() }),
  }),
  headerSchema.transform((header) => ({
    response: { header, body: undefined },
  })),
]);

// 날짜는 모두 한국 날짜이고 YYYY-MM-DD로 받는다.
@Injectable()
export class TourApiService {
  // 이번 실행에서 TourAPI를 부른 횟수. 실패한 호출도 센다.
  private calls = 0;

  // modifiedDate를 넣으면 그날 하루에 바뀐 장소만 받는다.
  // isHidden을 넣지 않으면 숨김 처리된 장소도 함께 받는다.
  async listPlaces({
    modifiedDate,
    isHidden,
    ...page
  }: Page & { modifiedDate?: string; isHidden?: boolean }) {
    const response = await this.call('areaBasedSyncList2', placeSchema, {
      ...page,
      modifiedtime: modifiedDate?.replaceAll('-', ''),
      showflag: isHidden === undefined ? undefined : isHidden ? 0 : 1,
    });
    return separateWithoutId(response);
  }

  // 영문 서비스의 장소 목록. 번호가 국문과 달라 이름과 위치로 짝을 맞춘다.
  listEnglishPlaces(page: Page) {
    return this.call(
      'areaBasedSyncList2',
      englishPlaceSchema,
      { ...page, showflag: 1 },
      ENGLISH_SERVICE,
    );
  }

  // 영문 서비스의 설명. 번호는 영문 서비스의 것을 넣는다.
  async getEnglishDescription(englishId: number): Promise<string | null> {
    const { items } = await this.call(
      'detailCommon2',
      commonSchema,
      { contentId: englishId },
      ENGLISH_SERVICE,
    );
    return items.at(0)?.description ?? null;
  }

  // startDate에 진행 중이거나 그 뒤에 시작하는 축제를 받는다.
  async listFestivals({ startDate, ...page }: Page & { startDate: string }) {
    const response = await this.call('searchFestival2', festivalSchema, {
      ...page,
      eventStartDate: startDate.replaceAll('-', ''),
    });
    return separateWithoutId(response);
  }

  async getCommon(contentId: number) {
    const { items } = await this.call('detailCommon2', commonSchema, {
      contentId,
    });
    return items.at(0) ?? null;
  }

  async getAttractionIntro(contentId: number) {
    const { items } = await this.call('detailIntro2', attractionIntroSchema, {
      contentId,
      contentTypeId: CONTENT_TYPE_ID.ATTRACTION,
    });
    return items.at(0) ?? null;
  }

  async getFestivalIntro(contentId: number) {
    const { items } = await this.call('detailIntro2', festivalIntroSchema, {
      contentId,
      contentTypeId: CONTENT_TYPE_ID.FESTIVAL,
    });
    return items.at(0) ?? null;
  }

  // 관광지의 안내 항목을 이름과 내용으로 받는다. 입장료가 여기에 들어 있다.
  async listAttractionInfo(contentId: number) {
    const { items } = await this.call('detailInfo2', infoSchema, {
      contentId,
      contentTypeId: CONTENT_TYPE_ID.ATTRACTION,
    });
    return items;
  }

  async listImages(contentId: number) {
    const { items } = await this.call('detailImage2', imageSchema, {
      contentId,
      imageYN: 'Y',
      numOfRows: 100,
    });
    return items;
  }

  private async call<T extends z.ZodType>(
    operation: string,
    itemSchema: T,
    params: Params,
    service = KOREAN_SERVICE,
  ): Promise<{ items: z.output<T>[]; totalCount: number }> {
    const { status, text } = await this.request(service, operation, params);
    const envelope = envelopeSchema.safeParse(parseJson(text));
    const header = envelope.data?.response.header;

    if (
      status === 429 ||
      header?.resultCode === LIMIT_EXCEEDED ||
      (header?.resultCode !== SUCCESS && text.includes(LIMIT_EXCEEDED_MESSAGE))
    ) {
      throw new TourApiLimitError(operation);
    }
    if (status !== 200 || !envelope.success) {
      throw new TourApiError(operation, `HTTP ${status}`);
    }
    if (header?.resultCode === NO_DATA) {
      return { items: [], totalCount: 0 };
    }
    if (header?.resultCode !== SUCCESS) {
      throw new TourApiError(
        operation,
        `${header?.resultCode} ${header?.resultMsg ?? ''}`.trim(),
      );
    }

    const body = bodySchema
      .extend({ items: bodySchema.shape.items.pipe(z.array(itemSchema)) })
      .safeParse(envelope.data.response.body);
    if (!body.success) {
      const [issue] = body.error.issues;
      throw new TourApiError(
        operation,
        `응답 형식이 다릅니다 (${issue.path.join('.')}: ${issue.message})`,
      );
    }
    return body.data;
  }

  private async request(service: string, operation: string, params: Params) {
    const key = config.TOUR_API_KEY;
    if (!key) {
      throw new TourApiError(operation, 'TOUR_API_KEY가 없습니다.');
    }

    const query = new URLSearchParams({
      MobileOS: 'ETC',
      MobileApp: 'Nori',
      _type: 'json',
    });
    for (const [name, value] of Object.entries(params)) {
      if (value !== undefined) query.set(name, String(value));
    }
    // 키에 %가 있으면 이미 인코딩된 값이다.
    const serviceKey = key.includes('%') ? key : encodeURIComponent(key);

    // 하루 한도를 다 쓰기 전에 멈춘다. 다음 실행에서 이어서 한다.
    if (this.calls >= config.TOUR_API_CALL_LIMIT) {
      throw new TourApiLimitError(
        operation,
        `정해 둔 호출 수 ${config.TOUR_API_CALL_LIMIT}번을 다 썼습니다.`,
      );
    }
    this.calls += 1;

    try {
      const response = await fetch(
        `${BASE_URL}/${service}/${operation}?serviceKey=${serviceKey}&${query}`,
        { signal: AbortSignal.timeout(TIMEOUT_MS) },
      );
      return { status: response.status, text: await response.text() };
    } catch (error) {
      // 주소에 키가 들어 있으므로 주소는 남기지 않는다.
      throw new TourApiError(operation, '연결하지 못했습니다.', error);
    }
  }
}

// 번호가 없으면 장소를 구분할 수 없으므로 이름만 따로 돌려준다.
function separateWithoutId<T extends { id: number | null; name: string }>({
  items,
  totalCount,
}: {
  items: T[];
  totalCount: number;
}) {
  return {
    items: items.filter((item): item is T & { id: number } => item.id !== null),
    namesWithoutId: items
      .filter(({ id }) => id === null)
      .map(({ name }) => name),
    totalCount,
  };
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
