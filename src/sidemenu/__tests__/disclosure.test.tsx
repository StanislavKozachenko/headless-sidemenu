import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { SideMenu, type WidthMode } from '../index'

function Menu({ defaultWidthMode }: { defaultWidthMode: WidthMode }) {
  return (
    <>
      <SideMenu activeId={null} defaultWidthMode={defaultWidthMode}>
        <SideMenu.SubMenu id="parent" trigger={(_, p) => <button {...p}>Parent</button>}>
          <SideMenu.Item id="child1">{(_, p) => <button {...p}>Child 1</button>}</SideMenu.Item>
          <SideMenu.Item id="child2">{(_, p) => <button {...p}>Child 2</button>}</SideMenu.Item>
        </SideMenu.SubMenu>
        <SideMenu.Item id="other">{(_, p) => <button {...p}>Other</button>}</SideMenu.Item>
      </SideMenu>
      <button>Outside</button>
    </>
  )
}

function content() {
  return screen.getByText('Child 1').closest('ul') as HTMLUListElement
}

// The pattern implemented here is the WAI-ARIA APG "Disclosure Navigation Menu":
// https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/
describe('disclosure pattern', () => {
  it('links the trigger to its content with aria-controls', () => {
    render(<Menu defaultWidthMode="wide" />)
    expect(content().id).not.toBe('')
    expect(screen.getByText('Parent')).toHaveAttribute('aria-controls', content().id)
  })

  it('does not announce the trigger as a menu popup — the content is a list, not role="menu"', async () => {
    const user = userEvent.setup()
    render(<Menu defaultWidthMode="narrow" />)
    const trigger = screen.getByText('Parent')
    expect(trigger).not.toHaveAttribute('aria-haspopup')
    await user.click(trigger)
    expect(trigger).not.toHaveAttribute('aria-haspopup')
  })

  it.each<WidthMode>(['narrow', 'wide'])(
    '%s mode: collapsed content is inert, so its hidden items cannot receive focus',
    async (mode) => {
      const user = userEvent.setup()
      render(<Menu defaultWidthMode={mode} />)
      expect(content()).toHaveAttribute('inert')

      await user.click(screen.getByText('Parent'))
      expect(content()).not.toHaveAttribute('inert')
    },
  )

  it.each<WidthMode>(['narrow', 'wide'])(
    '%s mode: Escape with focus inside the content closes it and refocuses the trigger',
    async (mode) => {
      const user = userEvent.setup()
      render(<Menu defaultWidthMode={mode} />)
      const trigger = screen.getByText('Parent')
      trigger.focus()
      await user.keyboard('{Enter}')
      await user.tab()
      await user.tab()
      expect(screen.getByText('Child 2')).toHaveFocus()

      await user.keyboard('{Escape}')
      expect(trigger).toHaveAttribute('aria-expanded', 'false')
      expect(trigger).toHaveFocus()
    },
  )

  it('narrow mode: tabbing out of the flyout closes it', async () => {
    const user = userEvent.setup()
    render(<Menu defaultWidthMode="narrow" />)
    const trigger = screen.getByText('Parent')
    trigger.focus()
    await user.keyboard('{Enter}')
    await user.tab()
    expect(screen.getByText('Child 1')).toHaveFocus()
    // Moving between the trigger and its own items keeps it open.
    await user.tab({ shift: true })
    expect(trigger).toHaveFocus()
    expect(trigger).toHaveAttribute('aria-expanded', 'true')

    await user.tab()
    await user.tab()
    await user.tab()
    expect(screen.getByText('Other')).toHaveFocus()
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('narrow mode: shift-tabbing back past the trigger closes the flyout', async () => {
    const user = userEvent.setup()
    render(
      <>
        <button>Before</button>
        <Menu defaultWidthMode="narrow" />
      </>,
    )
    const trigger = screen.getByText('Parent')
    trigger.focus()
    await user.keyboard('{Enter}')
    await user.tab({ shift: true })
    expect(screen.getByText('Before')).toHaveFocus()
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('wide mode: the inline accordion stays open when focus moves on', async () => {
    const user = userEvent.setup()
    render(<Menu defaultWidthMode="wide" />)
    const trigger = screen.getByText('Parent')
    trigger.focus()
    await user.keyboard('{Enter}')
    await user.tab()
    await user.tab()
    await user.tab()
    expect(screen.getByText('Other')).toHaveFocus()
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
  })
})
