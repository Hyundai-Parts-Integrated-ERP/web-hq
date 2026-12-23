import logoNavy from '../../assets/logos/allright-navy.webp'
import logoWhite from '../../assets/logos/allright-white.webp'
import * as styles from './Logo.css'

type Props = {
  // navy: 밝은 배경, white: 어두운 배경(로그인 화면, 사이드바)
  color?: 'navy' | 'white'
  size?: 'medium' | 'small'
}

const sources = {
  navy: logoNavy,
  white: logoWhite,
}

export default function Logo({ color = 'navy', size = 'medium' }: Props) {
  return <img src={sources[color]} alt="AllRight" className={styles.logo[size]} />
}
