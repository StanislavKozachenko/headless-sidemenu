import { render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import {
  SideMenu,
  useSideMenu,
  useSideMenuItem,
  useSideMenuSubMenu,
  useSideMenuToggle,
} from '../index'

describe('barrel exports', () => {
  it('exposes the compound SideMenu component and its parts', () => {
    expect(SideMenu.Item).toBeDefined()
    expect(SideMenu.SubMenu).toBeDefined()
    expect(SideMenu.Toggle).toBeDefined()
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
