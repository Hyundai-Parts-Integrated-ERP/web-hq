import logoutIcon from '@/shared/assets/icons/line/logout.svg'
import { useLogout } from '../../model/useLogout'
import * as styles from './LogoutButton.css'

type Props = {
  /** 다른 요청이 끝나기 전까지 로그아웃을 막을 때 사용 */
  disabled?: boolean
}

export default function LogoutButton({ disabled = false }: Props) {
  const { mutate, isPending } = useLogout()

  return (
    <button
      type="button"
      className={styles.button}
      onClick={() => mutate()}
      disabled={disabled || isPending}
    >
      <img src={logoutIcon} alt="" width={16} height={16} />
      로그아웃
    </button>
  )
}
