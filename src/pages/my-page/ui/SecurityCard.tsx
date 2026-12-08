import lockIcon from '@/shared/assets/icons/line/lock.svg'
import { formatDate } from '@/shared/lib'
import ChangePasswordModal from './ChangePasswordModal'
import * as styles from './MyPage.css'

const LOCK_ICON_SIZE_PX = 24

type Props = {
  passwordChangedAt: string | null
}

export default function SecurityCard({ passwordChangedAt }: Props) {
  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>보안</h2>
      <div className={styles.security}>
        <img src={lockIcon} alt="" width={LOCK_ICON_SIZE_PX} height={LOCK_ICON_SIZE_PX} />
        <div className={styles.securityText}>
          <span className={styles.securityLabel}>비밀번호</span>
          <span>마지막 변경: {formatDate(passwordChangedAt)}</span>
        </div>
        <ChangePasswordModal
          trigger={
            <button type="button" className={styles.securityButton}>
              변경
            </button>
          }
        />
      </div>
    </section>
  )
}
