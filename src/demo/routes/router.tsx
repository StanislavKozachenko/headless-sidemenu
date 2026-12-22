import { createHashRouter, Navigate } from 'react-router-dom'
import { RouterLayout } from './RouterLayout'
import { PageStub } from './PageStub'

export const router = createHashRouter([
  {
    path: '/',
    element: <RouterLayout />,
    children: [
      { index: true, element: <PageStub title="Trends" /> },
      { path: 'tasks', element: <PageStub title="Tasks" /> },
      { path: 'tickets', element: <PageStub title="Tickets" /> },
      {
        path: 'clients',
        children: [
          { index: true, element: <Navigate to="/clients/list" replace /> },
          { path: 'list', element: <PageStub title="Clients / List" /> },
          { path: 'reviews', element: <PageStub title="Clients / Reviews" /> },
          { path: 'notifications', element: <PageStub title="Clients / Notifications" /> },
        ],
      },
      {
        path: 'inventory',
        children: [
          { index: true, element: <Navigate to="/inventory/products" replace /> },
          { path: 'products', element: <PageStub title="Inventory / Products" /> },
          { path: 'orders', element: <PageStub title="Inventory / Orders" /> },
          { path: 'suppliers', element: <PageStub title="Inventory / Suppliers" /> },
          {
            path: 'warehouses',
            children: [
              { index: true, element: <Navigate to="/inventory/warehouses/north" replace /> },
              { path: 'north', element: <PageStub title="Inventory / Warehouses / North" /> },
              { path: 'south', element: <PageStub title="Inventory / Warehouses / South" /> },
            ],
          },
        ],
      },
      { path: 'reports', element: <PageStub title="Reports" /> },
      { path: 'settings', element: <PageStub title="Settings" /> },
    ],
  },
])
