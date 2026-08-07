import { ChevronsLeft, ChevronsRight } from 'lucide-react'
import type { WidthMode } from '../../../sidemenu'

interface StyledToggleButtonProps {
  widthMode: WidthMode
  'aria-pressed': boolean
  onClick: () => void
}

export function StyledToggleButton({ widthMode, ...toggleProps }: StyledToggleButtonProps) {
  const Icon = widthMode === 'wide' ? ChevronsLeft : ChevronsRight
  return (
    <button
      {...toggleProps}
      aria-label={widthMode === 'wide' ? 'Collapse sidebar' : 'Expand sidebar'}
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-gray-500 hover:bg-gray-100 ${
        widthMode === 'narrow' ? 'justify-center px-0' : ''
      }`}
    >
      <Icon className="h-5 w-5 shrink-0" />
    </button>
  )
}
