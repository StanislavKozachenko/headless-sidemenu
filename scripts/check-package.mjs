// Packs the library, installs the tarball in a throwaway project and uses it there the way a
// consumer would: type-checks against the published declarations, then renders in plain Node.
//
// Usage: node scripts/check-package.mjs [react version or range, default: the lowest supported]
import { execSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const react = process.argv[2] ?? pkg.peerDependencies.react.replace(/^\^/, '')

const dir = mkdtempSync(join(tmpdir(), 'sidemenu-package-'))
const run = (command, cwd = dir) =>
  execSync(command, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })

const consumer = `
import { renderToString } from 'react-dom/server'
import { SideMenu, useSideMenu, type SideMenuProps, type WidthMode } from 'headless-sidemenu'

// Fails to compile if the declarations didn't resolve and everything silently became \`any\`.
// @ts-expect-error -- 'huge' is not a width mode
const invalid: WidthMode = 'huge'
// @ts-expect-error -- activeId is required
const incomplete: SideMenuProps = { children: null }
void [invalid, incomplete]

function Mode() {
  return <i>{useSideMenu().widthMode}</i>
}

const html = renderToString(
  <SideMenu activeId="north" defaultWidthMode="wide" id="menu">
    <SideMenu.SubMenu
      id="inventory"
      placement="right-start"
      trigger={(state, props) => <button {...props}>{state.widthMode}</button>}
    >
      <SideMenu.Item id="north">
        {(state, props) => <button {...props}>{String(state.isActive)}</button>}
      </SideMenu.Item>
    </SideMenu.SubMenu>
    <Mode />
  </SideMenu>,
)

for (const part of ['<nav aria-label="Sidebar" id="menu">', 'aria-current="page"', 'inert=""', '<i>wide</i>']) {
  if (!html.includes(part)) throw new Error(\`Missing \${part} in \${html}\`)
}
`

try {
  const [{ filename, files }] = JSON.parse(run(`npm pack --json --pack-destination "${dir}"`, root))
  const unexpected = files
    .map((file) => file.path)
    .filter((path) => !/^(dist-lib\/.+\.(js|d\.ts)|package\.json|README\.md|LICENSE)$/.test(path))
  if (unexpected.length > 0) throw new Error(`Unexpected files in the tarball: ${unexpected}`)

  writeFileSync(join(dir, 'package.json'), JSON.stringify({ private: true, type: 'module' }))
  writeFileSync(join(dir, 'consumer.tsx'), consumer)
  const { typescript, '@types/react': types, '@types/react-dom': domTypes } = pkg.devDependencies
  run(
    `npm install --no-audit --no-fund "./${filename}" "react@${react}" "react-dom@${react}" ` +
      `"typescript@${typescript}" "@types/react@${types}" "@types/react-dom@${domTypes}"`,
  )

  // No skipLibCheck: the package's own declarations are checked too.
  const tsc = 'npx tsc consumer.tsx --strict --target es2022 --jsx react-jsx --types react'
  run(`${tsc} --module esnext --moduleResolution bundler --noEmit`)
  run(`${tsc} --module nodenext`)
  run('node consumer.js')

  console.log(`${filename}: ${files.length} files, works with React ${react}`)
} finally {
  rmSync(dir, { recursive: true, force: true })
}
