# DECISIONS.md

코드 품질 기준이 충돌했거나 되돌리기 어려운 결정을 했을 때, 아래 형식으로 기록한다.

```markdown
## YYYY-MM-DD 제목
- 상황: 무엇을 결정해야 했는지
- 충돌: 어떤 기준끼리 부딪혔는지 (예: 응집도 vs 결합도)
- 결정: 무엇을 우선했는지
- 이유: 왜 그렇게 했는지
```

## 2026-12-07 access token은 모듈 변수에 보관
- 상황: 웹 인증에서 access token을 어디에 둘지 정해야 했음
- 충돌: 결합도(4-2 의존성은 props·Context로 받기) vs 보안
- 결정: refresh token은 서버가 HttpOnly 쿠키로 관리하고, access token은 `shared/api/client.ts`의 모듈 변수에만 보관
- 이유: localStorage에 두면 XSS로 탈취될 수 있음. axios 인터셉터는 React 밖에서 실행돼 Context를 쓸 수 없음

## 2026-12-07 로그인 상태 복원은 렌더링 전에 전역 저장소에 기록
- 상황: 새로고침하면 메모리의 토큰과 사용자 정보가 사라져 로그인 상태를 다시 채워야 했음
- 충돌: 결합도(4-2 전역에서 바로 꺼내지 않기) vs 사용성
- 결정: `restoreSession`이 첫 렌더링 전에 refresh → `/me`를 호출하고 `getDefaultStore()`로 `userAtom`에 직접 저장
- 이유: React 밖에서 실행해야 첫 화면부터 로그인 여부가 정해져 로그인 화면이 깜빡이지 않고 Guard 판단도 한 번에 끝남
