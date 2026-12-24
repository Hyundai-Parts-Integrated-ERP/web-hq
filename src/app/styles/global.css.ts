import { globalStyle } from '@vanilla-extract/css'
import { colors, fontFamily, typography } from '@/shared/styles/tokens.css'

globalStyle('*, *::before, *::after', {
  boxSizing: 'border-box',
})

globalStyle('body', {
  margin: 0,
  backgroundColor: colors.background,
  color: colors.text1,
  fontFamily: fontFamily.base,
  ...typography.body,
})

globalStyle('button, input, textarea, select', {
  font: 'inherit',
})

// 누를 수 있는 요소는 손가락 커서, 그 밖은 기본 화살표 (비활성은 각 컴포넌트에서 금지 표시)
// 버튼, 링크, 탭, 메뉴 항목, 목록 선택지, 체크박스·라디오·스위치, 줄 클릭 표의 줄(data-clickable)
// 라벨은 넣지 않음: 입력 칸 이름표는 누를 곳이 아니고, 체크박스·라디오 옆 글자는 컴포넌트가 연결된 칸의 비활성 여부를 보고 정함
const CLICKABLE = [
  'button',
  'a[href]',
  'select',
  'summary',
  '[role="button"]',
  '[role="tab"]',
  '[role="menuitem"]',
  '[role="menuitemradio"]',
  '[role="menuitemcheckbox"]',
  '[role="option"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="switch"]',
  '[data-clickable]',
]
const ENABLED = ':not(:disabled):not([aria-disabled="true"]):not([data-disabled])'

globalStyle(CLICKABLE.map((selector) => `${selector}${ENABLED}`).join(', '), {
  cursor: 'pointer',
})
