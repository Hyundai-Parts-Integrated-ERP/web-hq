import symbolBlue from '../../assets/logos/symbol-blue.png'
import symbolWhite from '../../assets/logos/symbol-white.png'
import wordmarkBlue from '../../assets/logos/wordmark-blue.svg'
import wordmarkWhite from '../../assets/logos/wordmark-white.svg'
import * as styles from './Logo.css'

type Props = {
  color?: 'blue' | 'white'
  size?: 'medium' | 'small'
}

export default function Logo({ color = 'blue', size = 'medium' }: Props) {
  const { symbol, wordmark } = sources[color]

  return (
    <div className={`${styles.logo} ${styles.gap[size]}`}>
      <img src={symbol} alt="" className={styles.symbol[size]} />
      <img src={wordmark} alt="AllRight" className={styles.wordmark[size]} />
    </div>
  )
}

const sources = {
  blue: { symbol: symbolBlue, wordmark: wordmarkBlue },
  white: { symbol: symbolWhite, wordmark: wordmarkWhite },
}
