import { Outlet } from 'react-router'
import { Toaster } from '@/shared/ui/toast'
import Header from '../Header/Header'
import Sidebar from '../Sidebar/Sidebar'
import * as styles from './AppLayout.css'

export default function AppLayout() {
  return (
    <div className={styles.layout}>
      <Sidebar />
      <div className={styles.main}>
        <Header />
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
      {/* 저장, 등록 결과 알림 (오른쪽 위) */}
      <Toaster />
    </div>
  )
}
