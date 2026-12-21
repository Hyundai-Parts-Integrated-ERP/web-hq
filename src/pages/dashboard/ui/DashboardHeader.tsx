import { useIsFetching, useQueryClient } from '@tanstack/react-query'
import refreshIcon from '@/shared/assets/icons/line/refresh.svg'
import { dashboardKeys } from '../api/dashboardQuery'
import { formatGeneratedAt } from '../model/format'
import * as styles from './DashboardPage.css'

const ICON_SIZE_PX = 18

type Props = {
  title: string // 본사 "대시보드", 지점 "지점 현황" (사이드바 메뉴 이름과 같음)
  generatedAt?: string
}

// 제목 | 오른쪽 기준 시각 + 새로고침 (카드, 차트, 할 일을 한 번에 다시 받음)
export default function DashboardHeader({ title, generatedAt }: Props) {
  const queryClient = useQueryClient()
  const isFetching = useIsFetching({ queryKey: dashboardKeys.all }) > 0
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>{title}</h1>
      <div className={styles.headerRight}>
        {generatedAt && (
          <span className={styles.generatedAt}>{formatGeneratedAt(generatedAt)}</span>
        )}
        <button
          type="button"
          className={styles.iconButton}
          onClick={() =>
            void queryClient.refetchQueries({ queryKey: dashboardKeys.all, type: 'active' })
          }
          disabled={isFetching}
          aria-label={`${title} 새로고침`}
        >
          <img src={refreshIcon} alt="" width={ICON_SIZE_PX} height={ICON_SIZE_PX} />
        </button>
      </div>
    </header>
  )
}
