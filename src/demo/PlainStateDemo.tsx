import { useState } from 'react'
import { AppSideMenu } from './components/AppSideMenu'

export function PlainStateDemo() {
  const [activeId, setActiveId] = useState('trends')

  return (
    <div className="flex h-full">
      <AppSideMenu activeId={activeId} onNavigate={setActiveId} />
      <main className="flex-1 overflow-y-auto p-8 pb-20 md:pb-8">
        <h1 className="text-lg font-medium text-gray-900">Active: {activeId}</h1>
        <p className="mt-1 text-sm text-gray-500">Driven by plain useState — no router involved.</p>
      </main>
    </div>
  )
}
