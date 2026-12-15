import { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { SideMenu, type WidthMode } from '../index'

function Menu({
  activeId: activeIdProp = null,
  defaultWidthMode,
}: {
  activeId?: string | null
  defaultWidthMode: WidthMode
}) {
  const [selected, setSelected] = useState<string | null>(null)
  return (
    <SideMenu activeId={selected ?? activeIdProp} defaultWidthMode={defaultWidthMode}>
      <SideMenu.Item id="top" onSelect={setSelected}>
        {(_, p) => <button {...p}>Top</button>}
      </SideMenu.Item>
      <SideMenu.SubMenu
        id="parent"
        trigger={(state, p) => (
          <button {...p} data-has-descendant={state.hasActiveDescendant}>
            Parent
          </button>
        )}
      >
        <SideMenu.Item id="child" onSelect={setSelected}>
          {(_, p) => <button {...p}>Child</button>}
        </SideMenu.Item>
      </SideMenu.SubMenu>
      <SideMenu.Toggle>
        {({ toggleProps }) => <button {...toggleProps}>Toggle</button>}
      </SideMenu.Toggle>
    </SideMenu>
  )
}

const trigger = () => screen.getByText('Parent')

// A narrow-mode flyout is a popup: it opens on hover / click / keyboard, never by itself.
describe('narrow flyout does not open without a user action', () => {
  it('stays closed on mount when activeId is a deep link to one of its items', () => {
    render(<Menu activeId="child" defaultWidthMode="narrow" />)
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
    // ...while the trigger is still told that the active item is inside it.
    expect(trigger()).toHaveAttribute('data-has-descendant', 'true')
  })

  it('stays closed when activeId moves into it from outside (e.g. browser back/forward)', () => {
    const { rerender } = render(<Menu activeId="top" defaultWidthMode="narrow" />)
    rerender(<Menu activeId="child" defaultWidthMode="narrow" />)
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
  })

  it('stays open when an item inside the open flyout is selected', async () => {
    const user = userEvent.setup()
    render(<Menu defaultWidthMode="narrow" />)
    fireEvent.mouseEnter(trigger())
    await user.click(screen.getByText('Child'))
    expect(screen.getByText('Child')).toHaveAttribute('aria-current', 'page')
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')
  })

  it('collapses an expanded wide accordion when switching to narrow, instead of leaving a flyout', async () => {
    const user = userEvent.setup()
    render(<Menu activeId="child" defaultWidthMode="wide" />)
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')
    await user.click(screen.getByText('Toggle'))
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
  })

  it('expands the SubMenu containing activeId when switching from narrow to wide', async () => {
    const user = userEvent.setup()
    render(<Menu activeId="child" defaultWidthMode="narrow" />)
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
    await user.click(screen.getByText('Toggle'))
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')
  })
})
