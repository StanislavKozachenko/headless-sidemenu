import { act, createEvent, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SideMenu } from '../index'

beforeEach(() => void vi.useFakeTimers())
afterEach(() => void vi.useRealTimers())

function renderMenu() {
  render(
    <SideMenu activeId={null}>
      <SideMenu.SubMenu id="a" trigger={(_, p) => <button {...p}>a</button>}>
        <SideMenu.Item id="a1">{(_, p) => <button {...p}>a1</button>}</SideMenu.Item>
        <SideMenu.SubMenu id="b" trigger={(_, p) => <button {...p}>b</button>}>
          <SideMenu.Item id="b1">{(_, p) => <button {...p}>b1</button>}</SideMenu.Item>
        </SideMenu.SubMenu>
      </SideMenu.SubMenu>
    </SideMenu>,
  )
}

const el = (text: string) => screen.getByText(text)
const isOpen = (text: string) => el(text).getAttribute('aria-expanded') === 'true'

/** What Chromium dispatches for a tap while the mouse rests somewhere outside the menu. */
function tap(target: HTMLElement) {
  fireEvent.pointerDown(target)
  const over = createEvent.mouseOver(target)
  Object.defineProperty(over, 'sourceCapabilities', { value: { firesTouchEvents: true } })
  fireEvent(target, over)
  fireEvent.click(target)
  fireEvent.mouseOut(target, { relatedTarget: document.body })
  act(() => void vi.advanceTimersByTime(1000))
}

describe('narrow flyouts on a device with both touch and a mouse', () => {
  it('stay open after the tap that opened them', () => {
    renderMenu()
    tap(el('a'))
    expect(isOpen('a')).toBe(true)
    tap(el('b'))
    expect(isOpen('a')).toBe(true)
    expect(isOpen('b')).toBe(true)
  })

  it('close on a tap elsewhere', () => {
    renderMenu()
    tap(el('a'))
    tap(document.body)
    expect(isOpen('a')).toBe(false)
  })

  it('still close once the mouse has been over them and left', () => {
    renderMenu()
    tap(el('a'))
    fireEvent.mouseEnter(el('a1'))
    fireEvent.mouseLeave(el('a1'))
    act(() => void vi.advanceTimersByTime(1000))
    expect(isOpen('a')).toBe(false)
  })
})
