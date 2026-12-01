# code-quality.md (React / TypeScript)

> **기준: 좋은 코드 = 변경하기 쉬운 코드** (Toss Frontend Fundamentals)
>
> **가독성 · 예측 가능성 · 응집도 · 결합도** 네 가지로 판단한다.
> 기준끼리 충돌하면 무엇을 우선했는지 `docs/DECISIONS.md`에 기록한다.

## 1. 가독성

### 1-1. 동시에 실행되지 않는 분기는 별도 컴포넌트로 분리

```tsx
// ❌ 서로 다른 화면이 한 컴포넌트에 뒤섞임
function Profile() {
  const [isEditing, setIsEditing] = useState(false)

  return (
    <div>
      {isEditing && <input /* ... */ />}
      {!isEditing && <p>{/* ... */}</p>}
      {isEditing ? <button>저장</button> : <button>수정</button>}
    </div>
  )
}

// ✅ 분기마다 컴포넌트를 나눔
function Profile() {
  const [isEditing, setIsEditing] = useState(false)

  if (isEditing) {
    return <ProfileEditor onSave={() => setIsEditing(false)} />
  }

  return <ProfileViewer onEdit={() => setIsEditing(true)} />
}
```

### 1-2. 페이지에 구현 상세 노출 금지 (인증 확인은 Guard로 감싸기)

페이지는 "무엇을 보여줄지"만 안다. 로그인 확인, 토큰 검사는 감싸는 컴포넌트로 뺀다.

```tsx
// ❌ 페이지마다 인증 로직이 들어감
function MyPage() {
  const { token, isExpired } = useAuth()
  if (!token || isExpired) return <LoginPage />
  return <MyPageContent />
}

// ✅ Guard로 감싸고, 페이지는 자기 내용만
function AuthGuard({ children }: { children: ReactNode }) {
  const { isLoggedIn } = useAuth()
  return isLoggedIn ? children : <LoginPage />
}

<AuthGuard>
  <MyPage />
</AuthGuard>
```

Guard는 화면 표시용이다. 실제 권한 검사는 반드시 서버에서 한다.

### 1-3. 숫자 리터럴은 의미 있는 상수로

상수는 `UPPER_SNAKE_CASE`로 쓰고, 시간은 이름에 단위를 붙인다.

```ts
// ❌
await delay(300)

// ✅
const ANIMATION_DELAY_MS = 300
await delay(ANIMATION_DELAY_MS)
```

### 1-4. 단순한 조건은 펼쳐서 위에서 아래로 읽히게

긴 조건에는 이름을 붙이고, 예외는 먼저 `return`한다.

```ts
// ❌
if (email.includes('@') && password.length >= MIN_PASSWORD_LENGTH && agreed) {
  login()
}

// ✅
const isEmailValid = email.includes('@')
const isPasswordValid = password.length >= MIN_PASSWORD_LENGTH
const canSubmit = isEmailValid && isPasswordValid && agreed

function handleSubmit() {
  if (!canSubmit) return
  login()
}
```

### 1-5. 삼항 연산자 중첩 금지 → `if` / `switch`

```ts
// ❌
const color = isDisabled ? 'gray' : isSelected ? 'purple' : 'white'

// ✅
function getColor({ isDisabled, isSelected }: ItemState) {
  if (isDisabled) return 'gray'
  if (isSelected) return 'purple'
  return 'white'
}
```

## 2. 예측 가능성

### 2-1. 이름 · 파라미터 · 반환 타입으로 예측되지 않는 동작 금지

로깅, 저장, 화면 이동 같은 숨은 부수효과를 넣지 않는다.

```ts
// ❌ 이름은 "가져오기"인데 저장·로깅까지 함
async function fetchCompany(id: string) {
  const company = await api.getCompany(id)
  localStorage.setItem('lastViewed', id)
  analytics.log('company_viewed')
  return company
}

// ✅ 부수효과는 호출하는 쪽에서 드러나게
async function fetchCompany(id: string): Promise<Company> {
  return api.getCompany(id)
}

const company = await fetchCompany(id)
saveLastViewed(id)
logCompanyViewed(id)
```

| 규칙 | 이유 |
|---|---|
| 렌더링 중 부수효과 금지 (네트워크, 저장, 로그) | 컴포넌트는 여러 번 다시 호출된다. 이벤트 핸들러에서 하고, 외부 시스템과의 동기화만 `useEffect`에서 한다 |
| 계산할 수 있는 값은 상태로 두지 않기 | props·state에서 계산하면 된다. `useEffect`로 동기화하면 어긋나기 쉽다 |
| props·state 직접 변경 금지 | 새 값을 만든다 (`sort()` 대신 `toSorted()`) |
| 실패 가능성을 숨기지 않기 | 조용히 기본값을 주지 말고 예외를 던지거나 `undefined`·유니온 타입으로 드러낸다 |
| `any` 금지, `as`·`!`는 꼭 필요할 때만 | 타입 검사를 우회하면 동작을 예측할 수 없다 |

## 3. 응집도: 함께 바뀌는 코드는 함께 둔다

### 3-1. 기능 단위로 모으기

- 기능 폴더에 모은다: `features/login/`, `features/home/` …
- 한 화면에서만 쓰는 컴포넌트·훅·타입은 그 화면 폴더에 두고 밖으로 내보내지 않는다.

### 3-2. 폼: 의존성에 따라 검증 단위를 고른다

| 상황 | 검증 단위 |
|---|---|
| 필드끼리 의존 (비밀번호 ↔ 비밀번호 확인, 시작일 ↔ 종료일) | 폼 단위 |
| 필드가 독립 (이메일 형식, 닉네임 길이) | 필드 단위 |

```ts
// 폼 단위: 필드 간 의존
function validateSignUp({ password, passwordConfirm }: SignUpForm) {
  if (password !== passwordConfirm) {
    return { passwordConfirm: '비밀번호가 일치하지 않습니다' }
  }
  return {}
}

// 필드 단위: 독립 검증
function isEmailValid(email: string) {
  return email.includes('@')
}
```

## 4. 결합도: 바꿀 때 영향 범위를 좁게

### 4-1. 비슷하다는 이유만으로 공통화 금지

겉모습이 비슷해도 바뀌는 이유가 다르면 따로 둔다.

```tsx
// ❌ 옵션이 계속 붙는 만능 버튼
<CommonButton variant="primary" size="md" hasIcon={false} isRounded textColor="ink" />

// ✅ 화면마다 필요한 만큼만
<button type="button" className="detail-button" onClick={handleDetailClick}>
  알아보기
</button>
```

색상·폰트·간격 토큰처럼 디자인 시스템이 바뀔 때만 바뀌는 기반은 공통화해도 된다.

### 4-2. 페이지마다 달라질 여지가 있으면 중복 허용

- 지금 같아도 앞으로 따로 바뀔 수 있으면 따로 둔다. 잘못 묶인 의존성이 중복 몇 줄보다 비싸다.
- 의존성은 전역에서 바로 꺼내지 말고 props나 Context로 받는다.
- 밖에서 쓸 필요 없는 것은 `export`하지 않는다.

## 5. 기준끼리 충돌할 때

어떤 기준을 왜 우선했는지 `docs/DECISIONS.md`에 기록한다. (형식은 해당 파일 참고)
