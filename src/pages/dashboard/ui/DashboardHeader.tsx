import { useIsFetching, useQueryClient } from '@tanstack/react-query'
import refreshIcon from '@/shared/assets/icons/line/refresh.svg'
import { dashboardKeys } from '../api/dashboardQuery'
import { formatGeneratedAt } from '../model/format'
import * as styles from './DashboardPage.css'

const ICON_SIZE_PX = 18

// 제목 | 오른쪽 기준 시각 + 새로고침 (카드, 차트, 할 일을 한 번에 다시 받음)
export default function DashboardHeader({ generatedAt }: { generatedAt?: string }) {
  const queryClient = useQueryClient()
  const isFetching = useIsFetching({ queryKey: dashboardKeys.all }) > 0
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>대시보드</h1>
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
          aria-label="대시보드 새로고침"
        >
          <img src={refreshIcon} alt="" width={ICON_SIZE_PX} height={ICON_SIZE_PX} />
        </button>
      </div>
    </header>
  )
}
