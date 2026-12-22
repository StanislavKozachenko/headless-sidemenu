import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { RouterMenu } from '../RouterMenu'

const TrendsIcon = () => <svg data-testid="icon-trends" />
const TasksIcon = () => <svg data-testid="icon-tasks" />

function renderMenu(initialPath: string) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <RouterMenu>
        <RouterMenu.Item to="/" icon={TrendsIcon} label="Trends" />
        <RouterMenu.Item to="/tasks" icon={TasksIcon} label="Tasks" />
      </RouterMenu>
    </MemoryRouter>,
  )
}

function buttonFor(testId: string) {
  return screen.getByTestId(testId).closest('button') as HTMLButtonElement
}

const originalMatchMedia = window.matchMedia

/** Evaluates `(max-width: Npx)` queries against a pretend viewport width. */
function mockViewportWidth(width: number) {
  window.matchMedia = ((query: string) => {
    const max = /max-width:\s*([\d.]+)px/.exec(query)
    return {
      matches: max ? width <= Number(max[1]) : false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    } as unknown as MediaQueryList
  }) as typeof window.matchMedia
}

describe('RouterMenu', () => {
  afterEach(() => {
    window.matchMedia = originalMatchMedia
  })

  // Tailwind's `md:` desktop layout starts at exactly 768px, so the menu must not be in mobile
  // mode there — the width toggle (hidden on mobile) is the visible tell.
  it.each([
    [767, false],
    [767.5, false],
    [768, true],
    [1024, true],
  ])('at a %spx viewport: desktop behaviour = %s', (width, desktop) => {
    mockViewportWidth(width)
    renderMenu('/')
    expect(screen.queryByRole('button', { name: /sidebar/i }) !== null).toBe(desktop)
  })

  it('gives icon-only buttons (narrow mode) an accessible name', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <RouterMenu>
          <RouterMenu.Item to="/" icon={TrendsIcon} label="Trends" />
          <RouterMenu.Group icon={TasksIcon} label="Clients">
            <RouterMenu.Item to="/clients/list" label="List" />
          </RouterMenu.Group>
        </RouterMenu>
      </MemoryRouter>,
    )
    expect(screen.getByRole('button', { name: 'Trends' })).toBe(buttonFor('icon-trends'))
    expect(screen.getByRole('button', { name: 'Clients' })).toBe(buttonFor('icon-tasks'))
  })

  it('marks the item matching the current route as active — no id/path map involved', () => {
    renderMenu('/tasks')
    expect(buttonFor('icon-tasks')).toHaveAttribute('aria-current', 'page')
    expect(buttonFor('icon-trends')).not.toHaveAttribute('aria-current')
  })

  it('navigates on click without the consumer touching the router', async () => {
    const user = userEvent.setup()
    renderMenu('/tasks')
    await user.click(buttonFor('icon-trends'))
    expect(buttonFor('icon-trends')).toHaveAttribute('aria-current', 'page')
    expect(buttonFor('icon-tasks')).not.toHaveAttribute('aria-current')
  })
})
