import { useState } from 'react'
import { BarChart2, ListChecks, Package, Settings, Ticket, TrendingUp, Users } from 'lucide-react'
import { SideMenu, type WidthMode } from '../sidemenu'
import { StyledItemRow } from './components/StyledItemRow'
import { StyledSubMenuTrigger } from './components/StyledSubMenuTrigger'
import { StyledToggleButton } from './components/StyledToggleButton'
import { FlyoutHeader } from './components/FlyoutHeader'

const FLYOUT_CLASS =
  'w-40 space-y-1 rounded-lg border border-gray-200 bg-white p-2 shadow-lg aria-hidden:hidden ' +
  'data-[width-mode=wide]:w-auto data-[width-mode=wide]:space-y-0.5 data-[width-mode=wide]:rounded-none ' +
  'data-[width-mode=wide]:border-0 data-[width-mode=wide]:bg-transparent data-[width-mode=wide]:p-0 ' +
  'data-[width-mode=wide]:pt-1 data-[width-mode=wide]:shadow-none'

export function PlainStateDemo() {
  const [activeId, setActiveId] = useState('trends')
  const [widthMode, setWidthMode] = useState<WidthMode>('narrow')

  return (
    <div className="flex h-screen">
      <SideMenu
        activeId={activeId}
        widthMode={widthMode}
        onWidthModeChange={setWidthMode}
        className={`relative flex flex-col border-r border-gray-200 bg-white px-2 py-3 transition-[width] [&>ul]:flex [&>ul]:h-full [&>ul]:flex-col [&>ul]:gap-1 [&>ul]:overflow-y-auto ${widthMode === 'wide' ? 'w-60' : 'w-16'}`}
      >
        <SideMenu.Item id="trends" onSelect={setActiveId}>
          {(state, itemProps) => (
            <StyledItemRow state={state} itemProps={itemProps} icon={TrendingUp} label="Trends" />
          )}
        </SideMenu.Item>
        <SideMenu.Item id="tasks" onSelect={setActiveId}>
          {(state, itemProps) => (
            <StyledItemRow state={state} itemProps={itemProps} icon={ListChecks} label="Tasks" />
          )}
        </SideMenu.Item>
        <SideMenu.Item id="tickets" onSelect={setActiveId}>
          {(state, itemProps) => (
            <StyledItemRow state={state} itemProps={itemProps} icon={Ticket} label="Tickets" />
          )}
        </SideMenu.Item>

        <SideMenu.SubMenu
          id="clients"
          onSelect={setActiveId}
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
          <SideMenu.Item id="clients-list" onSelect={setActiveId}>
            {(state, itemProps) => (
              <StyledItemRow state={state} itemProps={itemProps} label="List" indent />
            )}
          </SideMenu.Item>
          <SideMenu.Item id="clients-reviews" onSelect={setActiveId}>
            {(state, itemProps) => (
              <StyledItemRow state={state} itemProps={itemProps} label="Reviews" indent />
            )}
          </SideMenu.Item>
          <SideMenu.Item id="clients-notifications" onSelect={setActiveId}>
            {(state, itemProps) => (
              <StyledItemRow state={state} itemProps={itemProps} label="Notifications" indent />
            )}
          </SideMenu.Item>
        </SideMenu.SubMenu>

        <SideMenu.SubMenu
          id="inventory"
          onSelect={setActiveId}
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
          <SideMenu.Item id="inventory-products" onSelect={setActiveId}>
            {(state, itemProps) => (
              <StyledItemRow state={state} itemProps={itemProps} label="Products" indent />
            )}
          </SideMenu.Item>
          <SideMenu.Item id="inventory-orders" onSelect={setActiveId}>
            {(state, itemProps) => (
              <StyledItemRow state={state} itemProps={itemProps} label="Orders" indent />
            )}
          </SideMenu.Item>
          <SideMenu.Item id="inventory-suppliers" onSelect={setActiveId}>
            {(state, itemProps) => (
              <StyledItemRow state={state} itemProps={itemProps} label="Suppliers" indent />
            )}
          </SideMenu.Item>
        </SideMenu.SubMenu>

        <SideMenu.Item id="reports" onSelect={setActiveId}>
          {(state, itemProps) => (
            <StyledItemRow state={state} itemProps={itemProps} icon={BarChart2} label="Reports" />
          )}
        </SideMenu.Item>
        <SideMenu.Item id="settings" onSelect={setActiveId}>
          {(state, itemProps) => (
            <StyledItemRow state={state} itemProps={itemProps} icon={Settings} label="Settings" />
          )}
        </SideMenu.Item>

        <div className="mt-auto px-2">
          <SideMenu.Toggle>
            {({ widthMode, toggleProps }) => (
              <StyledToggleButton {...toggleProps} widthMode={widthMode} />
            )}
          </SideMenu.Toggle>
        </div>
      </SideMenu>

      <main className="flex-1 p-8">
        <h1 className="text-lg font-medium text-gray-900">Active: {activeId}</h1>
        <p className="mt-1 text-sm text-gray-500">Driven by plain useState — no router involved.</p>
      </main>
    </div>
  )
}
