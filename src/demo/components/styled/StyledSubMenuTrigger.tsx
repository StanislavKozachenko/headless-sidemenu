import type { ComponentType } from 'react'
import type { ItemRenderState, SubMenuTriggerProps } from '../../../sidemenu'

interface StyledSubMenuTriggerProps {
  state: ItemRenderState
  triggerProps: SubMenuTriggerProps
  label: string
  icon: ComponentType<{ className?: string }>
}

export function StyledSubMenuTrigger({
  state,
  triggerProps,
  label,
  icon: Icon,
}: StyledSubMenuTriggerProps) {
  const highlighted = state.isActive || state.hasActiveDescendant
  return (
    <button
      {...triggerProps}
      // Icon-only in narrow mode — without this the button has no accessible name.
      aria-label={state.widthMode === 'narrow' ? label : undefined}
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
        highlighted ? 'bg-blue-50 font-medium text-blue-600' : 'text-gray-700 hover:bg-gray-100'
      } ${state.widthMode === 'narrow' ? 'justify-center px-0' : ''}`}
    >
      <Icon className="h-5 w-5 shrink-0" />
      {state.widthMode === 'wide' && <span className="truncate">{label}</span>}
    </button>
  )
}
