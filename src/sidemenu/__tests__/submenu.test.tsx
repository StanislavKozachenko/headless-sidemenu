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

describe('submenu', () => {
  it('wide mode: click toggles aria-expanded, content stays mounted but aria-hidden', async () => {
    const user = userEvent.setup()
    render(<Menu defaultWidthMode="wide" />)
    const trigger = screen.getByText('Parent')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByText('Child').closest('ul')).toHaveAttribute('aria-hidden', 'true')

    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Child').closest('ul')).toHaveAttribute('aria-hidden', 'false')

    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByText('Child').closest('ul')).toHaveAttribute('aria-hidden', 'true')
  })

  it('narrow mode: hover opens, mouseleave closes after a delay', () => {
    vi.useFakeTimers()
    render(<Menu defaultWidthMode="narrow" />)
    const trigger = screen.getByText('Parent')

    fireEvent.mouseEnter(trigger)
    expect(screen.getByText('Child')).toBeInTheDocument()

    fireEvent.mouseLeave(trigger)
    expect(screen.getByText('Child')).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(150)
    })
    expect(screen.queryByText('Child')).not.toBeInTheDocument()
  })

  it('narrow mode: click opens and stays open (a real click is preceded by a hover)', async () => {
    const user = userEvent.setup()
    render(<Menu defaultWidthMode="narrow" />)
    const trigger = screen.getByText('Parent')
    await user.click(trigger)
    expect(screen.getByText('Child')).toBeInTheDocument()
    await user.click(trigger)
    expect(screen.getByText('Child')).toBeInTheDocument()
  })
})
