import { useState, type ReactNode } from 'react'
import { ChangePasswordForm, useIsChangingPassword } from '@/features/auth/change-password'
import { useLogout } from '@/features/auth/logout'
import { Button } from '@/shared/ui/button'
import { Modal } from '@/shared/ui/modal'

// form: 입력 중 / done: 변경과 자동 로그인 완료 / relogin: 변경은 됐지만 자동 로그인 실패
type Step = 'form' | 'done' | 'relogin'

const STEP_TEXT: Record<Step, { title: string; description?: string }> = {
  form: { title: '비밀번호 변경' },
  done: {
    title: '비밀번호가 변경되었습니다',
    description: '다음 로그인부터 새 비밀번호를 사용해 주세요.',
  },
  relogin: {
    title: '비밀번호가 변경되었습니다',
    description: '새 비밀번호로 다시 로그인해 주세요.',
  },
}

type Props = {
  trigger: ReactNode
}

export default function ChangePasswordModal({ trigger }: Props) {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<Step>('form')
  const isChangingPassword = useIsChangingPassword()
  const { mutate: logout, isPending: isLoggingOut } = useLogout()

  const handleOpenChange = (nextOpen: boolean) => {
    // 변경·자동 로그인 중에는 닫지 않음 => 결과(완료 / 다시 로그인)를 반드시 보여줌
    if (!nextOpen && isChangingPassword) return
    // 자동 로그인에 실패했으면 어떤 방법으로 닫아도(ESC, 바깥 클릭) 로그아웃
    if (!nextOpen && step === 'relogin') {
      logout()
      return
    }
    setOpen(nextOpen)
    // 다음에 열 때는 입력 화면부터
    if (!nextOpen) setStep('form')
  }

  const { title, description } = STEP_TEXT[step]

  return (
    <Modal
      trigger={trigger}
      open={open}
      onOpenChange={handleOpenChange}
      title={title}
      description={description}
    >
      <StepContent
        step={step}
        onSuccess={(isSignedIn) => setStep(isSignedIn ? 'done' : 'relogin')}
        onClose={() => handleOpenChange(false)}
        isLoggingOut={isLoggingOut}
      />
    </Modal>
  )
}

type StepContentProps = {
  step: Step
  onSuccess: (isSignedIn: boolean) => void
  onClose: () => void
  isLoggingOut: boolean
}

// 단계마다 모달 안에 들어갈 내용만 다름
function StepContent({ step, onSuccess, onClose, isLoggingOut }: StepContentProps) {
  if (step === 'done') return <Button onClick={onClose}>확인</Button>
  if (step === 'relogin') {
    return (
      <Button onClick={onClose} isLoading={isLoggingOut}>
        다시 로그인
      </Button>
    )
  }
  return <ChangePasswordForm mode="self" onSuccess={onSuccess} />
}
