import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SideMenu } from '../index'

function Menu({ activeId }: { activeId: string | null }) {
  return (
    <SideMenu activeId={activeId} defaultWidthMode="wide">
      <SideMenu.Item id="item1">{(_, p) => <button {...p}>Item 1</button>}</SideMenu.Item>
      <SideMenu.Item id="item2">{(_, p) => <button {...p}>Item 2</button>}</SideMenu.Item>
    </SideMenu>
  )
}

describe('active state', () => {
  it('marks the active leaf with aria-current', () => {
    render(<Menu activeId="item1" />)
    expect(screen.getByText('Item 1')).toHaveAttribute('aria-current', 'page')
    expect(screen.getByText('Item 2')).not.toHaveAttribute('aria-current')
  })

  it('moves aria-current when activeId changes', () => {
    const { rerender } = render(<Menu activeId="item1" />)
    rerender(<Menu activeId="item2" />)
    expect(screen.getByText('Item 1')).not.toHaveAttribute('aria-current')
    expect(screen.getByText('Item 2')).toHaveAttribute('aria-current', 'page')
  })

  it('highlights and expands the parent SubMenu when a child is active (wide mode)', () => {
    render(
      <SideMenu activeId="child1" defaultWidthMode="wide">
        <SideMenu.SubMenu id="parent" trigger={(_, p) => <button {...p}>Parent</button>}>
          <SideMenu.Item id="child1">{(_, p) => <button {...p}>Child 1</button>}</SideMenu.Item>
          <SideMenu.Item id="child2">{(_, p) => <button {...p}>Child 2</button>}</SideMenu.Item>
        </SideMenu.SubMenu>
      </SideMenu>,
    )
    expect(screen.getByText('Parent')).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Child 1')).toHaveAttribute('aria-current', 'page')
  })

  it('reports hasActiveDescendant for a collapsed narrow SubMenu too (not just wide/expanded)', () => {
    // A narrow flyout starts collapsed — its children must still register themselves so the
    // parent's highlight (hasActiveDescendant) works before the flyout is ever opened.
    render(
      <SideMenu activeId="child1" defaultWidthMode="narrow">
        <SideMenu.SubMenu
          id="parent"
          trigger={(state, p) => (
            <button {...p} data-has-descendant={state.hasActiveDescendant}>
              Parent
            </button>
          )}
        >
          <SideMenu.Item id="child1">{(_, p) => <button {...p}>Child 1</button>}</SideMenu.Item>
        </SideMenu.SubMenu>
      </SideMenu>,
    )
    expect(screen.getByText('Parent')).toHaveAttribute('data-has-descendant', 'true')
  })
})
