import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SideMenu } from '../index'

const item = <SideMenu.Item id="item">{(_, p) => <button {...p}>Item</button>}</SideMenu.Item>

describe('root <nav> props', () => {
  it('names the landmark "Sidebar" by default', () => {
    render(<SideMenu activeId={null}>{item}</SideMenu>)
    expect(screen.getByRole('navigation', { name: 'Sidebar' })).toBeInTheDocument()
  })

  it('lets aria-label rename the landmark (localisation, several menus on a page)', () => {
    render(
      <SideMenu activeId={null} aria-label="Боковое меню">
        {item}
      </SideMenu>,
    )
    expect(screen.getByRole('navigation', { name: 'Боковое меню' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Sidebar' })).not.toBeInTheDocument()
  })

  it('drops the default aria-label when the landmark is named by aria-labelledby', () => {
    render(
      <>
        <h2 id="menu-heading">Workspace</h2>
        <SideMenu activeId={null} aria-labelledby="menu-heading">
          {item}
        </SideMenu>
      </>,
    )
    const nav = screen.getByRole('navigation', { name: 'Workspace' })
    expect(nav).not.toHaveAttribute('aria-label')
  })

  it('passes other attributes through to the <nav>', () => {
    render(
      <SideMenu activeId={null} id="main-menu" className="menu" data-testid="menu">
        {item}
      </SideMenu>,
    )
    const nav = screen.getByTestId('menu')
    expect(nav.tagName).toBe('NAV')
    expect(nav).toHaveAttribute('id', 'main-menu')
    expect(nav).toHaveClass('menu')
  })
})
