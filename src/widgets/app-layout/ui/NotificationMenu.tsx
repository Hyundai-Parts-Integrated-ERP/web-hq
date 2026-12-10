import { DropdownMenu } from 'radix-ui'
import bellIcon from '@/shared/assets/icons/tone/bell-gray.svg'
import { useMenuCloseFocus } from '../model/useMenuCloseFocus'
import * as profileStyles from './ProfileMenu.css'
import * as styles from './NotificationMenu.css'

const BELL_ICON_SIZE_PX = 24
const MENU_OFFSET_PX = 0 // 메뉴를 버튼 바로 아래에 붙임

// 헤더 알림 버튼 => 누르면 알림 목록
// 알림 API(server-notification) 연동 전이라 지금은 빈 목록만 보여 줌
export default function NotificationMenu() {
  // 마우스로 열고 닫으면 버튼에 포커스 테두리가 남지 않게
  const { triggerProps, onCloseAutoFocus } = useMenuCloseFocus()
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className={styles.trigger} aria-label="알림" {...triggerProps}>
        <img src={bellIcon} alt="" width={BELL_ICON_SIZE_PX} height={BELL_ICON_SIZE_PX} />
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className={`${profileStyles.content} ${styles.content}`}
          align="end"
          sideOffset={MENU_OFFSET_PX}
          onCloseAutoFocus={onCloseAutoFocus}
        >
          <DropdownMenu.Label className={styles.title}>알림</DropdownMenu.Label>
          <DropdownMenu.Separator className={profileStyles.separator} />
          <p className={styles.empty}>새 알림이 없습니다.</p>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
