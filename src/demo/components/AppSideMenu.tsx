import { useState } from 'react'
import { BarChart2, ListChecks, Package, Settings, Ticket, TrendingUp, Users } from 'lucide-react'
import { SideMenu, type WidthMode } from '../../sidemenu'
import { StyledItemRow } from './StyledItemRow'
import { StyledSubMenuTrigger } from './StyledSubMenuTrigger'
import { StyledToggleButton } from './StyledToggleButton'
import { FlyoutHeader } from './FlyoutHeader'

const FLYOUT_CLASS =
  // Narrow-mode flyout: a small floating card next to the trigger icon.
  'w-40 space-y-1 rounded-lg border border-gray-200 bg-white p-2 shadow-lg aria-hidden:hidden ' +
  // Wide-mode accordion: plain nested list, no card chrome.
  'data-[width-mode=wide]:w-auto data-[width-mode=wide]:space-y-0.5 data-[width-mode=wide]:rounded-none ' +
  'data-[width-mode=wide]:border-0 data-[width-mode=wide]:bg-transparent data-[width-mode=wide]:p-0 ' +
  'data-[width-mode=wide]:pt-1 data-[width-mode=wide]:shadow-none ' +
  // Mobile: a bottom sheet instead of a floating card. The oversized shadow spread fakes a
  // dimmed backdrop without needing a separate overlay element.
  'data-[mobile=true]:fixed data-[mobile=true]:inset-x-0 data-[mobile=true]:bottom-0 data-[mobile=true]:top-auto ' +
  'data-[mobile=true]:left-auto data-[mobile=true]:w-full data-[mobile=true]:space-y-1 ' +
  'data-[mobile=true]:rounded-t-2xl data-[mobile=true]:rounded-b-none data-[mobile=true]:border-x-0 ' +
  'data-[mobile=true]:border-b-0 data-[mobile=true]:p-3 data-[mobile=true]:pb-6 data-[mobile=true]:z-30 ' +
  'data-[mobile=true]:shadow-[0_0_0_9999px_rgba(0,0,0,0.4)]'

interface AppSideMenuProps {
  activeId: string | null
  onNavigate: (id: string) => void
}

/** The actual menu composition, shared by both the router demo and the plain-state demo. */
export function AppSideMenu({ activeId, onNavigate }: AppSideMenuProps) {
  const [widthMode, setWidthMode] = useState<WidthMode>('narrow')

  return (
    <SideMenu
      activeId={activeId}
      widthMode={widthMode}
      onWidthModeChange={setWidthMode}
      className={
        // Mobile: fixed bottom tab bar. Desktop (md:): side column, narrow/wide via widthMode.
        'fixed inset-x-0 bottom-0 z-20 w-screen flex border-t border-gray-200 bg-white px-1 py-1 ' +
        'md:static md:inset-auto md:z-auto md:flex-col md:border-t-0 md:border-r md:px-2 md:py-3 ' +
        '[&>ul]:flex [&>ul]:w-full [&>ul]:flex-row [&>ul]:items-center [&>ul]:justify-around [&>ul]:gap-1 ' +
        'md:[&>ul]:h-full md:[&>ul]:w-auto md:[&>ul]:flex-col md:[&>ul]:items-stretch md:[&>ul]:justify-start ' +
        'md:transition-[width] ' +
        (widthMode === 'wide' ? 'md:w-60' : 'md:w-16')
      }
    >
      <SideMenu.Item id="trends" onSelect={onNavigate}>
        {(state, itemProps) => (
          <StyledItemRow state={state} itemProps={itemProps} icon={TrendingUp} label="Trends" />
        )}
      </SideMenu.Item>
      <SideMenu.Item id="tasks" onSelect={onNavigate}>
        {(state, itemProps) => (
          <StyledItemRow state={state} itemProps={itemProps} icon={ListChecks} label="Tasks" />
        )}
      </SideMenu.Item>
      <SideMenu.Item id="tickets" onSelect={onNavigate}>
        {(state, itemProps) => (
          <StyledItemRow state={state} itemProps={itemProps} icon={Ticket} label="Tickets" />
        )}
      </SideMenu.Item>

      <SideMenu.SubMenu
        id="clients"
        contentClassName={FLYOUT_CLASS}
        trigger={(state, triggerProps) => (
          <StyledSubMenuTrigger
            state={state}
            triggerProps={triggerProps}
            icon={Users}
            label="Clients"
          />
        )}
      >
        <FlyoutHeader label="Clients" />
        <SideMenu.Item id="clients-list" onSelect={onNavigate}>
          {(state, itemProps) => (
            <StyledItemRow state={state} itemProps={itemProps} label="List" indent />
          )}
        </SideMenu.Item>
        <SideMenu.Item id="clients-reviews" onSelect={onNavigate}>
          {(state, itemProps) => (
            <StyledItemRow state={state} itemProps={itemProps} label="Reviews" indent />
          )}
        </SideMenu.Item>
        <SideMenu.Item id="clients-notifications" onSelect={onNavigate}>
          {(state, itemProps) => (
            <StyledItemRow state={state} itemProps={itemProps} label="Notifications" indent />
          )}
        </SideMenu.Item>
      </SideMenu.SubMenu>

      <SideMenu.SubMenu
        id="inventory"
        contentClassName={FLYOUT_CLASS}
        trigger={(state, triggerProps) => (
          <StyledSubMenuTrigger
            state={state}
            triggerProps={triggerProps}
            icon={Package}
            label="Inventory"
          />
        )}
      >
        <FlyoutHeader label="Inventory" />
        <SideMenu.Item id="inventory-products" onSelect={onNavigate}>
          {(state, itemProps) => (
            <StyledItemRow state={state} itemProps={itemProps} label="Products" indent />
          )}
        </SideMenu.Item>
        <SideMenu.Item id="inventory-orders" onSelect={onNavigate}>
          {(state, itemProps) => (
            <StyledItemRow state={state} itemProps={itemProps} label="Orders" indent />
          )}
        </SideMenu.Item>
        <SideMenu.Item id="inventory-suppliers" onSelect={onNavigate}>
          {(state, itemProps) => (
            <StyledItemRow state={state} itemProps={itemProps} label="Suppliers" indent />
          )}
        </SideMenu.Item>
      </SideMenu.SubMenu>

      <SideMenu.Item id="reports" onSelect={onNavigate}>
        {(state, itemProps) => (
          <StyledItemRow state={state} itemProps={itemProps} icon={BarChart2} label="Reports" />
        )}
      </SideMenu.Item>
      <SideMenu.Item id="settings" onSelect={onNavigate}>
        {(state, itemProps) => (
          <StyledItemRow state={state} itemProps={itemProps} icon={Settings} label="Settings" />
        )}
      </SideMenu.Item>

      <SideMenu.Toggle>
        {({ widthMode, isMobile, toggleProps }) =>
          isMobile ? null : (
            <div className="mt-auto px-2">
              <StyledToggleButton {...toggleProps} widthMode={widthMode} />
            </div>
          )
        }
      </SideMenu.Toggle>
    </SideMenu>
  )
}
