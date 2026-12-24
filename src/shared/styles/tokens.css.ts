import { createGlobalTheme } from '@vanilla-extract/css'

const vars = createGlobalTheme(':root', {
  colors: {
    // 원색
    blue900: '#1849A6',
    blue800: '#1856C2',
    blue700: '#1A64DA',
    blue600: '#2D6AF7',
    blue500: '#2272EB',
    blue400: '#3082F7',
    blue300: '#4592FD',
    blue200: '#64A8FF',
    blue100: '#90C2FF',
    blue50: '#C9E2FF',

    gray950: '#060B1C', // 스플래시 배경
    gray900: '#181F28',
    gray800: '#333C4B',
    gray700: '#4E5968',
    gray600: '#6B7684',
    gray500: '#8B95A1',
    gray400: '#B0B9C1',
    gray300: '#D1D6DB',
    gray200: '#E5E8EB',
    gray100: '#F2F4F7',
    gray50: '#F9FAFB',

    purpleMain: '#6B6BE1',
    purple500: '#A9A9EE',
    purple400: '#C1C1F3',
    purple300: '#DFDFFA',
    purple700: '#4A4AB8', // 연보라 면 위 배지 글자 (purpleMain은 대비가 낮아 작은 글자에 못 씀)

    gradient:
      'linear-gradient(90deg, #CDE4FE 7.2%, #D5E5FF 22.6%, #EBEBFF 49.5%, #DFE1FE 82%, #DADDFE 88.8%, #C8CEFE 100%)',
    hologram:
      'conic-gradient(from 180deg, #E7E7FB 0%, #FFFFFF 5%, #BABCF0 11.3%, #BABCF0 19.4%, #C5E5F6 32.5%, #D4E6FF 41.1%, #BABCF0 45%, #FFFFFF 55.1%, #BABCF0 61.3%, #BCC3F1 69.6%, #BECAF2 75.9%, #C2DBF5 82.1%, #C5E5F6 89%, #DFDFFA 98.3%, #E7E7FB 100%)',

    // 의미 토큰: 화면에서는 이 이름을 우선 사용한다 (피그마 변수 app/*)
    main: '#2043F9', // 주 행동
    mainDisabled: '#BCC7FD',
    banner: '#DDE2FC',
    tint: '#EDF0FE', // 연파랑 면

    red: '#C62828', // 문제, 취소
    redTint: '#FBF0F0', // 문제 배지
    coral: '#EC6344', // 정지 배지 글자 (red보다 부드러운 빨강)
    dangerTint: '#FFEDED', // 취소 면

    amber: '#9A5B00', // 주의 글자
    amberTint: '#FFF3D6', // 주의 면
    orange: '#F6AB53', // 변경 대기 배지 글자
    cream: '#FFFACE', // 변경 대기 배지 면

    green: '#256A4D', // 정상, 활성 글자
    greenTint: '#EEF5F1', // 정상, 활성 배지
    lime: '#1F4A17', // 연두 배지 글자 (진한 초록)
    limeTint: '#DBF2D9', // 연두 배지 면 (#88D480을 30%로 흰색에 섞음)

    // 사이드바 (스플래시와 같은 짙은 남색)
    sidebar: '#060B1C', // 배경
    sidebarHover: '#141A2E', // 마우스 올림, 소속 박스
    sidebarActive: '#1F2640', // 선택된 메뉴
    sidebarText: '#C5CAE0', // 메뉴 글자
    sidebarTextMuted: '#8A91B4', // 그룹 제목, 보조 글자

    background: '#F7F8FD',
    surface: '#FFFFFF', // 카드
    sheet: '#F8FAFF',
    tile: '#F2F4F7', // 입력 면
    secondary: '#E9ECF5',
    border: '#E5E8EB',
    divider: '#D1D6DB',
    scan: '#333C4B',

    text1: '#181F28', // 기본 글자
    text2: '#4E5968', // 설명 글자
    text3: '#5F6A78', // 보조 글자 (연한 면 위에서도 명암 대비 4.5:1 이상)
    textDisabled: '#B0B9C1',
  },
  radius: {
    r8: '8px',
    r12: '12px',
    r16: '16px',
    r28: '28px',
  },
  space: {
    s4: '4px',
    s8: '8px',
    s12: '12px',
    s16: '16px',
    s20: '20px',
    s24: '24px',
    s32: '32px',
  },
  shadow: {
    card: '0 3px 10px rgba(32, 67, 249, 0.07)',
    menu: '0 4px 16px rgba(6, 11, 28, 0.12)', // 드롭다운 메뉴 (Select, 헤더 메뉴)
  },
  fontFamily: {
    base: "'Pretendard Variable', Pretendard, sans-serif", // 조각 글꼴 이름이 'Pretendard Variable'
  },
})

export const { colors, radius, space, shadow, fontFamily } = vars

// style({ ...typography.title }) 형태로 사용한다
export const typography = {
  heading: { fontSize: '24px', lineHeight: '32px', fontWeight: 700 },
  title: { fontSize: '20px', lineHeight: '28px', fontWeight: 700 },
  section: { fontSize: '17px', lineHeight: '24px', fontWeight: 700 },
  bodyBold: { fontSize: '15px', lineHeight: '22px', fontWeight: 700 },
  bodyMedium: { fontSize: '15px', lineHeight: '22px', fontWeight: 500 },
  body: { fontSize: '15px', lineHeight: '22px', fontWeight: 400 },
  labelMedium: { fontSize: '13px', lineHeight: '18px', fontWeight: 500 },
  label: { fontSize: '13px', lineHeight: '18px', fontWeight: 400 },
  badge: { fontSize: '12px', lineHeight: '16px', fontWeight: 600 },
  caption: { fontSize: '12px', lineHeight: '16px', fontWeight: 400 },
} as const
