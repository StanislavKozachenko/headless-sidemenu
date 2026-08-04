import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SideMenu } from '../index'

describe('width mode', () => {
  it('toggles narrow -> wide -> narrow when uncontrolled', async () => {
    const user = userEvent.setup()
    render(
      <SideMenu activeId={null}>
        <SideMenu.Toggle>
          {({ widthMode, toggleProps }) => <button {...toggleProps}>{widthMode}</button>}
        </SideMenu.Toggle>
      </SideMenu>,
    )
    const button = screen.getByRole('button')
    expect(button).toHaveTextContent('narrow')
    await user.click(button)
    expect(button).toHaveTextContent('wide')
    await user.click(button)
    expect(button).toHaveTextContent('narrow')
  })

  it('calls onWidthModeChange and stays pinned when controlled', async () => {
    const user = userEvent.setup()
    const onWidthModeChange = vi.fn()
    render(
      <SideMenu activeId={null} widthMode="narrow" onWidthModeChange={onWidthModeChange}>
        <SideMenu.Toggle>
          {({ widthMode, toggleProps }) => <button {...toggleProps}>{widthMode}</button>}
        </SideMenu.Toggle>
      </SideMenu>,
    )
    const button = screen.getByRole('button')
    await user.click(button)
    expect(onWidthModeChange).toHaveBeenCalledWith('wide')
    expect(button).toHaveTextContent('narrow')
  })
})
