# commit.md

## 커밋
형식: `<type>: <제목>`
- 콜론 뒤에 공백 필수
- type은 영어 소문자, 제목은 한글
- 제목은 30자 이내, 끝에 마침표 금지
- 예: `feat: 로그인 폼 추가`

### type
| type | 용도 |
|---|---|
| feat | 기능 추가 (새 UI 포함) |
| fix | 버그 수정 (UI 깨짐 포함) |
| docs | 문서 |
| style | 동작에 영향 없는 코드 서식 (CSS 변경 아님) |
| refactor | 동작은 그대로, 구조 개선 |
| test | 테스트 |
| perf | 성능 개선 |
| build | 의존성 설치, 빌드 설정 변경 |
| ci | CI·배포 설정 |
| chore | 린터 설정 등 기타 작업 |
| revert | 커밋 되돌리기 |

### 원칙
- 한 커밋에는 한 가지 변경만
- `--no-verify` 사용 금지

## 이슈
- 작업 전에 이슈를 먼저 만들고, 그 번호를 브랜치와 PR에 사용
- 본문은 `.github/ISSUE_TEMPLATE/custom-issue.md`

## 브랜치
- `main`: 배포(릴리즈) 브랜치
- `dev`: 개발 통합 브랜치, GitHub 기본(default) 브랜치
- `feature/<이슈번호>-<동사>-<기능>`: 기능 작업 (예: `feature/1-add-landing`)
- `fix/<이슈번호>-<동사>-<대상>`: 버그 수정 (예: `fix/12-correct-login-redirect`)

규칙
- 작업 브랜치는 `dev`에서 생성
- 동사와 기능은 영어 소문자, 단어는 `-`로 연결
- `main`, `dev`에 직접 push 금지 (저장소 최초 설정은 예외)

## PR
- 제목: `[#이슈번호] <type>: <요약>` (예: `[#1] feat: 랜딩 페이지 1차`)
- 본문은 `.github/pull_request_template.md`, `Closes #<이슈번호>` 필수
- 병합: `feature/*`, `fix/*` → `dev`
- 릴리즈: `dev` → `main` (기능 묶음 완료 시점, 제목 `release: <요약>`, 이슈 번호·Closes 생략)
- 병합 전 `pnpm lint`, `pnpm build` 통과

> `Closes #번호`는 기본 브랜치로 병합될 때만 이슈를 닫는다. 그래서 기본 브랜치를 `dev`로 둔다.
