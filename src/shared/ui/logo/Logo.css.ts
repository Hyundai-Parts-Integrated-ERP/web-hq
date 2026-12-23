import { styleVariants } from '@vanilla-extract/css'

const LOGO_MEDIUM_WIDTH_PX = 160
const LOGO_SMALL_WIDTH_PX = 80

// medium: 로그인·비밀번호 변경 화면, small: 사이드바
// 높이는 auto로 두어 로고 비율(약 2:1)을 유지
export const logo = styleVariants({
  medium: { display: 'block', width: LOGO_MEDIUM_WIDTH_PX, height: 'auto' },
  small: { display: 'block', width: LOGO_SMALL_WIDTH_PX, height: 'auto' },
})
