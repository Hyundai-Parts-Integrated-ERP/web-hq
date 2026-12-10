import { useState } from 'react'
import * as styles from './Avatar.css'

type Props = {
  name: string
  /** 프로필 사진 주소. 없거나 불러오지 못하면 이름 첫 글자로 보여 줌 */
  src?: string | null
  size?: 'small' | 'large' | 'xlarge'
}

export default function Avatar({ name, src, size = 'small' }: Props) {
  // 사진 주소가 깨졌을 때 빈 동그라미 대신 첫 글자로 돌아감
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = !!src && src !== failedSrc

  return (
    <span className={styles.avatar[size]} aria-hidden>
      {showImage ? (
        <img src={src} alt="" className={styles.image} onError={() => setFailedSrc(src)} />
      ) : (
        name.charAt(0)
      )}
    </span>
  )
}
