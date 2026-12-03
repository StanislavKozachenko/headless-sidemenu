import { render } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SideMenu } from '../index'

function mockMobile(matches: boolean) {
  window.matchMedia = ((query: string) =>
    ({
      matches,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }) as unknown as MediaQueryList) as typeof window.matchMedia
}

function Menu() {
  return (
    <SideMenu activeId={null} defaultWidthMode="wide">
      <SideMenu.Item id="item">
        {(state, p) => <button {...p}>{state.isMobile ? 'mobile' : state.widthMode}</button>}
      </SideMenu.Item>
    </SideMenu>
  )
}

describe('hydration', () => {
  afterEach(() => {
    mockMobile(false)
  })

  it('hydrates server markup on a mobile viewport without a mismatch, then switches to mobile', async () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    container.innerHTML = renderToString(<Menu />)
    expect(container.textContent).toBe('wide')

    mockMobile(true)
    const onRecoverableError = vi.fn()
    // React reports hydration mismatches through console.error as well.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<Menu />, { container, hydrate: true, onRecoverableError })

    expect(onRecoverableError).not.toHaveBeenCalled()
    expect(consoleError).not.toHaveBeenCalled()
    expect(container.textContent).toBe('mobile')
    consoleError.mockRestore()
  })
})
