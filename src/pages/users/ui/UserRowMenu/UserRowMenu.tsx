import { useRef } from 'react'
import { DropdownMenu } from 'radix-ui'
import lockIcon from '@/shared/assets/icons/line/lock.svg'
import moreIcon from '@/shared/assets/icons/line/more.svg'
import resetIcon from '@/shared/assets/icons/line/reset.svg'
import rightIcon from '@/shared/assets/icons/line/right.svg'
import { useMenuCloseFocus } from '@/shared/lib'
import { STATUS_LABEL } from '../../model/constants'
import type { AdminUserSummary } from '../../model/types'
import * as styles from './UserRowMenu.css'

const ICON_SIZE_PX = 18
const MENU_ICON_SIZE_PX = 16
const MENU_OFFSET_PX = 4

export type UserRowAction = 'detail' | 'suspend' | 'activate' | 'resetPassword'

type Props = {
  user: AdminUserSummary
  onAction: (action: UserRowAction, user: AdminUserSummary) => void
  disabled?: boolean // 새 목록을 받는 중 => 이전 목록의 사용자에게 작업하지 않게
}

// 서버가 막는 경우를 메뉴에서도 미리 비활성화 => 눌러 보고 오류를 받지 않게
// ADMIN 계정은 상태 변경, 비밀번호 재발급 불가 (ADMIN_NOT_MODIFIABLE)
function getSuspendBlockedReason(isAdmin: boolean, isSuspended: boolean) {
  if (isAdmin) return '관리자 계정'
  if (isSuspended) return '정지 상태'
  return undefined
}

// 정지된 사용자는 재발급 불가 (SUSPENDED_USER_PASSWORD_RESET) => 먼저 정지 해제
function getResetBlockedReason(isAdmin: boolean, isSuspended: boolean) {
  if (isAdmin) return '관리자 계정'
  if (isSuspended) return '정지 해제 후 가능'
  return undefined
}

// 줄 끝 ⋯ 버튼 => 상세, 정지, 정지 해제, 비밀번호 초기화
// 상세는 줄 클릭으로도 열림 => 메뉴의 상세는 키보드로 열 때 사용
// 키보드 이동, ESC·바깥 클릭 닫기, 포커스 처리는 Radix DropdownMenu가 담당
export default function UserRowMenu({ user, onAction, disabled = false }: Props) {
  const isAdmin = user.role === 'ADMIN'
  const isSuspended = user.status === 'SUSPENDED'
  // 마우스로 열고 닫으면 ⋯ 버튼에 포커스 테두리가 남지 않게 (키보드로 열었을 때는 남김)
  const { triggerProps, onCloseAutoFocus } = useMenuCloseFocus()

  // 할 수 없는 동작은 숨기지 않고 비활성화 + 이유 표시 => 왜 안 되는지 알 수 있게
  const suspendBlockedReason = getSuspendBlockedReason(isAdmin, isSuspended)
  const activateBlockedReason = isSuspended ? undefined : `${STATUS_LABEL[user.status]} 상태`
  const resetBlockedReason = getResetBlockedReason(isAdmin, isSuspended)

  // 고른 동작은 메뉴가 완전히 닫힌 뒤 실행
  // => 모달이 메뉴보다 먼저 열리면 모달을 닫을 때 포커스가 ⋯ 버튼으로 돌아오지 못함
  const selectedActionRef = useRef<UserRowAction | null>(null)

  const handleCloseAutoFocus = (event: Event) => {
    onCloseAutoFocus(event)
    const action = selectedActionRef.current
    selectedActionRef.current = null
    if (action) onAction(action, user)
  }

  const selectAction = (action: UserRowAction) => () => {
    selectedActionRef.current = action
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className={styles.trigger}
        aria-label={`${user.name} 메뉴`}
        disabled={disabled}
        {...triggerProps}
      >
        <img src={moreIcon} alt="" width={ICON_SIZE_PX} height={ICON_SIZE_PX} />
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className={styles.content}
          align="end"
          sideOffset={MENU_OFFSET_PX}
          onCloseAutoFocus={handleCloseAutoFocus}
        >
          <DropdownMenu.Item className={styles.item} onSelect={selectAction('detail')}>
            <span className={styles.label}>
              <img src={rightIcon} alt="" width={MENU_ICON_SIZE_PX} height={MENU_ICON_SIZE_PX} />
              상세
            </span>
          </DropdownMenu.Item>

          <DropdownMenu.Item
            className={suspendBlockedReason ? styles.item : `${styles.item} ${styles.dangerItem}`}
            disabled={!!suspendBlockedReason}
            onSelect={selectAction('suspend')}
          >
            <span className={styles.label}>
              <img src={lockIcon} alt="" width={MENU_ICON_SIZE_PX} height={MENU_ICON_SIZE_PX} />
              정지
            </span>
            {suspendBlockedReason && <span className={styles.hint}>{suspendBlockedReason}</span>}
          </DropdownMenu.Item>

          <DropdownMenu.Item
            className={styles.item}
            disabled={!!activateBlockedReason}
            onSelect={selectAction('activate')}
          >
            <span className={styles.label}>
              <img src={resetIcon} alt="" width={MENU_ICON_SIZE_PX} height={MENU_ICON_SIZE_PX} />
              정지 해제
            </span>
            {activateBlockedReason && <span className={styles.hint}>{activateBlockedReason}</span>}
          </DropdownMenu.Item>

          <DropdownMenu.Item
            className={styles.item}
            disabled={!!resetBlockedReason}
            onSelect={selectAction('resetPassword')}
          >
            <span className={styles.label}>
              <img src={resetIcon} alt="" width={MENU_ICON_SIZE_PX} height={MENU_ICON_SIZE_PX} />
              비밀번호 초기화
            </span>
            {resetBlockedReason && <span className={styles.hint}>{resetBlockedReason}</span>}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
