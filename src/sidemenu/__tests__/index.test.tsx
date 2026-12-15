import { render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import {
  SideMenu,
  useSideMenu,
  useSideMenuItem,
  useSideMenuSubMenu,
  useSideMenuToggle,
  type SideMenuToggleProps,
  type ToggleProps,
} from '../index'

describe('barrel exports', () => {
  it('exposes the compound SideMenu component and its parts', () => {
    expect(SideMenu.Item).toBeDefined()
    expect(SideMenu.SubMenu).toBeDefined()
    expect(SideMenu.Toggle).toBeDefined()
  })

  it('exports the Toggle prop types, so a styled toggle can be typed from the barrel alone', () => {
    // Typed purely from the public entry point — this file fails `tsc` if either type goes missing.
    function StyledToggle(props: ToggleProps) {
      return <button {...props}>Toggle</button>
    }
    const children: SideMenuToggleProps['children'] = ({ toggleProps }) => (
      <StyledToggle {...toggleProps} />
    )
    const { getByRole } = render(
      <SideMenu activeId={null}>
        <SideMenu.Toggle>{children}</SideMenu.Toggle>
      </SideMenu>,
    )
    expect(getByRole('button', { name: 'Toggle' })).toHaveAttribute('aria-pressed', 'false')
  })

  const hooks: Array<[string, () => unknown]> = [
    ['useSideMenu', () => useSideMenu()],
    ['useSideMenuItem', () => useSideMenuItem('id')],
    ['useSideMenuSubMenu', () => useSideMenuSubMenu('id')],
    ['useSideMenuToggle', () => useSideMenuToggle()],
  ]

  it.each(hooks)('%s throws a descriptive error outside <SideMenu>', (_name, useHook) => {
    function Bad() {
      useHook()
      return null
    }
    // React also logs the error to console in addition to throwing — silence that noise here.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<Bad />)).toThrow('must be used within a <SideMenu>')
    consoleError.mockRestore()
  })
})
