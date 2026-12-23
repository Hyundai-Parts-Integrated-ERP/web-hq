import { globalFontFace } from '@vanilla-extract/css'
import pretendardUrl from '@/shared/assets/fonts/PretendardVariable.woff2'

globalFontFace('Pretendard', {
  src: `url(${pretendardUrl}) format('woff2')`,
  fontWeight: '45 920',
  fontDisplay: 'swap',
})
