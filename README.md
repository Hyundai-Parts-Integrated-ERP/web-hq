# AllRight 본사 웹

자동차 부품 유통사의 재고·발주·구매를 한곳에서 관리하는 ERP 웹입니다.
본사(관리자, 매니저, 담당자)와 지점이 같은 화면에서 역할에 맞는 메뉴를 씁니다.

![대시보드](docs/images/dashboard.png)

## 시연 영상과 발표 자료

[시연 영상·발표 자료 보기 (Google Drive)](https://drive.google.com/drive/folders/1zwX2bcE8ALpOmfCMSagCIEu9m9YR8fkl)

> 시연 영상은 목업 데이터로 찍었습니다.

## 개발 배경

대상 유통사는 권역 창고 5곳과 직영 지점 약 80곳에서 부품 12,000종을 다루며, 매달 약 5만 건의 재고 이동이 발생합니다.
기존에는 전화, 팩스, 엑셀로 발주와 재고를 관리해 아래와 같은 문제가 있었고, 이를 하나의 시스템으로 옮기는 것을 바탕으로 개발했습니다.

| 기존 업무의 문제 | 개선 방향 |
|---|---|
| 전화, 팩스, 엑셀로 발주를 주고받아 진행 상황을 파악하기 어려움 | 지점 발주 → 본사 승인 → 입고를 시스템 흐름으로 처리 |
| 창고마다 재고를 따로 관리해 어디에 몇 개 있는지 알기 어려움 | 창고·지점 재고를 한 화면에서 실시간으로 확인 |
| 실사 때마다 장부와 실제 재고가 맞지 않고 이력이 남지 않음 | 입고, 출고, 조정 이력을 남겨 부품의 이동을 추적 |

이 저장소는 그중 본사와 지점이 사용하는 웹 화면을 담당합니다.

## 화면

### 대시보드

| 본사 | 지점 |
|---|---|
| ![본사 대시보드](docs/images/dashboard.png) | ![지점 대시보드](docs/images/branch-dashboard.png) |

### 재고

| 재고 현황 | 재고 조정 |
|---|---|
| ![재고 현황](docs/images/inventory.png) | ![재고 조정](docs/images/inventory-adjust.png) |

| 재고 변동 이력 |
|---|
| ![재고 변동 이력](docs/images/inventory-history.png) |

### 기준 정보

| 부품 마스터 | 창고·지점 관리 |
|---|---|
| ![부품 마스터](docs/images/parts.png) | ![창고·지점 관리](docs/images/warehouses.png) |

| 공급사 관리 | 사용자 관리 |
|---|---|
| ![공급사 관리](docs/images/suppliers.png) | ![사용자 관리](docs/images/users.png) |

### 구매 주문 (본사 → 공급사)

| 목록 | 작성 |
|---|---|
| ![구매 주문 목록](docs/images/purchase-orders.png) | ![구매 주문 작성](docs/images/purchase-order-new.png) |

| 상세 |
|---|
| ![구매 주문 상세](docs/images/purchase-order-detail.png) |

### 지점 발주 (지점 → 본사)

| 지점 발주 관리 (본사) | 지점 발주 상세 (본사 승인·거절) |
|---|---|
| ![지점 발주 관리](docs/images/branch-orders.png) | ![지점 발주 상세](docs/images/branch-order-detail.png) |

| 발주 내역 (지점) | 발주 요청 (지점) |
|---|---|
| ![발주 내역](docs/images/my-orders.png) | ![발주 요청](docs/images/my-order-new.png) |

### 로그인, 마이페이지

| 로그인 | 마이페이지 |
|---|---|
| ![로그인](docs/images/login.png) | ![마이페이지](docs/images/my-page.png) |

> 스크린샷은 목업 데이터(MSW)로 찍었습니다.

## 역할별 메뉴

| 메뉴 | ADMIN | HQ_MANAGER | HQ_STAFF | BRANCH_MANAGER · STAFF |
|---|:---:|:---:|:---:|:---:|
| 대시보드, 재고 현황, 재고 변동 이력, 부품 마스터 | ✅ | ✅ | ✅ | ✅ (자기 지점) |
| 창고·지점 관리 | ✅ | ✅ | ✅ (조회) | ✅ (조회) |
| 재고 조정, 안전재고 설정 | ✅ | ✅ | | |
| 지점 발주 관리 | ✅ | ✅ (승인·거절) | ✅ (조회) | |
| 구매 주문 관리 | ✅ | ✅ | ✅ | |
| 공급사 관리 | ✅ | ✅ | | |
| 사용자 관리 | ✅ | | | |
| 발주 내역, 발주 요청 | | | | ✅ |

## 기술 스택

| 구분 | 사용 |
|---|---|
| 기반 | React 19, TypeScript, Vite |
| 구조 | FSD (Feature-Sliced Design) |
| 서버 상태 | TanStack Query, axios |
| 화면 상태 | jotai |
| 폼 | react-hook-form, zod |
| 스타일 | vanilla-extract, Radix UI |
| 표 | TanStack Table |
| 목업 | MSW |
| 품질 | oxlint, Prettier, husky + lint-staged |
| 오류 수집 | Sentry |
| 배포 | Vercel |

## 시작하기

Node.js와 pnpm이 필요합니다.

```bash
pnpm install
pnpm dev
```

기본은 목업(MSW) 데이터로 실행됩니다. 목업 계정은 `src/shared/api/mocks/handlers.ts`에 있습니다.

### 환경 변수 (`.env.local`)

| 이름 | 설명 |
|---|---|
| `VITE_USE_MOCK` | `false`면 목업을 끄고 실제 서버에 요청 |
| `VITE_API_PROXY_TARGET` | 개발 서버에서 `/api` 요청을 보낼 서버 주소 |
| `VITE_API_URL` | 요청 주소 앞에 붙일 서버 주소 (없으면 같은 주소) |
| `VITE_SENTRY_ENABLED`, `VITE_SENTRY_DSN`, `VITE_SENTRY_ENVIRONMENT`, `VITE_SENTRY_RELEASE` | Sentry 설정 |

실제 서버로 실행:

```bash
VITE_USE_MOCK=false VITE_API_PROXY_TARGET=<서버 주소> pnpm dev
```

### 스크립트

| 명령 | 설명 |
|---|---|
| `pnpm dev` | 개발 서버 |
| `pnpm build` | 타입 검사 후 빌드 |
| `pnpm lint` | oxlint 검사 |
| `pnpm format` | Prettier로 정리 |
| `pnpm preview` | 빌드 결과 미리 보기 |

## 폴더 구조

```text
src/
├── app/        # 진입점, 라우터, 전역 Provider, Sentry
├── pages/      # 화면 단위 (dashboard, inventory, purchase-orders, sales-orders ...)
├── widgets/    # 여러 화면이 같이 쓰는 큰 조각 (사이드바, 헤더, 알림)
├── features/   # 사용자 동작 단위 (로그인, 부품 고르기)
├── entities/   # 도메인 상태 (로그인 세션)
└── shared/     # 공통 UI, API 클라이언트, 목업, 디자인 토큰, 유틸
```
