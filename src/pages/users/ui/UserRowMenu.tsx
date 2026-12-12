import { DropdownMenu } from 'radix-ui'
import lockIcon from '@/shared/assets/icons/line/lock.svg'
import moreIcon from '@/shared/assets/icons/line/more.svg'
import resetIcon from '@/shared/assets/icons/line/reset.svg'
import rightIcon from '@/shared/assets/icons/line/right.svg'
import { useMenuCloseFocus } from '@/shared/lib'
import { STATUS_LABEL } from '../model/constants'
import type { AdminUserSummary } from '../model/types'
import * as styles from './UserRowMenu.css'

const ICON_SIZE_PX = 18
const MENU_ICON_SIZE_PX = 16
const MENU_OFFSET_PX = 4

export type UserRowAction = 'detail' | 'suspend' | 'activate' | 'resetPassword'

type Props = {
  user: AdminUserSummary
  isMe: boolean // 로그인한 본인 줄
  onAction: (action: UserRowAction, user: AdminUserSummary) => void
}

function getSuspendBlockedReason(isMe: boolean, isSuspended: boolean) {
  if (isMe) return '본인'
  if (isSuspended) return '정지 상태'
  return undefined
}

// 줄 끝 ⋯ 버튼 => 상세, 정지, 정지 해제, 비밀번호 초기화
// 키보드 이동, ESC·바깥 클릭 닫기, 포커스 처리는 Radix DropdownMenu가 담당
export default function UserRowMenu({ user, isMe, onAction }: Props) {
  const isSuspended = user.status === 'SUSPENDED'
  // 마우스로 열고 닫으면 ⋯ 버튼에 포커스 테두리가 남지 않게 (키보드로 열었을 때는 남김)
  const { triggerProps, onCloseAutoFocus } = useMenuCloseFocus()

  // 할 수 없는 동작은 숨기지 않고 비활성화 + 이유 표시 => 왜 안 되는지 알 수 있게
  const suspendBlockedReason = getSuspendBlockedReason(isMe, isSuspended)
  const activateBlockedReason = isSuspended ? undefined : `${STATUS_LABEL[user.status]} 상태`
  const resetBlockedReason = isMe ? '본인' : undefined // 본인 비밀번호는 마이페이지에서 변경

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className={styles.trigger}
        aria-label={`${user.name} 메뉴`}
        {...triggerProps}
      >
        <img src={moreIcon} alt="" width={ICON_SIZE_PX} height={ICON_SIZE_PX} />
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className={styles.content}
          align="end"
          sideOffset={MENU_OFFSET_PX}
          onCloseAutoFocus={onCloseAutoFocus}
        >
          <DropdownMenu.Item className={styles.item} onSelect={() => onAction('detail', user)}>
            <span className={styles.label}>
              <img src={rightIcon} alt="" width={MENU_ICON_SIZE_PX} height={MENU_ICON_SIZE_PX} />
              상세
            </span>
          </DropdownMenu.Item>

          <DropdownMenu.Item
            className={suspendBlockedReason ? styles.item : `${styles.item} ${styles.dangerItem}`}
            disabled={!!suspendBlockedReason}
            onSelect={() => onAction('suspend', user)}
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
            onSelect={() => onAction('activate', user)}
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
            onSelect={() => onAction('resetPassword', user)}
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
