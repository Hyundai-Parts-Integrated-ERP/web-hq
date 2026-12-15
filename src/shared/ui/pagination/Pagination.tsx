import leftIcon from '../../assets/icons/line/left.svg'
import rightIcon from '../../assets/icons/line/right.svg'
import * as styles from './Pagination.css'

const ARROW_ICON_SIZE_PX = 16
// 한 번에 보이는 페이지 번호 개수
const VISIBLE_PAGE_COUNT = 5

type Props = {
  // 현재 페이지. 서버 응답(Spring Page의 number)과 같이 0부터 시작
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  disabled?: boolean // 새 목록을 받는 중 => 이전 목록의 페이지 수로 이동하지 않게
  className?: string
}

// 현재 페이지가 가운데 오도록 보여 줄 번호 목록을 만듦
function getVisiblePages(page: number, totalPages: number) {
  const count = Math.min(VISIBLE_PAGE_COUNT, totalPages)
  const start = Math.min(Math.max(page - Math.floor(VISIBLE_PAGE_COUNT / 2), 0), totalPages - count)
  return Array.from({ length: count }, (_, index) => start + index)
}

export default function Pagination({
  page,
  totalPages,
  onPageChange,
  disabled = false,
  className,
}: Props) {
  // 결과가 없거나 한 페이지뿐이어도 1페이지를 보여주고 화살표만 비활성화
  const pageCount = Math.max(totalPages, 1)
  const isFirst = page === 0
  const isLast = page >= pageCount - 1

  return (
    <nav
      aria-label="페이지 이동"
      className={className ? `${styles.pagination} ${className}` : styles.pagination}
    >
      <button
        type="button"
        className={styles.arrow}
        onClick={() => onPageChange(page - 1)}
        disabled={isFirst || disabled}
        aria-label="이전 페이지"
      >
        <img src={leftIcon} alt="" width={ARROW_ICON_SIZE_PX} height={ARROW_ICON_SIZE_PX} />
      </button>

      {getVisiblePages(page, pageCount).map((pageIndex) => (
        <button
          key={pageIndex}
          type="button"
          className={styles.pageNumber}
          onClick={() => onPageChange(pageIndex)}
          disabled={disabled}
          aria-current={pageIndex === page ? 'page' : undefined}
        >
          {pageIndex + 1}
        </button>
      ))}

      <button
        type="button"
        className={styles.arrow}
        onClick={() => onPageChange(page + 1)}
        disabled={isLast || disabled}
        aria-label="다음 페이지"
      >
        <img src={rightIcon} alt="" width={ARROW_ICON_SIZE_PX} height={ARROW_ICON_SIZE_PX} />
      </button>
    </nav>
  )
}
