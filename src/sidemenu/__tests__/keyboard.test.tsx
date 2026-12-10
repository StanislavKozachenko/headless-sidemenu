import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SideMenu } from '../index'

describe('keyboard', () => {
  it('Enter/Space on an item fires onSelect', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(
      <SideMenu activeId={null}>
        <SideMenu.Item id="item1" onSelect={onSelect}>
          {(_, p) => <button {...p}>Item 1</button>}
        </SideMenu.Item>
      </SideMenu>,
    )
    const item = screen.getByText('Item 1')
    item.focus()
    await user.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledTimes(1)
    await user.keyboard(' ')
    expect(onSelect).toHaveBeenCalledTimes(2)
  })

  it('Enter on an item rendered as a link follows the link and selects it once', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    window.location.hash = ''
    render(
      <SideMenu activeId={null}>
        <SideMenu.Item id="item1" onSelect={onSelect}>
          {(_, p) => (
            <a href="#item1" {...p}>
              Item 1
            </a>
          )}
        </SideMenu.Item>
      </SideMenu>,
    )
    screen.getByText('Item 1').focus()
    await user.keyboard('{Enter}')
    expect(window.location.hash).toBe('#item1')
    expect(onSelect).toHaveBeenCalledTimes(1)
    window.location.hash = ''
  })

  it('Space on an item rendered as a link still selects it', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(
      <SideMenu activeId={null}>
        <SideMenu.Item id="item1" onSelect={onSelect}>
          {(_, p) => (
            <a href="#item1" {...p}>
              Item 1
            </a>
          )}
        </SideMenu.Item>
      </SideMenu>,
    )
    screen.getByText('Item 1').focus()
    await user.keyboard(' ')
    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  it('Enter/Space on a SubMenu trigger toggles like a click', async () => {
    const user = userEvent.setup()
    render(
      <SideMenu activeId={null} defaultWidthMode="wide">
        <SideMenu.SubMenu id="parent" trigger={(_, p) => <button {...p}>Parent</button>}>
          <SideMenu.Item id="child">{(_, p) => <button {...p}>Child</button>}</SideMenu.Item>
        </SideMenu.SubMenu>
      </SideMenu>,
    )
    const trigger = screen.getByText('Parent')
    trigger.focus()
    await user.keyboard('{Enter}')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
  })

  it('Escape closes an open flyout and refocuses the trigger', async () => {
    const user = userEvent.setup()
    render(
      <SideMenu activeId={null} defaultWidthMode="narrow">
        <SideMenu.SubMenu id="parent" trigger={(_, p) => <button {...p}>Parent</button>}>
          <SideMenu.Item id="child">{(_, p) => <button {...p}>Child</button>}</SideMenu.Item>
        </SideMenu.SubMenu>
      </SideMenu>,
    )
    const trigger = screen.getByText('Parent')
    trigger.focus()
    await user.keyboard('{Enter}')
    expect(screen.getByText('Child').closest('ul')).toHaveAttribute('aria-hidden', 'false')
    await user.keyboard('{Escape}')
    expect(screen.getByText('Child').closest('ul')).toHaveAttribute('aria-hidden', 'true')
    expect(trigger).toHaveFocus()
  })
})
