import { SideMenu } from '../../../sidemenu'
import { StyledToggleButton } from './StyledToggleButton'

export function SideMenuWidthToggle() {
  return (
    <SideMenu.Toggle>
      {({ widthMode, isMobile, toggleProps }) =>
        isMobile ? null : (
          <div className="mt-auto px-2">
            <StyledToggleButton {...toggleProps} widthMode={widthMode} />
          </div>
        )
      }
    </SideMenu.Toggle>
  )
}
