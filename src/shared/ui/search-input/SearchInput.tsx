import type { ComponentProps } from 'react'
import searchIcon from '../../assets/icons/line/search.svg'
import * as styles from './SearchInput.css'

const ICON_SIZE_PX = 18

type Props = Omit<ComponentProps<'input'>, 'type'> & {
  // 화면에 label이 없어서 읽어 줄 이름
  'aria-label': string
}

// 목록 위 필터 줄에 들어가는 검색창
export default function SearchInput({ className, ...props }: Props) {
  return (
    <div className={className ? `${styles.wrapper} ${className}` : styles.wrapper}>
      <img
        src={searchIcon}
        alt=""
        width={ICON_SIZE_PX}
        height={ICON_SIZE_PX}
        className={styles.icon}
      />
      <input type="search" className={styles.input} {...props} />
    </div>
  )
}
