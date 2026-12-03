// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { SideMenu } from '../index'

describe('server rendering', () => {
  it('renders without a DOM (no window/matchMedia) and assumes desktop', () => {
    expect(typeof window).toBe('undefined')

    const html = renderToString(
      <SideMenu activeId="item" defaultWidthMode="wide">
        <SideMenu.Item id="item">
          {(state, p) => (
            <button {...p}>
              {state.widthMode}/{String(state.isMobile)}
            </button>
          )}
        </SideMenu.Item>
        <SideMenu.SubMenu id="parent" trigger={(_, p) => <button {...p}>Parent</button>}>
          <SideMenu.Item id="child">{(_, p) => <button {...p}>Child</button>}</SideMenu.Item>
        </SideMenu.SubMenu>
      </SideMenu>,
    )

    expect(html).toContain('<nav aria-label="Sidebar">')
    expect(html).toContain('aria-current="page"')
    // The viewport is unknown on the server — the stored width mode is rendered as-is.
    expect(html.replace(/<!-- -->/g, '')).toContain('wide/false')
  })
})
