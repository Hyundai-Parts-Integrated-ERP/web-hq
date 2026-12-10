import { DropdownMenu } from 'radix-ui'
import { Link } from 'react-router'
import { ROLE_LABEL, type User } from '@/entities/session'
import { useIsChangingPassword } from '@/features/auth/change-password'
import { useLogout } from '@/features/auth/logout'
import downIcon from '@/shared/assets/icons/line/down.svg'
import logoutIcon from '@/shared/assets/icons/line/logout.svg'
import { ROUTES } from '@/shared/config'
import { Avatar } from '@/shared/ui/avatar'
import { useMenuCloseFocus } from '../model/useMenuCloseFocus'
import * as styles from './ProfileMenu.css'

const ICON_SIZE_PX = 16
const MENU_OFFSET_PX = 0 // 메뉴를 버튼 바로 아래에 붙임

type Props = {
  user: User
}

// 헤더 오른쪽 프로필 => 누르면 마이페이지·로그아웃 메뉴
// 키보드 이동, ESC·바깥 클릭 닫기, 포커스 처리는 Radix DropdownMenu가 담당
export default function ProfileMenu({ user }: Props) {
  // 로그아웃 응답 전에 메뉴를 다시 열어 한 번 더 누르는 것을 막음
  const { mutate: logout, isPending: isLoggingOut } = useLogout()
  // 비밀번호 변경·자동 로그인 중에 로그아웃하면 늦게 온 응답이 세션을 되살릴 수 있어서 막음
  const isChangingPassword = useIsChangingPassword()
  // 마우스로 열고 닫으면 버튼에 포커스 테두리가 남지 않게
  const { triggerProps, onCloseAutoFocus } = useMenuCloseFocus()

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className={styles.trigger} {...triggerProps}>
        <Avatar name={user.name} src={user.profileImageUrl} />
        <span className={styles.userName}>{user.name}</span>
        <img src={downIcon} alt="" width={ICON_SIZE_PX} height={ICON_SIZE_PX} />
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className={`${styles.content} ${styles.profileContent}`}
          align="end"
          sideOffset={MENU_OFFSET_PX}
          onCloseAutoFocus={onCloseAutoFocus}
        >
          {/* 메뉴 맨 위에 누구로 로그인했는지 표시 (선택 항목 아님) */}
          <DropdownMenu.Label className={styles.label}>
            <span className={styles.userName}>{user.name}</span>
            <span className={styles.userRole}>{ROLE_LABEL[user.role]}</span>
          </DropdownMenu.Label>
          <DropdownMenu.Separator className={styles.separator} />
          <DropdownMenu.Item className={styles.item} asChild>
            <Link to={ROUTES.myPage}>마이페이지</Link>
          </DropdownMenu.Item>
          <DropdownMenu.Separator className={styles.separator} />
          <DropdownMenu.Item
            className={styles.item}
            disabled={isChangingPassword || isLoggingOut}
            onSelect={() => logout()}
          >
            <img src={logoutIcon} alt="" width={ICON_SIZE_PX} height={ICON_SIZE_PX} />
            로그아웃
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
