import type { ReactNode } from 'react'
import { type MyInfo, ROLE_LABEL } from '@/entities/session'
import { Avatar } from '@/shared/ui/avatar'
import { Badge } from '@/shared/ui/badge'
import infoIcon from '@/shared/assets/icons/line/info.svg'
import { formatDate, formatDateTime } from '@/shared/lib'
import * as styles from './MyPage/MyPage.css'

const NOTICE_ICON_SIZE_PX = 14
const EMPTY_TEXT = '-'

type Props = {
  myInfo: MyInfo
}

// 본인 정보: 왼쪽 사진·이름, 오른쪽 항목 두 칸씩
export default function ProfileCard({ myInfo }: Props) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>본인 정보</h2>
      </div>
      <div className={styles.card}>
        <div className={styles.profileBody}>
          <div className={styles.profileSide}>
            <Avatar name={myInfo.name} src={myInfo.profileImageUrl} size="xlarge" />
            <p className={styles.profileName}>{myInfo.name}</p>
            <p className={styles.profileNumber}>{myInfo.employeeNumber}</p>
            <Badge tone="neutral">{ROLE_LABEL[myInfo.role]}</Badge>
          </div>

          <div className={styles.profileMain}>
            <dl className={styles.infoGrid}>
              <InfoItem label="이메일">{myInfo.email}</InfoItem>
              <InfoItem label="소속">
                {myInfo.tenancyName} ({myInfo.tenancyCode})
              </InfoItem>
              <InfoItem label="Role">{myInfo.role}</InfoItem>
              <InfoItem label="직급">{myInfo.position ?? EMPTY_TEXT}</InfoItem>
              <InfoItem label="가입일">{formatDate(myInfo.createdAt)}</InfoItem>
              <InfoItem label="마지막 로그인">{formatDateTime(myInfo.lastLoginAt)}</InfoItem>
            </dl>

            {/* 관리자는 본인이 시스템 관리자라 문의 안내를 숨김 */}
            {myInfo.role !== 'ADMIN' && (
              <p className={styles.notice}>
                <img
                  src={infoIcon}
                  alt=""
                  width={NOTICE_ICON_SIZE_PX}
                  height={NOTICE_ICON_SIZE_PX}
                />
                본인 정보 수정은 관리자에게 문의해 주세요.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

// 라벨 | 값 한 줄
function InfoItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.infoItem}>
      <dt className={styles.infoLabel}>{label}</dt>
      <dd className={styles.infoValue}>{children}</dd>
    </div>
  )
}
