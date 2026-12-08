import { useState, type ReactNode } from 'react'
import { ChangePasswordForm } from '@/features/auth/change-password'
import { useLogout } from '@/features/auth/logout'
import { Button } from '@/shared/ui/button'
import { Modal } from '@/shared/ui/modal'

// form: 입력 중 / done: 변경과 자동 로그인 완료 / relogin: 변경은 됐지만 자동 로그인 실패
type Step = 'form' | 'done' | 'relogin'

type Props = {
  trigger: ReactNode
}

export default function ChangePasswordModal({ trigger }: Props) {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<Step>('form')
  const { mutate: logout, isPending } = useLogout()

  const handleOpenChange = (nextOpen: boolean) => {
    // 자동 로그인에 실패했으면 어떤 방법으로 닫아도(ESC, 바깥 클릭) 로그아웃
    if (!nextOpen && step === 'relogin') {
      logout()
      return
    }
    setOpen(nextOpen)
    // 다음에 열 때는 입력 화면부터
    if (!nextOpen) setStep('form')
  }

  if (step === 'done') {
    return (
      <Modal
        trigger={trigger}
        open={open}
        onOpenChange={handleOpenChange}
        title="비밀번호가 변경되었어요"
        description="다음 로그인부터 새 비밀번호를 사용해 주세요."
      >
        <Button onClick={() => handleOpenChange(false)}>확인</Button>
      </Modal>
    )
  }

  if (step === 'relogin') {
    return (
      <Modal
        trigger={trigger}
        open={open}
        onOpenChange={handleOpenChange}
        title="비밀번호가 변경되었어요"
        description="새 비밀번호로 다시 로그인해 주세요."
      >
        <Button onClick={() => logout()} isLoading={isPending}>
          다시 로그인
        </Button>
      </Modal>
    )
  }

  return (
    <Modal trigger={trigger} open={open} onOpenChange={handleOpenChange} title="비밀번호 변경">
      <ChangePasswordForm
        mode="self"
        onSuccess={(isSignedIn) => setStep(isSignedIn ? 'done' : 'relogin')}
      />
    </Modal>
  )
}
