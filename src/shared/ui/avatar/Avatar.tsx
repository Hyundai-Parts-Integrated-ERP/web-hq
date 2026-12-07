import * as styles from './Avatar.css'

type Props = {
  name: string
  size?: 'small' | 'large'
}

// 우선 사진 대신 이름의 첫 글자로 보여주기(추후 디자인 작업할 때 사진을 넣는 방향성으로)
export default function Avatar({ name, size = 'small' }: Props) {
  return (
    <span className={styles.avatar[size]} aria-hidden>
      {name.charAt(0)}
    </span>
  )
}
