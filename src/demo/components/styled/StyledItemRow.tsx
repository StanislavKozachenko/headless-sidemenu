import { useState, type ComponentType } from 'react'
import type { ItemProps, ItemRenderState } from '../../../sidemenu'

interface StyledItemRowProps {
  state: ItemRenderState
  itemProps: ItemProps
  label: string
  icon?: ComponentType<{ className?: string }>
  indent?: boolean
}

export function StyledItemRow({ state, itemProps, label, icon: Icon, indent }: StyledItemRowProps) {
  const [hovered, setHovered] = useState(false)
  // Keyboard focus only (:focus-visible) — a tap or click focuses the button too, and the
  // tooltip shouldn't stick around after one.
  const [focusVisible, setFocusVisible] = useState(false)
  const showLabel = indent || state.widthMode === 'wide'
  const showTooltip = !indent && state.widthMode === 'narrow' && (hovered || focusVisible)

  return (
    <div
      className={`relative ${indent ? 'ml-4' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={(e) => setFocusVisible(e.target.matches(':focus-visible'))}
      onBlur={() => setFocusVisible(false)}
    >
      <button
        {...itemProps}
        // Icon-only in narrow mode — the tooltip is not an accessible name.
        aria-label={showLabel ? undefined : label}
        className={`flex w-full items-center gap-3 rounded-lg px-3 text-sm transition-colors ${
          state.isActive
            ? 'bg-blue-50 font-medium text-blue-600'
            : 'text-gray-700 hover:bg-gray-100'
        } ${indent ? 'py-1.5 text-gray-600' : 'py-2.5'} ${state.widthMode === 'narrow' && !indent ? 'justify-center px-0' : ''}`}
      >
        {Icon ? (
          <Icon className="h-5 w-5 shrink-0" />
        ) : (
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${state.isActive ? 'bg-blue-600' : 'bg-transparent'}`}
          />
        )}
        {showLabel && <span className="truncate">{label}</span>}
      </button>
      {showTooltip && (
        <span className="pointer-events-none absolute top-1/2 left-full z-10 ml-2 -translate-y-1/2 rounded-md bg-gray-900 px-2 py-1 text-xs whitespace-nowrap text-white shadow-lg">
          {label}
        </span>
      )}
    </div>
  )
}
