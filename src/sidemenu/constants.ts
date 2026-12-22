// Delay before closing on mouseleave, so the cursor can travel diagonally into the flyout.
export const HOVER_CLOSE_DELAY_MS = 150

// `max-width` is inclusive, while CSS frameworks start their desktop layout at exactly 768px
// (`min-width: 768px`, e.g. Tailwind's `md:`) — so the default sits just below it. The fraction
// covers the non-integer viewport widths a zoomed page can have.
export const DEFAULT_MOBILE_BREAKPOINT = 767.98
