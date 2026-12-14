import { flushSync } from 'react-dom'

export type TransitionOrigin = {
  x: number
  y: number
}

const DURATION_MS = 950
const FRAME_COUNT = 30
const POINT_COUNT = 72
const MAX_WOBBLE = 0.09

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}

/*
 * Builds clip-path keyframes for an organic, liquid-like blob that grows from
 * the origin until it covers the viewport. Every frame has the same number of
 * polygon points, so the browser can interpolate smoothly between them.
 */
function buildLiquidKeyframes({ x, y }: TransitionOrigin): Keyframe[] {
  const { innerWidth: width, innerHeight: height } = window
  const farthestCorner = Math.hypot(Math.max(x, width - x), Math.max(y, height - y))
  // Extra room so the inward dips of the wobble still cover the far corner.
  const finalRadius = farthestCorner * (1 + MAX_WOBBLE) + 24

  return Array.from({ length: FRAME_COUNT + 1 }, (_, frame) => {
    const progress = frame / FRAME_COUNT
    const radius = finalRadius * easeInOutCubic(progress)
    // Strong ripples while spreading, settling as it fills the page.
    const wobble = MAX_WOBBLE * Math.sin(Math.PI * Math.min(progress * 1.15, 1))

    const points = Array.from({ length: POINT_COUNT }, (_, index) => {
      const angle = (index / POINT_COUNT) * Math.PI * 2
      const ripple =
        0.55 * Math.sin(3 * angle + progress * 5) +
        0.3 * Math.sin(5 * angle - progress * 7 + 1.3) +
        0.15 * Math.sin(9 * angle + progress * 11)
      const pointRadius = radius * (1 + wobble * ripple)

      return `${(x + Math.cos(angle) * pointRadius).toFixed(1)}px ${(
        y +
        Math.sin(angle) * pointRadius
      ).toFixed(1)}px`
    })

    return { clipPath: `polygon(${points.join(', ')})` }
  })
}

/*
 * Runs `applyTheme` inside a view transition and reveals the new theme with a
 * liquid spill starting at `origin`. Falls back to an instant switch when the
 * browser lacks the API or the visitor prefers reduced motion.
 */
export function runThemeTransition(applyTheme: () => void, origin?: TransitionOrigin) {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (!origin || prefersReducedMotion || typeof document.startViewTransition !== 'function') {
    applyTheme()
    return
  }

  const root = document.documentElement
  // Color transitions would make the revealed area fade in from the old theme.
  root.classList.add('theme-switching')

  const transition = document.startViewTransition(() => {
    flushSync(applyTheme)
  })

  transition.ready
    .then(() => {
      root.animate(buildLiquidKeyframes(origin), {
        duration: DURATION_MS,
        easing: 'linear',
        pseudoElement: '::view-transition-new(root)',
      })
    })
    .catch(() => undefined)

  transition.finished.finally(() => {
    root.classList.remove('theme-switching')
  })
}
