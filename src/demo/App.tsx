import { useState } from 'react'
import { RouterProvider } from 'react-router-dom'
import { router } from './routes/router'
import { PlainStateDemo } from './PlainStateDemo'

const TABS = [
  { id: 'router', label: 'React Router demo' },
  { id: 'plain', label: 'Plain useState demo' },
] as const

type Tab = (typeof TABS)[number]['id']

export default function App() {
  const [tab, setTab] = useState<Tab>('router')

  return (
    <div className="flex h-screen flex-col">
      <div
        role="group"
        aria-label="Demo"
        className="flex gap-1 border-b border-gray-200 bg-white p-2 text-sm"
      >
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            // The selected demo is otherwise marked by colour alone.
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
            className={`rounded-md px-3 py-1.5 ${
              tab === id
                ? 'bg-blue-50 font-medium text-blue-600'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-hidden">
        {tab === 'router' ? <RouterProvider router={router} /> : <PlainStateDemo />}
      </div>
    </div>
  )
}
