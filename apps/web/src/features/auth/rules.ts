// API의 이름 규칙과 같은 값. 화면(제출 전)과 Server Action이 함께 쓴다.
export const MAX_NAME_LENGTH = 30;

// 앞뒤 공백과, DB에 저장할 수 없는 문자를 뺀다.
export const cleanName = (name: string) => name.replaceAll('\0', '').trim();

// 잘못된 점을 화면 문구(t에 넘길 한국어)로 돌려준다. 문제가 없으면 null이다.
export function validateName(name: string): string | null {
  const { length } = cleanName(name);
  if (length === 0) return '이름을 입력해 주세요.';
  return length > MAX_NAME_LENGTH ? '30자 이하로 입력해 주세요.' : null;
}
