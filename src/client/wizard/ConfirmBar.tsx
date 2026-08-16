import { Button } from '@deepseek-ai/dsh-client-ui-primitives'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import { NS } from '../locales.ts'
import css from './ConfirmBar.module.css'

/**
 * Bottom action bar: ghost Back on the left, the primary Next / Confirm on
 * the right (theme Button atoms). The primary is disabled while the step's
 * data is not ready and shows a loading label while submitting.
 * @param props - step, readiness, submission state, verbs, and the locale seat.
 * @returns the action bar element.
 */
export function ConfirmBar({ step, canAdvance, submitting, onBack, onAdvance, t }: {
  step: number
  canAdvance: boolean
  submitting: boolean
  onBack: () => void
  onAdvance: () => void
  t: PropsLocale<typeof NS>['t']
}) {
  const isLast = step === 2
  return (
    <div className={css.bar}>
      {step > 0 && (
        <Button variant="ghost" className={css.action} onClick={onBack} disabled={submitting}>
          {t('back')}
        </Button>
      )}
      <Button
        variant="primary"
        className={css.action}
        onClick={onAdvance}
        disabled={!canAdvance || submitting}
        aria-busy={submitting}
      >
        {submitting ? t('submitting') : isLast ? t('confirm') : t('next')}
      </Button>
    </div>
  )
}
