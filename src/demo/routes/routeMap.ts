export const ID_TO_PATH: Record<string, string> = {
  trends: '/',
  tasks: '/tasks',
  tickets: '/tickets',
  clients: '/clients',
  'clients-list': '/clients/list',
  'clients-reviews': '/clients/reviews',
  'clients-notifications': '/clients/notifications',
  inventory: '/inventory',
  'inventory-products': '/inventory/products',
  'inventory-orders': '/inventory/orders',
  'inventory-suppliers': '/inventory/suppliers',
  reports: '/reports',
  settings: '/settings',
}

export function pathToId(pathname: string): string | null {
  const entry = Object.entries(ID_TO_PATH).find(([, path]) => path === pathname)
  return entry ? entry[0] : null
}
