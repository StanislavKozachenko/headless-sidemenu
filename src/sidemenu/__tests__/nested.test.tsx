import { useState } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SideMenu, type WidthMode } from '../index'

function mockMobile(matches: boolean) {
  window.matchMedia = ((query: string) =>
    ({
      matches,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }) as unknown as MediaQueryList) as typeof window.matchMedia
}

function Leaf({ id, onSelect }: { id: string; onSelect?: (id: string) => void }) {
  return (
    <SideMenu.Item id={id} onSelect={onSelect}>
      {(_, p) => <button {...p}>{id}</button>}
    </SideMenu.Item>
  )
}

/**
 * a > (a1, b > (b1, c > c1), d > d1), e > e1, top.
 * `activeId` seeds the state and moves it when it changes, like a router would.
 */
function Menu({
  activeId = null,
  mode = 'wide',
  onSubMenuSelect = false,
}: {
  activeId?: string | null
  mode?: WidthMode
  onSubMenuSelect?: boolean
}) {
  const [selected, setSelected] = useState(activeId)
  const [prevActiveId, setPrevActiveId] = useState(activeId)
  if (activeId !== prevActiveId) {
    setPrevActiveId(activeId)
    setSelected(activeId)
  }
  const subMenu = (id: string) => ({
    id,
    onSelect: onSubMenuSelect ? setSelected : undefined,
    trigger: (
      state: { hasActiveDescendant: boolean },
      p: React.ComponentPropsWithRef<'button'>,
    ) => (
      <button {...p} data-has-descendant={state.hasActiveDescendant}>
        {id}
      </button>
    ),
  })
  return (
    <>
      <SideMenu activeId={selected} defaultWidthMode={mode}>
        <SideMenu.SubMenu {...subMenu('a')}>
          <Leaf id="a1" onSelect={setSelected} />
          <SideMenu.SubMenu {...subMenu('b')}>
            <Leaf id="b1" onSelect={setSelected} />
            <SideMenu.SubMenu {...subMenu('c')}>
              <Leaf id="c1" onSelect={setSelected} />
            </SideMenu.SubMenu>
          </SideMenu.SubMenu>
          <SideMenu.SubMenu {...subMenu('d')}>
            <Leaf id="d1" onSelect={setSelected} />
          </SideMenu.SubMenu>
        </SideMenu.SubMenu>
        <SideMenu.SubMenu {...subMenu('e')}>
          <Leaf id="e1" onSelect={setSelected} />
        </SideMenu.SubMenu>
        <Leaf id="top" onSelect={setSelected} />
        <SideMenu.Toggle>
          {({ toggleProps }) => <button {...toggleProps}>toggle</button>}
        </SideMenu.Toggle>
      </SideMenu>
      <button>outside</button>
    </>
  )
}

const el = (text: string) => screen.getByText(text)
/** The ids of the expanded submenus, in document order. */
const openIds = () =>
  ['a', 'b', 'c', 'd', 'e'].filter((id) => el(id).getAttribute('aria-expanded') === 'true').join('')

afterEach(() => {
  vi.useRealTimers()
  mockMobile(false)
})

describe('nested submenus: wide', () => {
  it('expands every ancestor of a deep-linked item and marks them all', () => {
    render(<Menu activeId="c1" />)
    expect(openIds()).toBe('abc')
    for (const id of ['a', 'b', 'c']) expect(el(id)).toHaveAttribute('data-has-descendant', 'true')
    expect(el('d')).toHaveAttribute('data-has-descendant', 'false')
  })

  it('expands a nested submenu that is itself active', () => {
    render(<Menu activeId="b" />)
    expect(openIds()).toBe('ab')
  })

  it('follows activeId to another branch', () => {
    const { rerender } = render(<Menu activeId="c1" />)
    rerender(<Menu activeId="d1" />)
    expect(openIds()).toBe('ad')
    rerender(<Menu activeId="e1" />)
    expect(openIds()).toBe('e')
    rerender(<Menu activeId="top" />)
    expect(openIds()).toBe('')
  })

  it('opening a nested submenu keeps its parent open and closes only its sibling', async () => {
    const user = userEvent.setup()
    render(<Menu />)
    await user.click(el('a'))
    await user.click(el('b'))
    await user.click(el('c'))
    expect(openIds()).toBe('abc')
    await user.click(el('d'))
    expect(openIds()).toBe('ad')
  })

  it('collapsing a submenu collapses what is open inside it', async () => {
    const user = userEvent.setup()
    render(<Menu activeId="c1" />)
    await user.click(el('b'))
    expect(openIds()).toBe('a')
    await user.click(el('b'))
    expect(openIds()).toBe('ab')
    await user.click(el('a'))
    expect(openIds()).toBe('')
  })

  it('collapsing the outermost submenu moves focus from a nested item to its trigger', () => {
    render(<Menu activeId="c1" />)
    el('c1').focus()
    fireEvent.click(el('a'))
    expect(openIds()).toBe('')
    expect(el('a')).toHaveFocus()
  })

  it('stays open on outside clicks and when focus moves on', async () => {
    const user = userEvent.setup()
    render(<Menu activeId="c1" />)
    el('c1').focus()
    await user.click(el('outside'))
    expect(openIds()).toBe('abc')
  })
})

