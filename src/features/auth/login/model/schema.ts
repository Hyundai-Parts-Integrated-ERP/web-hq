// 로그인 폼 검사 => 형식 검사는 서버가 하므로 빈 칸만 막음
import { z } from 'zod'

export const loginFormSchema = z.object({
  employeeNumber: z.string().trim().min(1, '사번을 입력해주세요.'),
  password: z.string().min(1, '비밀번호를 입력해주세요.'),
})

export type LoginFormValues = z.infer<typeof loginFormSchema>
