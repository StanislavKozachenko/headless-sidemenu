import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SideMenu } from '../index'

describe('registry', () => {
  it('expands the ancestor immediately when activeId already points to a nested item on mount', () => {
    render(
      <SideMenu activeId="child" defaultWidthMode="wide">
        <SideMenu.SubMenu id="parent" trigger={(_, p) => <button {...p}>Parent</button>}>
          <SideMenu.Item id="child">{(_, p) => <button {...p}>Child</button>}</SideMenu.Item>
        </SideMenu.SubMenu>
      </SideMenu>,
    )
    expect(screen.getByText('Parent')).toHaveAttribute('aria-expanded', 'true')
  })

  it('re-registers under a new parent after remount, without stale ancestry', () => {
    function Menu({ activeUnderP1 }: { activeUnderP1: boolean }) {
      return (
        <SideMenu activeId="leaf" defaultWidthMode="wide">
          {activeUnderP1 ? (
            <SideMenu.SubMenu id="p1" trigger={(_, p) => <button {...p}>P1</button>}>
              <SideMenu.Item id="leaf">{(_, p) => <button {...p}>Leaf</button>}</SideMenu.Item>
            </SideMenu.SubMenu>
          ) : (
            <SideMenu.SubMenu id="p2" trigger={(_, p) => <button {...p}>P2</button>}>
              <SideMenu.Item id="leaf">{(_, p) => <button {...p}>Leaf</button>}</SideMenu.Item>
            </SideMenu.SubMenu>
          )}
        </SideMenu>
      )
    }

    const { rerender } = render(<Menu activeUnderP1 />)
    expect(screen.getByText('P1')).toHaveAttribute('aria-expanded', 'true')

    rerender(<Menu activeUnderP1={false} />)
    expect(screen.getByText('P2')).toHaveAttribute('aria-expanded', 'true')
  })
})