describe('nested submenus: narrow', () => {
  it('does not open flyouts from a deep link', () => {
    render(<Menu activeId="c1" mode="narrow" />)
    expect(openIds()).toBe('')
    expect(el('a')).toHaveAttribute('data-has-descendant', 'true')
  })

  it('hovering a nested trigger opens a second flyout and keeps the first', () => {
    render(<Menu mode="narrow" />)
    fireEvent.mouseEnter(el('a'))
    fireEvent.mouseEnter(el('b'))
    expect(openIds()).toBe('ab')
    fireEvent.mouseEnter(el('d'))
    expect(openIds()).toBe('ad')
    fireEvent.mouseEnter(el('e'))
    expect(openIds()).toBe('e')
  })

  it('the nested flyout survives the gap on the way into it', () => {
    vi.useFakeTimers()
    render(<Menu mode="narrow" />)
    fireEvent.mouseEnter(el('a'))
    const aContent = el('a1').closest('ul')!
    const bContent = el('b1').closest('ul')!
    fireEvent.mouseEnter(aContent)
    fireEvent.mouseEnter(el('b'))
    // Out of the first flyout, into the gap between the two...
    fireEvent.mouseLeave(el('b'))
    fireEvent.mouseLeave(aContent)
    act(() => void vi.advanceTimersByTime(100))
    // ...and into the second one, which is inside the first in the DOM: both are entered.
    fireEvent.mouseEnter(aContent)
    fireEvent.mouseEnter(bContent)
    act(() => void vi.advanceTimersByTime(1000))
    expect(openIds()).toBe('ab')
  })

  it('leaving a nested flyout for its parent closes only the nested one, leaving both closes both', () => {
    vi.useFakeTimers()
    render(<Menu mode="narrow" />)
    fireEvent.mouseEnter(el('a'))
    fireEvent.mouseEnter(el('b'))
    fireEvent.mouseLeave(el('b1').closest('ul')!, { relatedTarget: el('a1') })
    act(() => void vi.advanceTimersByTime(150))
    expect(openIds()).toBe('a')

    fireEvent.mouseEnter(el('b'))
    fireEvent.mouseLeave(el('b1').closest('ul')!)
    fireEvent.mouseLeave(el('a1').closest('ul')!)
    act(() => void vi.advanceTimersByTime(150))
    expect(openIds()).toBe('')
  })

  it('a pointer press closes the flyouts it is outside of', () => {
    render(<Menu mode="narrow" />)
    const openAll = () => ['a', 'b', 'c'].forEach((id) => fireEvent.mouseEnter(el(id)))
    openAll()
    fireEvent.pointerDown(el('c1'))
    expect(openIds()).toBe('abc')
    fireEvent.pointerDown(el('b1'))
    expect(openIds()).toBe('ab')
    fireEvent.pointerDown(el('outside'))
    expect(openIds()).toBe('')
  })

  it('selecting keeps the flyouts around the selection and closes deeper ones', () => {
    render(<Menu mode="narrow" />)
    for (const id of ['a', 'b', 'c']) fireEvent.mouseEnter(el(id))
    fireEvent.click(el('c1'))
    expect(openIds()).toBe('abc')
    fireEvent.click(el('a1'))
    expect(openIds()).toBe('a')
    fireEvent.click(el('top'))
    expect(openIds()).toBe('')
  })

  it('moving focus out closes level by level, and is not pulled back', () => {
    render(<Menu mode="narrow" />)
    for (const id of ['a', 'b', 'c']) fireEvent.click(el(id))
    act(() => el('c1').focus())
    act(() => el('b1').focus())
    expect(openIds()).toBe('ab')
    act(() => el('outside').focus())
    expect(openIds()).toBe('')
    expect(el('outside')).toHaveFocus()
  })
})

describe.each<WidthMode>(['narrow', 'wide'])('nested submenus: keyboard, %s', (mode) => {
  it('opens with Enter level by level; Escape closes one level per press', async () => {
    const user = userEvent.setup()
    render(<Menu mode={mode} />)
    for (const id of ['a', 'b', 'c']) {
      act(() => el(id).focus())
      await user.keyboard('{Enter}')
    }
    expect(openIds()).toBe('abc')
    act(() => el('c1').focus())

    await user.keyboard('{Escape}')
    expect(openIds()).toBe('ab')
    expect(el('c')).toHaveFocus()
    // From the trigger of a closed submenu, Escape closes the submenu around it.
    await user.keyboard('{Escape}')
    expect(openIds()).toBe('a')
    expect(el('b')).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(openIds()).toBe('')
    expect(el('a')).toHaveFocus()
  })
})

