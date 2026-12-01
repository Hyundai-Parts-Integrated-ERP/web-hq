import { Outlet } from 'react-router'

export default function AppLayout() {
  return (
    <div>
      <header>AllRight</header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
