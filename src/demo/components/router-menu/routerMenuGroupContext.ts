import { createContext } from 'react'

// Whether an Item or a Group is rendered inside a Group — used only for styling. Active state itself
// comes from SideMenu's own registry, not from this context.
export const RouterMenuGroupContext = createContext(false)
