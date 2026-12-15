import { Outlet } from 'react-router'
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
    </div>
  )
}
