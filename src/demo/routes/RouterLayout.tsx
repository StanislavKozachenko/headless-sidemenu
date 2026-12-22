import { Outlet } from 'react-router-dom'
import { BarChart2, ListChecks, Package, Settings, Ticket, TrendingUp, Users } from 'lucide-react'
import { RouterMenu } from '../components/router-menu'

export function RouterLayout() {
  return (
    <div className="flex h-full">
      <RouterMenu>
        <RouterMenu.Item to="/" icon={TrendingUp} label="Trends" />
        <RouterMenu.Item to="/tasks" icon={ListChecks} label="Tasks" />
        <RouterMenu.Item to="/tickets" icon={Ticket} label="Tickets" />

        <RouterMenu.Group icon={Users} label="Clients">
          <RouterMenu.Item to="/clients/list" label="List" />
          <RouterMenu.Item to="/clients/reviews" label="Reviews" />
          <RouterMenu.Item to="/clients/notifications" label="Notifications" />
        </RouterMenu.Group>

        <RouterMenu.Group icon={Package} label="Inventory">
          <RouterMenu.Item to="/inventory/products" label="Products" />
          <RouterMenu.Item to="/inventory/orders" label="Orders" />
          <RouterMenu.Item to="/inventory/suppliers" label="Suppliers" />
          <RouterMenu.Group label="Warehouses">
            <RouterMenu.Item to="/inventory/warehouses/north" label="North" />
            <RouterMenu.Item to="/inventory/warehouses/south" label="South" />
          </RouterMenu.Group>
        </RouterMenu.Group>

        <RouterMenu.Item to="/reports" icon={BarChart2} label="Reports" />
        <RouterMenu.Item to="/settings" icon={Settings} label="Settings" />
      </RouterMenu>
      <main className="flex-1 overflow-y-auto p-8 pb-20 md:pb-8">
        <Outlet />
      </main>
    </div>
  )
}
