import { RouterMenuRoot } from './RouterMenuRoot'
import { RouterMenuItem } from './RouterMenuItem'
import { RouterMenuGroup } from './RouterMenuGroup'

export const RouterMenu = Object.assign(RouterMenuRoot, {
  Item: RouterMenuItem,
  Group: RouterMenuGroup,
})