describe('Escape while focus is outside the menu', () => {
  it('closes flyouts opened by hover, one level per press, and leaves focus alone', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Menu mode="narrow" />
        <input aria-label="search" />
      </>,
    )
    const input = screen.getByLabelText('search')
    input.focus()
    fireEvent.mouseEnter(screen.getByText('a'))
    fireEvent.mouseEnter(screen.getByText('b'))
    expect(screen.getByText('b')).toHaveAttribute('aria-expanded', 'true')

    await user.keyboard('{Escape}')
    expect(screen.getByText('b')).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByText('a')).toHaveAttribute('aria-expanded', 'true')

    await user.keyboard('{Escape}')
    expect(screen.getByText('a')).toHaveAttribute('aria-expanded', 'false')
    expect(input).toHaveFocus()
  })

  it('does not collapse the wide accordion', async () => {
    const user = userEvent.setup()
    render(<Menu mode="wide" activeId="b1" />)
    await user.keyboard('{Escape}')
    expect(screen.getByText('b')).toHaveAttribute('aria-expanded', 'true')
  })
})

describe('nested submenus: switching modes', () => {
  it('wide to narrow closes everything, narrow to wide expands the whole active branch', () => {
    render(<Menu activeId="c1" />)
    fireEvent.click(el('toggle'))
    expect(openIds()).toBe('')
    for (const id of ['a', 'd']) fireEvent.mouseEnter(el(id))
    expect(openIds()).toBe('ad')
    fireEvent.click(el('toggle'))
    expect(openIds()).toBe('abc')
  })

  it('returns focus to the outermost trigger when the switch hides a nested item', () => {
    render(<Menu activeId="c1" />)
    el('c1').focus()
    fireEvent.click(el('toggle'))
    expect(el('a')).toHaveFocus()
  })
})

describe.each<WidthMode>(['narrow', 'wide'])('nested submenus: reselecting, %s', (mode) => {
  it('selecting the item that is already active keeps its submenus open', () => {
    render(<Menu activeId="c1" mode={mode} />)
    if (mode === 'narrow') for (const id of ['a', 'b', 'c']) fireEvent.mouseEnter(el(id))
    el('c1').focus()
    fireEvent.click(el('c1'))
    fireEvent.keyDown(el('c1'), { key: 'Enter' })
    expect(openIds()).toBe('abc')
    expect(el('c1')).toHaveFocus()
  })
})

describe('nested submenus: mobile', () => {
  it('a nested submenu toggles inside the sheet and ignores taps elsewhere in it', () => {
    mockMobile(true)
    render(<Menu />)
    fireEvent.click(el('a'))
    fireEvent.click(el('b'))
    expect(openIds()).toBe('ab')
    fireEvent.pointerDown(el('a1'))
    act(() => el('b1').focus())
    act(() => el('a1').focus())
    expect(openIds()).toBe('ab')
    fireEvent.click(el('b'))
    expect(openIds()).toBe('a')
  })

  it('a tap outside closes the whole sheet', () => {
    mockMobile(true)
    render(<Menu />)
    fireEvent.click(el('a'))
    fireEvent.click(el('b'))
    fireEvent.pointerDown(el('outside'))
    expect(openIds()).toBe('')
  })

  it.each(['a1', 'b1', 'c1'])('selecting %s closes the sheet and refocuses its trigger', (id) => {
    mockMobile(true)
    render(<Menu />)
    for (const subMenu of ['a', 'b', 'c']) fireEvent.click(el(subMenu))
    el(id).focus()
    fireEvent.click(el(id))
    expect(openIds()).toBe('')
    expect(el('a')).toHaveFocus()
  })

  it.each(['a1', 'b1', 'c1'])('selecting %s when it is already active closes the sheet', (id) => {
    mockMobile(true)
    render(<Menu activeId={id} />)
    for (const subMenu of ['a', 'b', 'c']) fireEvent.click(el(subMenu))
    expect(openIds()).toBe('abc')
    el(id).focus()
    fireEvent.click(el(id))
    expect(openIds()).toBe('')
    expect(el('a')).toHaveFocus()
  })

  it('selecting a nested submenu through its own onSelect keeps the sheet open', () => {
    mockMobile(true)
    render(<Menu onSubMenuSelect />)
    fireEvent.click(el('a'))
    fireEvent.click(el('b'))
    expect(openIds()).toBe('ab')
    fireEvent.click(el('b'))
    expect(openIds()).toBe('a')
  })
})
