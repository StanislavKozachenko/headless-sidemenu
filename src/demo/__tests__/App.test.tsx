import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from '../App'

describe('demo switcher', () => {
  it('exposes which demo is selected, not just by colour', async () => {
    const user = userEvent.setup()
    render(<App />)
    const switcher = within(screen.getByRole('group', { name: 'Demo' }))
    const router = switcher.getByRole('button', { name: 'React Router demo' })
    const plain = switcher.getByRole('button', { name: 'Plain useState demo' })
    expect(router).toHaveAttribute('aria-pressed', 'true')
    expect(plain).toHaveAttribute('aria-pressed', 'false')

    await user.click(plain)
    expect(router).toHaveAttribute('aria-pressed', 'false')
    expect(plain).toHaveAttribute('aria-pressed', 'true')
  })
})
