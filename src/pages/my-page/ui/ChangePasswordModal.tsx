import { useState, type ReactNode } from 'react'
import { ChangePasswordForm } from '@/features/auth/change-password'
import { useLogout } from '@/features/auth/logout'
import { Button } from '@/shared/ui/button'
import { Modal } from '@/shared/ui/modal'

type Props = {
  trigger: ReactNode
}

// 서버가 비밀번호를 바꾸면 refresh token을 모두 폐기해서, 변경이 끝나면 다시 로그인해야 함
export default function ChangePasswordModal({ trigger }: Props) {
  const [open, setOpen] = useState(false)
  const [isDone, setIsDone] = useState(false)
  const { mutate: logout, isPending } = useLogout()

  const handleOpenChange = (nextOpen: boolean) => {
    // 변경을 마친 뒤에는 어떤 방법으로 닫아도(ESC, 바깥 클릭) 로그아웃
    if (!nextOpen && isDone) {
      logout()
      return
    }
    setOpen(nextOpen)
  }

  return (
    <Modal
      trigger={trigger}
      open={open}
      onOpenChange={handleOpenChange}
      title={isDone ? '비밀번호가 변경되었어요' : '비밀번호 변경'}
      description={isDone ? '보안을 위해 새 비밀번호로 다시 로그인해 주세요.' : undefined}
    >
      {isDone ? (
        <Button onClick={() => logout()} isLoading={isPending}>
          다시 로그인
        </Button>
      ) : (
        <ChangePasswordForm mode="self" onSuccess={() => setIsDone(true)} />
      )}
    </Modal>
  )
}
