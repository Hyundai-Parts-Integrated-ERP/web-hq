import { z } from 'zod'
import { PASSWORD_MAX_LENGTH, PASSWORD_RULES } from './passwordRules'

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, '현재 비밀번호를 입력해주세요.'),
    newPassword: z
      .string()
      .max(PASSWORD_MAX_LENGTH, `${PASSWORD_MAX_LENGTH}자 까지 입력할 수 있습니다.`),
    confirmPassword: z.string().min(1, '새 비밀번호를 한 번 더 입력해주세요.'),
  })
  // 못 맞춘 조건에 따라 문구가 달라져야 해서 refine 대신 superRefine 사용 (refine은 문구가 하나로 고정)
  .superRefine(({ newPassword, currentPassword }, ctx) => {
    // find = 위에서부터 보다가 처음으로 못 맞춘 조건 하나를 돌려줌, 모두 맞췄으면 undefined
    const unmetRule = PASSWORD_RULES.find((rule) => !rule.isMet(newPassword, currentPassword))
    if (unmetRule) {
      ctx.addIssue({ code: 'custom', message: unmetRule.message, path: ['newPassword'] })
    }
  })
  // 여러 개의 칸을 함께 봐야 하는 검사에서 사용
  .refine(({ newPassword, confirmPassword }) => newPassword === confirmPassword, {
    message: '비밀번호가 일치하지 않습니다.',
    path: ['confirmPassword'], // 오류 문구가 어느 칸 아래에 표시할지 결정
  })

export type ChangePasswordFormValue = z.infer<typeof changePasswordSchema>
