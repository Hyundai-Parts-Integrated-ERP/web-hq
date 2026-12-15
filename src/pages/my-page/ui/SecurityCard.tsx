import lockIcon from '@/shared/assets/icons/line/lock.svg'
import { formatDate } from '@/shared/lib'
import { Button } from '@/shared/ui/button'
import ChangePasswordModal from './ChangePasswordModal'
import * as styles from './MyPage/MyPage.css'

const LOCK_ICON_SIZE_PX = 20

type Props = {
  passwordChangedAt: string | null
}

// 보안: 비밀번호 마지막 변경일 + 변경 버튼
export default function SecurityCard({ passwordChangedAt }: Props) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>보안</h2>
      </div>
      <div className={styles.card}>
        <div className={styles.security}>
          <img src={lockIcon} alt="" width={LOCK_ICON_SIZE_PX} height={LOCK_ICON_SIZE_PX} />
          <div className={styles.securityText}>
            <span className={styles.securityLabel}>비밀번호</span>
            <span>마지막 변경 : {formatDate(passwordChangedAt)}</span>
          </div>
          <ChangePasswordModal
            trigger={
              <Button variant="navy" size="medium">
                비밀번호 변경
              </Button>
            }
          />
        </div>
      </div>
    </section>
  )
}
