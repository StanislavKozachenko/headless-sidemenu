import { useContext, type ComponentType } from 'react'
import { useNavigate } from 'react-router-dom'
import { SideMenu } from '../../../sidemenu'
import { StyledItemRow } from '../styled'
import { RouterMenuGroupContext } from './routerMenuGroupContext'

interface RouterMenuItemProps {
  to: string
  label: string
  icon?: ComponentType<{ className?: string }>
}

export function RouterMenuItem({ to, label, icon }: RouterMenuItemProps) {
  const navigate = useNavigate()
  const indent = useContext(RouterMenuGroupContext)

  return (
    <SideMenu.Item id={to} onSelect={() => navigate(to)}>
      {(state, itemProps) => (
        <StyledItemRow
          state={state}
          itemProps={itemProps}
          label={label}
          icon={icon}
          indent={indent}
        />
      )}
    </SideMenu.Item>
  )
}
