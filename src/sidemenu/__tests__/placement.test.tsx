import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SideMenu, type SideMenuSubMenuProps } from '../index'

afterEach(() => {
  vi.restoreAllMocks()
})

const rect = (x: number, y: number, width: number, height: number) =>
  ({ x, y, left: x, top: y, right: x + width, bottom: y + height, width, height }) as DOMRect

async function openFlyout(dir: 'ltr' | 'rtl', placement?: SideMenuSubMenuProps['placement']) {
  // jsdom has no layout: a 40x20 trigger in the middle of a 1000x800 viewport, a 100x100 flyout.
  vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1000)
  vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(800)
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100)
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(100)
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    if (this.tagName === 'BUTTON') return rect(500, 300, 40, 20)
    return this.tagName === 'UL' ? rect(0, 0, 100, 100) : rect(0, 0, 0, 0)
  })
  render(
    <div style={{ direction: dir }}>
      <SideMenu activeId={null}>
        <SideMenu.SubMenu
          id="parent"
          placement={placement}
          trigger={(_, p) => <button {...p}>Parent</button>}
        >
          <li data-testid="child" />
        </SideMenu.SubMenu>
      </SideMenu>
    </div>,
  )
  fireEvent.mouseEnter(screen.getByText('Parent'))
  await act(async () => {})
  return screen.getByTestId('child').closest('ul')!.style.transform
}

describe('flyout placement', () => {
  it('opens to the right of the trigger', async () => {
    expect(await openFlyout('ltr')).toBe('translate(548px, 300px)')
  })

  it('opens to the left of the trigger in RTL', async () => {
    expect(await openFlyout('rtl')).toBe('translate(392px, 300px)')
  })

  it('an explicit placement wins in RTL', async () => {
    expect(await openFlyout('rtl', 'right-start')).toBe('translate(548px, 300px)')
  })
})
