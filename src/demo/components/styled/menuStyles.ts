import type { WidthMode } from '../../../sidemenu'

export const FLYOUT_CLASS =
  // Narrow-mode flyout: a small floating card next to the trigger icon.
  'w-48 space-y-1 rounded-lg border border-gray-200 bg-white p-2 shadow-lg aria-hidden:hidden ' +
  // Wide-mode accordion: plain nested list, no card chrome.
  'data-[width-mode=wide]:w-auto data-[width-mode=wide]:space-y-0.5 data-[width-mode=wide]:rounded-none ' +
  'data-[width-mode=wide]:border-0 data-[width-mode=wide]:bg-transparent data-[width-mode=wide]:p-0 ' +
  'data-[width-mode=wide]:pt-1 data-[width-mode=wide]:shadow-none ' +
  // Mobile: a bottom sheet instead of a floating card. The oversized shadow spread fakes a
  // dimmed backdrop without needing a separate overlay element.
  'data-[mobile=true]:fixed data-[mobile=true]:inset-x-0 data-[mobile=true]:bottom-0 data-[mobile=true]:top-auto ' +
  'data-[mobile=true]:left-auto data-[mobile=true]:w-full data-[mobile=true]:space-y-1 ' +
  'data-[mobile=true]:rounded-t-2xl data-[mobile=true]:rounded-b-none data-[mobile=true]:border-x-0 ' +
  'data-[mobile=true]:border-b-0 data-[mobile=true]:p-3 data-[mobile=true]:pb-6 data-[mobile=true]:z-30 ' +
  'data-[mobile=true]:max-h-dvh data-[mobile=true]:overflow-y-auto ' +
  'data-[mobile=true]:shadow-[0_0_0_9999px_rgba(0,0,0,0.4)]'

/**
 * A submenu nested in another one. Narrow: a second card next to the first. Wide and mobile: an
 * indented inline list (on mobile it expands inside the parent's sheet, not as a second sheet).
 */
export const NESTED_FLYOUT_CLASS =
  'w-48 space-y-1 rounded-lg border border-gray-200 bg-white p-2 shadow-lg aria-hidden:hidden ' +
  'data-[width-mode=wide]:ml-4 data-[width-mode=wide]:w-auto data-[width-mode=wide]:space-y-0.5 ' +
  'data-[width-mode=wide]:rounded-none data-[width-mode=wide]:border-0 data-[width-mode=wide]:p-0 ' +
  'data-[width-mode=wide]:pt-0.5 data-[width-mode=wide]:shadow-none ' +
  'data-[mobile=true]:ml-4 data-[mobile=true]:w-auto data-[mobile=true]:rounded-none ' +
  'data-[mobile=true]:border-0 data-[mobile=true]:p-0 data-[mobile=true]:pt-1 data-[mobile=true]:shadow-none'

/** Mobile: fixed bottom tab bar. Desktop (md:): side column, narrow/wide via widthMode. */
export function menuContainerClassName(widthMode: WidthMode): string {
  return (
    'fixed inset-x-0 bottom-0 z-20 w-screen flex border-t border-gray-200 bg-white px-1 py-1 ' +
    'md:static md:inset-auto md:z-auto md:flex-col md:border-t-0 md:border-r md:px-2 md:py-3 ' +
    '[&>ul]:flex [&>ul]:w-full [&>ul]:flex-row [&>ul]:items-center [&>ul]:justify-around [&>ul]:gap-1 ' +
    'md:[&>ul]:h-full md:[&>ul]:w-auto md:[&>ul]:flex-col md:[&>ul]:items-stretch md:[&>ul]:justify-start ' +
    'md:transition-[width] ' +
    // Scrolls only in wide mode: in narrow mode it would clip the flyouts, which stick out sideways.
    (widthMode === 'wide' ? 'md:w-60 md:overflow-y-auto' : 'md:w-16')
  )
}
