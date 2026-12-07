import logoutIcon from '@/shared/assets/icons/line/logout.svg'
import { useLogout } from '../model/useLogout'
import * as styles from './LogoutButton.css'

export default function LogoutButton() {
  const { mutate, isPending } = useLogout()

  return (
    <button type="button" className={styles.button} onClick={() => mutate()} disabled={isPending}>
      <img src={logoutIcon} alt="" width={16} height={16} />
      로그아웃
    </button>
  )
}
