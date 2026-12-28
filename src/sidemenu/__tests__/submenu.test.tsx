import { act, render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SideMenu, type WidthMode } from '../index'

afterEach(() => {
  vi.useRealTimers()
})

function Menu({ defaultWidthMode }: { defaultWidthMode: WidthMode }) {
  return (
    <SideMenu activeId={null} defaultWidthMode={defaultWidthMode}>
      <SideMenu.SubMenu id="parent" trigger={(_, p) => <button {...p}>Parent</button>}>
        <SideMenu.Item id="child">{(_, p) => <button {...p}>Child</button>}</SideMenu.Item>
      </SideMenu.SubMenu>
    </SideMenu>
  )
}

function contentOf(label: string) {
  return screen.getByText(label).closest('ul')
}

describe('submenu', () => {
  it('wide mode: click toggles aria-expanded, content stays mounted but aria-hidden', async () => {
    const user = userEvent.setup()
    render(<Menu defaultWidthMode="wide" />)
    const trigger = screen.getByText('Parent')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'true')

    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'false')

    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'true')
  })

  it('narrow mode: hover opens, mouseleave closes after a delay', () => {
    vi.useFakeTimers()
    render(<Menu defaultWidthMode="narrow" />)
    const trigger = screen.getByText('Parent')
    expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'true')

    fireEvent.mouseEnter(trigger)
    expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'false')

    fireEvent.mouseLeave(trigger)
    expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'false')
    act(() => {
      vi.advanceTimersByTime(150)
    })
    expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'true')
  })

  it('narrow mode: click opens and stays open (a real click is preceded by a hover)', async () => {
    const user = userEvent.setup()
    render(<Menu defaultWidthMode="narrow" />)
    const trigger = screen.getByText('Parent')
    await user.click(trigger)
    expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'false')
    await user.click(trigger)
    expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'false')
  })
  it.each([
    { tabIndex: -1, hidden: 'false', name: 'stays open: a press on a heading inside focuses it' },
    { tabIndex: 0, hidden: 'true', name: 'closes: Shift+Tab can move focus to it' },
  ])('narrow mode: focus moves to a tabIndex=$tabIndex wrapper, $name', ({ tabIndex, hidden }) => {
    render(
      <div data-testid="wrapper" tabIndex={tabIndex}>
        <Menu defaultWidthMode="narrow" />
      </div>,
    )
    const trigger = screen.getByText('Parent')
    act(() => trigger.focus())
    fireEvent.keyDown(trigger, { key: 'Enter' })
    expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'false')

    act(() => screen.getByTestId('wrapper').focus())
    expect(contentOf('Child')).toHaveAttribute('aria-hidden', hidden)
  })
})
