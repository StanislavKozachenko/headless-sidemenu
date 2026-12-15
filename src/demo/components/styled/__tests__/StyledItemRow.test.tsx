import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { SideMenu } from '../../../../sidemenu'
import { StyledItemRow } from '../StyledItemRow'

const Icon = () => <svg />

function Menu() {
  return (
    <SideMenu activeId={null} defaultWidthMode="narrow">
      <SideMenu.Item id="tasks">
        {(state, itemProps) => (
          <StyledItemRow state={state} itemProps={itemProps} icon={Icon} label="Tasks" />
        )}
      </SideMenu.Item>
    </SideMenu>
  )
}

describe('StyledItemRow tooltip (narrow mode)', () => {
  it('is hidden until the item is hovered or focused', () => {
    render(<Menu />)
    expect(screen.queryByText('Tasks')).not.toBeInTheDocument()
  })

  it('shows on hover', async () => {
    const user = userEvent.setup()
    render(<Menu />)
    await user.hover(screen.getByRole('button', { name: 'Tasks' }))
    expect(screen.getByText('Tasks')).toBeInTheDocument()
    await user.unhover(screen.getByRole('button', { name: 'Tasks' }))
    expect(screen.queryByText('Tasks')).not.toBeInTheDocument()
  })

  it('shows on keyboard focus too, and hides on blur', async () => {
    const user = userEvent.setup()
    render(<Menu />)
    await user.tab()
    expect(screen.getByRole('button', { name: 'Tasks' })).toHaveFocus()
    expect(screen.getByText('Tasks')).toBeInTheDocument()
    await user.tab()
    expect(screen.queryByText('Tasks')).not.toBeInTheDocument()
  })
})
