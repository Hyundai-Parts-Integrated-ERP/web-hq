import { Outlet } from 'react-router'
import { LogoutButton } from '@/features/auth/logout'

export default function AppLayout() {
  return (
    <div>
      <header>
        AllRight
        <LogoutButton />
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
