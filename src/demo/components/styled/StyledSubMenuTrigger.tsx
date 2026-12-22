import type { ComponentType } from 'react'
import { ChevronRight } from 'lucide-react'
import type { ItemRenderState, SubMenuTriggerProps } from '../../../sidemenu'

interface StyledSubMenuTriggerProps {
  state: ItemRenderState
  triggerProps: SubMenuTriggerProps
  label: string
  /** Shown for a top-level submenu; a nested one lines up with the items around it instead. */
  icon?: ComponentType<{ className?: string }>
  /** Inside another submenu — always labelled, even in narrow mode. */
  nested?: boolean
}

export function StyledSubMenuTrigger({
  state,
  triggerProps,
  label,
  icon: Icon,
  nested,
}: StyledSubMenuTriggerProps) {
  const highlighted = state.isActive || state.hasActiveDescendant
  const iconOnly = state.widthMode === 'narrow' && !nested
  const isFlyout = state.widthMode === 'narrow' && !state.isMobile
  return (
    <button
      {...triggerProps}
      // Icon-only in narrow mode — without this the button has no accessible name.
      aria-label={iconOnly ? label : undefined}
      className={`flex items-center gap-3 rounded-lg px-3 text-sm transition-colors ${
        nested ? 'ml-4 w-[calc(100%-1rem)] py-1.5' : 'w-full py-2'
      } ${
        highlighted ? 'bg-blue-50 font-medium text-blue-600' : 'text-gray-700 hover:bg-gray-100'
      } ${iconOnly ? 'justify-center px-0' : ''}`}
    >
      {Icon && <Icon className="h-5 w-5 shrink-0" />}
      {nested && <span className="h-1.5 w-1.5 shrink-0" />}
      {!iconOnly && <span className="truncate">{label}</span>}
      {nested && (
        <ChevronRight
          className={`ml-auto h-4 w-4 shrink-0 ${
            triggerProps['aria-expanded'] && !isFlyout ? 'rotate-90' : ''
          }`}
        />
      )}
    </button>
  )
}
