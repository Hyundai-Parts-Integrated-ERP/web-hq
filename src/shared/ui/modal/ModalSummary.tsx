import { Fragment } from 'react'
import ModalNote, { type NoteTone } from './ModalNote'
import * as styles from './ModalSummary.css'

type SummaryItem = { label: string; value: string }

type Props = {
  items: SummaryItem[] // 무엇에 대한 확인인지 (이름, 코드 등)
  note: string // 확인하면 어떻게 되는지
  noteTone?: NoteTone
}

// 확인 모달 본문: 대상은 회색 상자에 이름 | 값 줄로, 결과 안내는 그 아래 문단으로 나눔
// => 한 문단에 이어 쓰면 대상과 안내가 섞여 읽기 어려움
export default function ModalSummary({ items, note, noteTone = 'default' }: Props) {
  return (
    <div className={styles.body}>
      <dl className={styles.summary}>
        {items.map((item) => (
          <Fragment key={item.label}>
            <dt className={styles.label}>{item.label}</dt>
            <dd className={styles.value}>{item.value}</dd>
          </Fragment>
        ))}
      </dl>
      <ModalNote tone={noteTone}>{note}</ModalNote>
    </div>
  )
}
