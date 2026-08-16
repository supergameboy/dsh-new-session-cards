import clsx from 'clsx'
import css from './StepNav.module.css'

/** One step node of the wizard progress bar. */
export interface StepNavItem {
  /** Step index (0-based). */
  readonly step: number
  /** Display name (localized at the caller). */
  readonly label: string
  /** Whether the step has been visited — visited steps are re-enterable. */
  readonly visited: boolean
}

/**
 * Three-node wizard progress bar. The current node is filled; completed nodes
 * show a check and are clickable; unvisited nodes stay muted. Keyboard: each
 * node is a real button (Tab + Enter).
 * @param props - the steps, the active index, and the jump callback.
 * @returns the step bar element.
 */
export function StepNav({ items, current, onJump }: {
  items: readonly StepNavItem[]
  current: number
  onJump: (step: number) => void
}) {
  return (
    <ol className={css.root} aria-label="wizard steps">
      {items.map((item, index) => {
        const isCurrent = item.step === current
        const isDone = item.step < current || (item.visited && !isCurrent)
        return (
          <li key={item.step} className={clsx(css.node, isCurrent && css.current, isDone && css.done)}>
            {index > 0 && <span className={clsx(css.connector, item.step <= current && css.connectorDone)} aria-hidden="true" />}
            <button
              type="button"
              className={clsx(css.circle, isCurrent && css.circleCurrent, isDone && css.circleDone)}
              onClick={() => { onJump(item.step) }}
              aria-current={isCurrent ? 'step' : undefined}
              aria-disabled={!isDone && !isCurrent}
              tabIndex={isDone ? 0 : -1}
            >
              {isDone ? '✓' : item.step + 1}
            </button>
            <span className={css.name}>{item.label}</span>
          </li>
        )
      })}
    </ol>
  )
}
