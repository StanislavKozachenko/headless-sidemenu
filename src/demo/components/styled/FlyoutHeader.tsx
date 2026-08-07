import { useSideMenu } from '../../../sidemenu'

export function FlyoutHeader({ label }: { label: string }) {
  const { widthMode } = useSideMenu()
  if (widthMode !== 'narrow') return null
  return <li className="px-3 pt-2 pb-1 text-xs font-semibold text-gray-500">{label}</li>
}
