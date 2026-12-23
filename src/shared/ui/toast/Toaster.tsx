import { useAtom } from 'jotai'
import { Toast } from 'radix-ui'
import checkIcon from '../../assets/icons/line/check.svg'
import { toastsAtom } from './toastAtom'
import * as styles from './Toast.css'

const DURATION_MS = 3000
const CHECK_ICON_SIZE_PX = 12

// 알림을 그리는 곳 (AppLayout에 한 번만 둠)
// 자동 닫힘, 마우스를 올리면 멈춤, 화면 읽기 프로그램 알림, F8로 이동은 Radix Toast가 처리
export default function Toaster() {
  const [toasts, setToasts] = useAtom(toastsAtom)

  // 닫힌 알림은 목록에서 지움
  const remove = (id: number) => setToasts((prev) => prev.filter((toast) => toast.id !== id))

  return (
    <Toast.Provider duration={DURATION_MS} label="알림">
      {toasts.map(({ id, title, description }) => (
        <Toast.Root key={id} className={styles.root} onOpenChange={(open) => !open && remove(id)}>
          <Toast.Title className={styles.title}>
            <span className={styles.checkCircle}>
              <img src={checkIcon} alt="" width={CHECK_ICON_SIZE_PX} height={CHECK_ICON_SIZE_PX} />
            </span>
            {title}
          </Toast.Title>
          {description && (
            <Toast.Description className={styles.description}>{description}</Toast.Description>
          )}
        </Toast.Root>
      ))}
      <Toast.Viewport className={styles.viewport} />
    </Toast.Provider>
  )
}
