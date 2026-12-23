import { useState } from 'react'
import * as styles from './Avatar.css'

type Props = {
  // 프로필 사진 주소. 없거나 불러오지 못하면 사람 아이콘으로 보여 줌
  src?: string | null
  size?: 'small' | 'large' | 'xlarge'
}

export default function Avatar({ src, size = 'small' }: Props) {
  // 사진 주소가 깨졌을 때 빈 동그라미 대신 사람 아이콘으로 돌아감
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = !!src && src !== failedSrc

  return (
    <span className={styles.avatar[size]} aria-hidden>
      {showImage ? (
        <img src={src} alt="" className={styles.image} onError={() => setFailedSrc(src)} />
      ) : (
        <PersonIcon />
      )}
    </span>
  )
}

// 사람 아이콘: 글자색(currentColor)을 따라가서 크기별 색 지정 없이 아바타 색과 같게 보임
function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={styles.icon}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-3.87 3.58-7 8-7s8 3.13 8 7v1H4v-1Z" />
    </svg>
  )
}
