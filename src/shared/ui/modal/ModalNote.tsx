import warningGrayIcon from '../../assets/icons/tone/warning-gray.svg'
import warningCoralIcon from '../../assets/icons/tone/warning-coral.svg'
import * as styles from './ModalSummary.css'

const NOTE_ICON_SIZE_PX = 16

// warning: 막히거나 쓸 수 없게 되는 안내 (확정 불가, 비활성, 정지) => 연한 코랄 상자 + 코랄 아이콘
export type NoteTone = 'default' | 'warning'

type Props = {
  children: string
  tone?: NoteTone
}

// 확인 모달 요약 아래 안내 한 문단: 왼쪽 주의 아이콘 + 글자 (\n 줄바꿈 그대로)
// role="alert"는 쓰지 않음 => 모달이 열릴 때 본문과 함께 읽히므로 한 번 더 끼어들어 읽을 필요 없음
export default function ModalNote({ children, tone = 'default' }: Props) {
  const isWarning = tone === 'warning'
  return (
    <p className={isWarning ? styles.warningNote : styles.note}>
      <img
        src={isWarning ? warningCoralIcon : warningGrayIcon}
        alt=""
        width={NOTE_ICON_SIZE_PX}
        height={NOTE_ICON_SIZE_PX}
        className={styles.noteIcon}
      />
      <span>{children}</span>
    </p>
  )
}
