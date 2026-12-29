import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { SideMenu, type WidthMode } from '../index'

const originalMatchMedia = window.matchMedia

function mockMobile() {
  window.matchMedia = ((query: string) =>
    ({
      matches: true,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }) as unknown as MediaQueryList) as typeof window.matchMedia
}

afterEach(() => {
  window.matchMedia = originalMatchMedia
})

/** a > (a1, b > b1); `outer` and `inner` mount a and b. */
function Menu({
  outer = true,
  inner = true,
  mode = 'narrow',
}: {
  outer?: boolean
  inner?: boolean
  mode?: WidthMode
}) {
  return (
    <SideMenu activeId="b1" widthMode={mode}>
      {outer && (
        <SideMenu.SubMenu id="a" trigger={(_, p) => <button {...p}>a</button>}>
          <SideMenu.Item id="a1">{(_, p) => <button {...p}>a1</button>}</SideMenu.Item>
          {inner && (
            <SideMenu.SubMenu id="b" trigger={(_, p) => <button {...p}>b</button>}>
              <SideMenu.Item id="b1">{(_, p) => <button {...p}>b1</button>}</SideMenu.Item>
            </SideMenu.SubMenu>
          )}
        </SideMenu.SubMenu>
      )}
    </SideMenu>
  )
}

const isOpen = (text: string) => screen.getByText(text).getAttribute('aria-expanded') === 'true'

describe('a submenu that unmounts while it is open', () => {
  it('leaves Escape working for the flyout around it', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<Menu />)
    fireEvent.mouseEnter(screen.getByText('a'))
    fireEvent.mouseEnter(screen.getByText('b'))
    rerender(<Menu inner={false} />)
    expect(isOpen('a')).toBe(true)

    await user.keyboard('{Escape}')
    expect(isOpen('a')).toBe(false)
  })

  it('is closed when it comes back as a flyout', () => {
    const { rerender } = render(<Menu />)
    fireEvent.mouseEnter(screen.getByText('a'))
    fireEvent.mouseEnter(screen.getByText('b'))
    rerender(<Menu inner={false} />)
    rerender(<Menu />)
    expect(isOpen('a')).toBe(true)
    expect(isOpen('b')).toBe(false)
  })

  it('is closed when it comes back as a mobile sheet', () => {
    mockMobile()
    const { rerender } = render(<Menu />)
    fireEvent.click(screen.getByText('a'))
    expect(isOpen('a')).toBe(true)
    rerender(<Menu outer={false} />)
    rerender(<Menu />)
    expect(isOpen('a')).toBe(false)
  })

  it('leaves nothing open when the menu then goes from wide to narrow', () => {
    const { rerender } = render(<Menu mode="wide" />)
    rerender(<Menu mode="wide" inner={false} />)
    expect(isOpen('a')).toBe(true)
    rerender(<Menu inner={false} />)
    expect(isOpen('a')).toBe(false)
  })

  it('comes back expanded around the active item in the wide accordion', () => {
    const { rerender } = render(<Menu mode="wide" />)
    expect(isOpen('b')).toBe(true)
    rerender(<Menu mode="wide" outer={false} />)
    rerender(<Menu mode="wide" />)
    expect(isOpen('a')).toBe(true)
    expect(isOpen('b')).toBe(true)
  })
})
