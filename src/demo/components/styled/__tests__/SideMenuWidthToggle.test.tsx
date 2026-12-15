import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { SideMenu } from '../../../../sidemenu'
import { SideMenuWidthToggle } from '../SideMenuWidthToggle'

describe('SideMenuWidthToggle', () => {
  it('keeps one accessible name and conveys the state through aria-pressed only', async () => {
    const user = userEvent.setup()
    render(
      <SideMenu activeId={null} defaultWidthMode="narrow">
        <SideMenuWidthToggle />
      </SideMenu>,
    )
    const toggle = screen.getByRole('button', { name: 'Expand sidebar' })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(toggle).toHaveAccessibleName('Expand sidebar')

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    expect(toggle).toHaveAccessibleName('Expand sidebar')
  })
})
