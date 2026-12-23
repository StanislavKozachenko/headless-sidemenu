import { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SideMenu, type ItemProps } from '../index'

function mockMobile(matches: boolean) {
  window.matchMedia = ((query: string) =>
    ({
      matches,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }) as unknown as MediaQueryList) as typeof window.matchMedia
}

function contentOf(label: string) {
  return screen.getByText(label).closest('ul')
}

describe('mobile', () => {
  afterEach(() => {
    mockMobile(false)
  })

  it('forces widthMode to narrow regardless of the stored preference', () => {
    mockMobile(true)
    render(
      <SideMenu activeId={null} defaultWidthMode="wide">
        <SideMenu.Item id="item">
          {(state, p) => <button {...p}>{state.widthMode}</button>}
        </SideMenu.Item>
      </SideMenu>,
    )
    expect(screen.getByText('narrow')).toBeInTheDocument()
  })

  it('tapping a SubMenu trigger toggles it open and closed (no hover precursor on mobile)', async () => {
    mockMobile(true)
    const user = userEvent.setup()
    render(
      <SideMenu activeId={null}>
        <SideMenu.SubMenu id="parent" trigger={(_, p) => <button {...p}>Parent</button>}>
          <SideMenu.Item id="child">{(_, p) => <button {...p}>Child</button>}</SideMenu.Item>
        </SideMenu.SubMenu>
      </SideMenu>,
    )
    const trigger = screen.getByText('Parent')
    await user.click(trigger)
    expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'false')
    await user.click(trigger)
    expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'true')
  })

  it('selecting an item inside the sheet closes it, unlike desktop wide mode', async () => {
    mockMobile(true)
    const user = userEvent.setup()

    function Menu() {
      const [activeId, setActiveId] = useState<string | null>(null)
      return (
        <SideMenu activeId={activeId}>
          <SideMenu.SubMenu id="parent" trigger={(_, p) => <button {...p}>Parent</button>}>
            <SideMenu.Item id="child" onSelect={setActiveId}>
              {(_, p) => <button {...p}>Child</button>}
            </SideMenu.Item>
          </SideMenu.SubMenu>
        </SideMenu>
      )
    }

    render(<Menu />)
    await user.click(screen.getByText('Parent'))
    await user.click(screen.getByText('Child'))
    expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'true')
  })

  it('returns focus to the trigger when selecting an item closes the sheet', async () => {
    mockMobile(true)
    const user = userEvent.setup()

    function Menu() {
      const [activeId, setActiveId] = useState<string | null>(null)
      return (
        <SideMenu activeId={activeId}>
          <SideMenu.SubMenu id="parent" trigger={(_, p) => <button {...p}>Parent</button>}>
            <SideMenu.Item id="child" onSelect={setActiveId}>
              {(_, p) => <button {...p}>Child</button>}
            </SideMenu.Item>
          </SideMenu.SubMenu>
        </SideMenu>
      )
    }

    render(<Menu />)
    await user.click(screen.getByText('Parent'))
    await user.tab()
    expect(screen.getByText('Child')).toHaveFocus()
    await user.keyboard('{Enter}')
    // The sheet's content is inert once closed — focus left on the item would fall to <body>.
    expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('Parent')).toHaveFocus()
  })

  it('holding Enter on an item closes the sheet without reopening it', async () => {
    mockMobile(true)
    const user = userEvent.setup()
    render(
      <SideMenu activeId={null}>
        <SideMenu.SubMenu id="parent" trigger={(_, p) => <button {...p}>Parent</button>}>
          <SideMenu.Item id="child">{(_, p) => <button {...p}>Child</button>}</SideMenu.Item>
        </SideMenu.SubMenu>
      </SideMenu>,
    )
    const trigger = screen.getByText('Parent')
    await user.click(trigger)
    screen.getByText('Child').focus()
    fireEvent.keyDown(screen.getByText('Child'), { key: 'Enter' })
    expect(trigger).toHaveFocus()
    // The key is still down, and its repeats now go to the trigger.
    fireEvent.keyDown(trigger, { key: 'Enter', repeat: true })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('a SubMenu with its own onSelect stays open after tapping its own trigger', async () => {
    mockMobile(true)
    const user = userEvent.setup()

    function Menu() {
      const [activeId, setActiveId] = useState<string | null>(null)
      return (
        <SideMenu activeId={activeId}>
          <SideMenu.SubMenu
            id="parent"
            onSelect={setActiveId}
            trigger={(_, p) => <button {...p}>Parent</button>}
          >
            <SideMenu.Item id="child">{(_, p) => <button {...p}>Child</button>}</SideMenu.Item>
          </SideMenu.SubMenu>
        </SideMenu>
      )
    }

    render(<Menu />)
    await user.click(screen.getByText('Parent'))
    // Tapping the trigger both opens the sheet and makes the SubMenu itself active — that
    // activeId change must not immediately re-close the sheet it just opened.
    expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'false')
  })

  it('does not auto-open a sheet on mount, even when activeId is a deep link to a SubMenu itself', () => {
    mockMobile(true)
    render(
      <SideMenu activeId="parent">
        <SideMenu.SubMenu id="parent" trigger={(_, p) => <button {...p}>Parent</button>}>
          <SideMenu.Item id="child">{(_, p) => <button {...p}>Child</button>}</SideMenu.Item>
        </SideMenu.SubMenu>
      </SideMenu>,
    )
    expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'true')
  })

  // Evaluates `(max-width: Npx)` against a pretend viewport width.
  it.each([
    [undefined, 767, 'mobile'],
    [undefined, 767.5, 'mobile'],
    [undefined, 768, 'desktop'],
    [768, 768, 'mobile'],
    [1023.98, 1023, 'mobile'],
    [1023.98, 1024, 'desktop'],
  ])('mobileBreakpoint=%s at a %spx viewport is %s', (mobileBreakpoint, width, expected) => {
    window.matchMedia = ((query: string) => ({
      matches: width <= Number(/max-width: ([\d.]+)px/.exec(query)?.[1]),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia
    render(
      <SideMenu activeId={null} mobileBreakpoint={mobileBreakpoint}>
        <SideMenu.Item id="item">
          {(state, p) => <button {...p}>{state.isMobile ? 'mobile' : 'desktop'}</button>}
        </SideMenu.Item>
      </SideMenu>,
    )
    expect(screen.getByRole('button')).toHaveTextContent(expected)
  })
})

describe('mobile: selecting the item that is already active', () => {
  afterEach(() => {
    mockMobile(false)
  })

  /** An open sheet whose only item is active, so activeId can't change. */
  async function renderOpenSheet(item: (itemProps: ItemProps) => React.ReactNode) {
    mockMobile(true)
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(
      <SideMenu activeId="child">
        <SideMenu.SubMenu id="parent" trigger={(_, p) => <button {...p}>Parent</button>}>
          <SideMenu.Item id="child" onSelect={onSelect}>
            {(_, p) => item(p)}
          </SideMenu.Item>
        </SideMenu.SubMenu>
      </SideMenu>,
    )
    await user.click(screen.getByText('Parent'))
    expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'false')
    return { user, onSelect }
  }

  const button = (p: ItemProps) => <button {...p}>Child</button>
  const link = (p: ItemProps) => (
    <a href="#child" {...p}>
      Child
    </a>
  )

  it.each([
    ['button', button],
    ['link', link],
  ])('closes the sheet on click, Enter and Space: %s', async (_, item) => {
    const { user, onSelect } = await renderOpenSheet(item)
    await user.click(screen.getByText('Child'))
    expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('Parent')).toHaveFocus()

    for (const key of ['{Enter}', ' ']) {
      await user.click(screen.getByText('Parent'))
      await user.tab()
      expect(screen.getByText('Child')).toHaveFocus()
      await user.keyboard(key)
      expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'true')
      expect(screen.getByText('Parent')).toHaveFocus()
    }
    expect(onSelect).toHaveBeenCalledTimes(3)
  })

  it('closes the sheet when the click is preventDefault-ed: the item was selected all the same', async () => {
    const { user } = await renderOpenSheet((p) => (
      <a
        href="#child"
        {...p}
        onClick={(e) => {
          e.preventDefault()
          p.onClick(e)
        }}
      >
        Child
      </a>
    ))
    await user.click(screen.getByText('Child'))
    expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'true')
  })

  it.each(['ctrlKey', 'metaKey', 'shiftKey', 'altKey'])(
    'a %s click closes the sheet from a button but not from a link, which opens elsewhere',
    async (modifier) => {
      await renderOpenSheet((p) => (
        <>
          {link(p)}
          <button {...p}>Button</button>
        </>
      ))
      fireEvent.click(screen.getByText('Child'), { [modifier]: true })
      expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'false')
      fireEvent.click(screen.getByText('Button'), { [modifier]: true })
      expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'true')
    },
  )

  it.each([{ disabled: true }, { 'aria-disabled': true }])(
    'a disabled item leaves the sheet open: %o',
    async (disabled) => {
      const { user } = await renderOpenSheet((p) => (
        <button {...p} {...disabled}>
          Child
        </button>
      ))
      await user.click(screen.getByText('Child'))
      expect(contentOf('Child')).toHaveAttribute('aria-hidden', 'false')
    },
  )
})
