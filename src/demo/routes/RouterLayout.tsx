import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AppSideMenu } from '../components/AppSideMenu'
import { ID_TO_PATH, pathToId } from './routeMap'

export function RouterLayout() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <div className="flex h-full">
      <AppSideMenu
        activeId={pathToId(location.pathname)}
        onNavigate={(id) => navigate(ID_TO_PATH[id])}
      />
      <main className="flex-1 overflow-y-auto p-8 pb-20 md:pb-8">
        <Outlet />
      </main>
    </div>
  )
}
