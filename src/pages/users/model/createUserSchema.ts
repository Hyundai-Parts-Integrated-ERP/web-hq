import { z } from 'zod'
import { CREATABLE_ROLES_BY_TENANCY, TENANCY_OPTIONS, WORK_CONTEXT_BY_TENANCY } from './constants'

// 서버 CreateUserRequest와 같은 길이 제한 (개발 서버 Swagger 기준)
const EMPLOYEE_NUMBER_MAX_LENGTH = 10
const NAME_MAX_LENGTH = 10
const EMAIL_MAX_LENGTH = 50
const EMPLOYEE_NUMBER_PATTERN = /^[A-Z0-9]+$/

const CREATABLE_ROLES = ['HQ_MANAGER', 'HQ_STAFF', 'BRANCH_MANAGER', 'BRANCH_STAFF'] as const

export const findTenancy = (code: string) =>
  TENANCY_OPTIONS.find((tenancy) => tenancy.code === code)

// 고른 소속 => 서버 요청에 넣을 소속 이름, 근무 형태
// 소속은 선택 목록에서만 고를 수 있어서 못 찾으면 코드 오류 => 빈 값으로 보내지 않고 오류를 던짐
export function toTenancyRequest(tenancyCode: string) {
  const tenancy = findTenancy(tenancyCode)
  if (!tenancy) throw new Error(`알 수 없는 소속 코드: ${tenancyCode}`)
  return { tenancyName: tenancy.name, workContext: WORK_CONTEXT_BY_TENANCY[tenancy.type] }
}

// 등록, 수정에서 같이 쓰는 칸 (사번은 등록 때만)
export const userInfoSchema = z.object({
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
  tenancyCode: z
    .string({ error: '소속을 선택해 주세요.' })
    .min(1, '소속을 선택해 주세요.')
    // 선택 목록에 없는 소속(목록에 아직 없는 지점 등) => 요청 전에 막고 칸 아래에 안내
    // toTenancyRequest가 오류를 던져서 아무 안내 없이 저장이 끝나는 것을 방지
    .refine((code) => !code || !!findTenancy(code), '소속을 다시 선택해 주세요.'),
  role: z.enum(CREATABLE_ROLES, { error: '역할을 선택해 주세요.' }),
  position: z.string().optional(),
})

// 두 칸을 함께 봐야 하는 검사 => 고른 소속에서 고를 수 없는 역할이면 저장하지 않음
export const isRoleInTenancy = ({ tenancyCode, role }: { tenancyCode: string; role: string }) => {
  const tenancy = findTenancy(tenancyCode)
  return !tenancy || CREATABLE_ROLES_BY_TENANCY[tenancy.type].some((allowed) => allowed === role)
}

export const ROLE_TENANCY_ERROR = {
  message: '선택한 소속에서 고를 수 없는 역할입니다.',
  path: ['role'],
}

export const createUserSchema = userInfoSchema
  .extend({
    employeeNumber: z
      .string()
      .trim()
      .min(1, '사번을 입력해 주세요.')
      .max(EMPLOYEE_NUMBER_MAX_LENGTH, `${EMPLOYEE_NUMBER_MAX_LENGTH}자까지 입력할 수 있습니다.`)
      .regex(EMPLOYEE_NUMBER_PATTERN, '영문 대문자와 숫자만 입력해 주세요.'),
  })
  .refine(isRoleInTenancy, ROLE_TENANCY_ERROR)

export type CreateUserFormValue = z.infer<typeof createUserSchema>
