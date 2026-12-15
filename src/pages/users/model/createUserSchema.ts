import { z } from 'zod'
import { CREATABLE_ROLES_BY_TENANCY, TENANCY_OPTIONS } from './constants'

// 서버 CreateUserRequest와 같은 길이 제한 (개발 서버 Swagger 기준)
const EMPLOYEE_NUMBER_MAX_LENGTH = 10
const NAME_MAX_LENGTH = 10
const EMAIL_MAX_LENGTH = 50
const EMPLOYEE_NUMBER_PATTERN = /^[A-Z0-9]+$/

const CREATABLE_ROLES = ['HQ_MANAGER', 'HQ_STAFF', 'BRANCH_MANAGER', 'BRANCH_STAFF'] as const

export const findTenancy = (code: string) =>
  TENANCY_OPTIONS.find((tenancy) => tenancy.code === code)

export const createUserSchema = z
  .object({
    employeeNumber: z
      .string()
      .trim()
      .min(1, '사번을 입력해 주세요.')
      .max(EMPLOYEE_NUMBER_MAX_LENGTH, `${EMPLOYEE_NUMBER_MAX_LENGTH}자까지 입력할 수 있습니다.`)
      .regex(EMPLOYEE_NUMBER_PATTERN, '영문 대문자와 숫자만 입력해 주세요.'),
    name: z
      .string()
      .trim()
      .min(1, '이름을 입력해 주세요.')
      .max(NAME_MAX_LENGTH, `${NAME_MAX_LENGTH}자까지 입력할 수 있습니다.`),
    email: z
      .string()
      .trim()
      .min(1, '이메일을 입력해 주세요.')
      .max(EMAIL_MAX_LENGTH, `${EMAIL_MAX_LENGTH}자까지 입력할 수 있습니다.`)
      // 앞의 검사를 모두 통과했을 때만 형식 검사 => 빈 칸에 형식 오류가 같이 뜨지 않음
      .pipe(z.email('이메일 형식이 올바르지 않습니다.')),
    tenancyCode: z.string({ error: '소속을 선택해 주세요.' }).min(1, '소속을 선택해 주세요.'),
    role: z.enum(CREATABLE_ROLES, { error: '역할을 선택해 주세요.' }),
    position: z.string().optional(),
  })
  // 두 칸을 함께 봐야 하는 검사 => 소속을 바꾸면 역할을 비우지만 한 번 더 확인
  .refine(
    ({ tenancyCode, role }) => {
      const tenancy = findTenancy(tenancyCode)
      return !tenancy || CREATABLE_ROLES_BY_TENANCY[tenancy.type].includes(role)
    },
    { message: '선택한 소속에서 고를 수 없는 역할입니다.', path: ['role'] },
  )

export type CreateUserFormValue = z.infer<typeof createUserSchema>
