import { useQuery } from '@tanstack/react-query'
import { type MyInfo, myInfoQueryOptions } from '@/entities/session'
import ProfileCard from './ProfileCard'
import SecurityCard from './SecurityCard'
import * as styles from './MyPage.css'

export default function MyPage() {
  const { data: myInfo, isPending, isError } = useQuery(myInfoQueryOptions)

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.title}>마이페이지</h1>
        <p className={styles.description}>수정이 필요하시면 시스템 관리자에게 문의해 주세요.</p>
      </div>

      <MyPageContent myInfo={myInfo} isPending={isPending} isError={isError} />
    </div>
  )
}

type ContentProps = {
  myInfo: MyInfo | undefined
  isPending: boolean
  isError: boolean
}

//불러오는 중 / 실패 / 성공 화면
function MyPageContent({ myInfo, isPending, isError }: ContentProps) {
  if (isPending) return <p className={styles.message}>정보를 불러오는 중입니다.</p>
  if (isError || !myInfo) {
    return <p className={styles.message}>정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>
  }

  return (
    <div className={styles.columns}>
      <div className={styles.mainColumn}>
        <ProfileCard myInfo={myInfo} />
      </div>
      <div className={styles.sideColumn}>
        <SecurityCard passwordChangedAt={myInfo.passwordChangedAt} />
      </div>
    </div>
  )
}
