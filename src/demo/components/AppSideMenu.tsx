import { useState } from 'react'
import { BarChart2, ListChecks, Package, Settings, Ticket, TrendingUp, Users } from 'lucide-react'
import { SideMenu, type WidthMode } from '../../sidemenu'
import {
  StyledItemRow,
  StyledSubMenuTrigger,
  SideMenuWidthToggle,
  FlyoutHeader,
  FLYOUT_CLASS,
  NESTED_FLYOUT_CLASS,
  menuContainerClassName,
} from './styled'

interface AppSideMenuProps {
  activeId: string | null
  onNavigate: (id: string) => void
}

/** The menu composition for the plain-`useState` demo — driven by raw id/onSelect props. */
export function AppSideMenu({ activeId, onNavigate }: AppSideMenuProps) {
  const [widthMode, setWidthMode] = useState<WidthMode>('narrow')

  return (
    <SideMenu
      activeId={activeId}
      widthMode={widthMode}
      onWidthModeChange={setWidthMode}
      className={menuContainerClassName(widthMode)}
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
        <SideMenu.SubMenu
          id="warehouses"
          contentClassName={NESTED_FLYOUT_CLASS}
          trigger={(state, triggerProps) => (
            <StyledSubMenuTrigger
              state={state}
              triggerProps={triggerProps}
              label="Warehouses"
              nested
            />
          )}
        >
          <SideMenu.Item id="warehouses-north" onSelect={onNavigate}>
            {(state, itemProps) => (
              <StyledItemRow state={state} itemProps={itemProps} label="North" indent />
            )}
          </SideMenu.Item>
          <SideMenu.Item id="warehouses-south" onSelect={onNavigate}>
            {(state, itemProps) => (
              <StyledItemRow state={state} itemProps={itemProps} label="South" indent />
            )}
          </SideMenu.Item>
        </SideMenu.SubMenu>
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

      <SideMenuWidthToggle />
    </SideMenu>
  )
}
