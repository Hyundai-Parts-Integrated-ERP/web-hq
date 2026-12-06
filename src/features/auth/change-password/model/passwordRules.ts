const PASSWORD_MIN_LENGTH = 8
export const PASSWORD_MAX_LENGTH = 64

const HAS_LETTER = /[A-Za-z]/
const HAS_NUMBER = /\d/

type PasswordRule = {
  message: string
  isMet: (newPassword: string, currentPassword: string) => boolean
}

// 새로운 비밀번호 조건 => 위에서부터 검사해서 처음 못 맞춘 조건의 문구를 칸 아래에 표시
// 배열 순서 = 문구가 나오는 순서
export const PASSWORD_RULES: PasswordRule[] = [
  {
    message: `${PASSWORD_MIN_LENGTH}자 이상 입력해주세요.`,
    isMet: (pw) => pw.length >= PASSWORD_MIN_LENGTH,
  },
  { message: '영문을 포함해주세요.', isMet: (pw) => HAS_LETTER.test(pw) },
  { message: '숫자를 포함해주세요.', isMet: (pw) => HAS_NUMBER.test(pw) },
  { message: '임시 비밀번호와 다르게 입력해주세요.', isMet: (pw, current) => pw !== current },
]
