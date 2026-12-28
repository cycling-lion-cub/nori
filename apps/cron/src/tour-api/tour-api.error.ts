export class TourApiError extends Error {
  readonly code = 'EXTERNAL_SERVICE_ERROR';

  constructor(
    readonly operation: string,
    reason: string,
    cause?: unknown,
  ) {
    super(`TourAPI ${operation} 호출에 실패했습니다: ${reason}`, { cause });
    this.name = 'TourApiError';
  }
}

// 하루 한도에 닿음. 다시 시도하지 않고 멈췄다가 다음 실행에서 이어서 한다.
export class TourApiLimitError extends TourApiError {
  constructor(operation: string, reason = '하루 호출 한도에 닿았습니다.') {
    super(operation, reason);
    this.name = 'TourApiLimitError';
  }
}
