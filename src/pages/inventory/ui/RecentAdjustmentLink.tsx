import { useQuery } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { Link } from 'react-router'
import rightIcon from '@/shared/assets/icons/line/right.svg'
import { ROUTES } from '@/shared/config'
import { stockSummaryQueryOptions } from '../api/inventoryQuery'
import { formatQuantity } from '../model/format'
import * as styles from './InventoryPage/InventoryPage.css'

const RECENT_DAYS = 7 // 서버 adjustmentCountLast7Days와 같은 기간
const ICON_SIZE_PX = 14

// 화면 제목 아래 작은 링크: 최근 7일 조정 N건 > => 재고 변동 이력(조정, 최근 7일)
// 표 조건과 상관없는 전체(지점은 자기 지점) 숫자라 표 카드 밖에 둠
// 받기 전, 실패하면 글자 없이 줄 높이만 둠 => 아래 표 카드가 밀려 내려가지 않게. 주 기능이 아니라 오류 안내는 생략함
export default function RecentAdjustmentLink() {
  const { data } = useQuery(stockSummaryQueryOptions())
  if (!data) return <span className={styles.recentAdjustmentPlaceholder} aria-hidden />

  const params = new URLSearchParams({
    types: 'ADJUST',
    from: dayjs().subtract(RECENT_DAYS, 'day').format('YYYY-MM-DD'),
  })

  return (
    <Link className={styles.recentAdjustmentLink} to={`${ROUTES.inventoryHistory}?${params}`}>
      최근 {RECENT_DAYS}일 조정
      <span className={styles.recentAdjustmentCount}>
        {formatQuantity(data.adjustmentCountLast7Days)}건
      </span>
      <img src={rightIcon} alt="" width={ICON_SIZE_PX} height={ICON_SIZE_PX} />
    </Link>
  )
}
