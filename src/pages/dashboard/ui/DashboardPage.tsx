import { useAtomValue } from 'jotai'
import { userAtom } from '@/entities/session'
import BranchDashboard from './BranchDashboard'
import HqDashboard from './HqDashboard'

// 첫 화면: 본사 계정은 전체 현황, 지점 계정은 자기 지점 요약 (서버도 서로 403)
export default function DashboardPage() {
  const user = useAtomValue(userAtom)
  return user?.tenancyType === 'BRANCH' ? <BranchDashboard /> : <HqDashboard />
}
