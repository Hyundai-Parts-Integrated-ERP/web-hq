import type { MyInfo, UserStatus } from '@/entities/session'
import { Badge, type BadgeTone } from '@/shared/ui/badge'
import { Avatar } from '@/shared/ui/avatar'
import bulbIcon from '@/shared/assets/icons/line/bulb.svg'
import { formatDate, formatDateTime } from '@/shared/lib'
import * as styles from './MyPage.css'
import type { ReactNode } from 'react'

const EMPTY_TEXT = '-'
const NOTICE_ICON_SIZE_PX = 16

const STATUS_BADGE: Record<UserStatus, { label: string; tone: BadgeTone }> = {
  ACTIVE: { label: '활성', tone: 'success' },
  PENDING: { label: '비밀번호 변경 대기', tone: 'warning' },
  SUSPENDED: { label: '정지', tone: 'danger' },
}

type Props = {
  myInfo: MyInfo
}

export default function ProfileCard({ myInfo }: Props) {
  const position = myInfo.position ?? EMPTY_TEXT
  const status = STATUS_BADGE[myInfo.status]

  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>본인 정보</h2>

      <div className={styles.profile}>
        <Avatar name={myInfo.name} src={myInfo.profileImageUrl} size="large" />
        <div className={styles.profileText}>
          <p className={styles.profileName}>
            {myInfo.name}
            <Badge>{myInfo.role}</Badge>
          </p>
          <p className={styles.profileSub}>
            {myInfo.tenancyName} · {position}
          </p>
        </div>
      </div>

      <dl className={styles.infoGrid}>
        <InfoItem label="이름">{myInfo.name}</InfoItem>
        <InfoItem label="사번">{myInfo.employeeNumber}</InfoItem>
        <InfoItem label="소속">{myInfo.tenancyName}</InfoItem>
        <InfoItem label="Role">{myInfo.role}</InfoItem>
        <InfoItem label="직급">{position}</InfoItem>
        <InfoItem label="가입일">{formatDate(myInfo.createdAt)}</InfoItem>
        <InfoItem label="마지막 로그인">{formatDateTime(myInfo.lastLoginAt)}</InfoItem>
        <InfoItem label="상태">
          <Badge tone={status.tone}>{status.label}</Badge>
        </InfoItem>
      </dl>

      <p className={styles.notice}>
        <img src={bulbIcon} alt="" width={NOTICE_ICON_SIZE_PX} height={NOTICE_ICON_SIZE_PX} />
        본인 정보 수정은 시스템 관리자에게 문의해 주세요.
      </p>
    </section>
  )
}

// 해당 카드에서만 쓰는 항목 한칸
function InfoItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.infoItem}>
      <dt className={styles.infoLabel}>{label}</dt>
      <dd className={styles.infoValue}>{children}</dd>
    </div>
  )
}
