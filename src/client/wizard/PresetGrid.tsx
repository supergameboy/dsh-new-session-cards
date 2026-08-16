import clsx from 'clsx'
import { useEffect, useSyncExternalStore } from 'react'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import { NS } from '../locales.ts'
import type { WizardPresetsState } from './store.ts'
import { StateBadge } from './StateBadge.tsx'
import css from './PresetGrid.module.css'

/** Step1 data face: the preset roster store plus the selection verb. */
export interface PresetGridInjected {
  readonly store: { getSnapshot(): WizardPresetsState; subscribe(fn: () => void): () => void }
  readonly load: () => void
  /** Apply one preset; the store's current moves on success. */
  readonly select: (id: string) => Promise<boolean>
}

/**
 * Step1 task-mode picker: one selectable card per agent preset. The selected
 * card gets a brand outline + check; the deployment default carries a
 * «默认» badge so a skipped choice is always visible. Loading shows a
 * skeleton; errors show an inline retry.
 * @param props - the injected roster face and the locale seat.
 * @returns the card grid element.
 */
export function PresetGrid({ presets, t }: {
  presets: PresetGridInjected
  t: PropsLocale<typeof NS>['t']
}) {
  const state = useSyncExternalStore(
    fn => presets.store.subscribe(fn),
    () => presets.store.getSnapshot(),
  )

  // Load the roster on mount (nothing else ever triggers it).
  useEffect(() => {
    presets.load()
  }, [presets.load])

  if (state.status === 'loading' || state.status === 'idle') {
    return (
      <div className={css.grid} aria-busy="true">
        {[0, 1, 2].map(index => <div key={index} className={clsx(css.card, css.skeleton)} />)}
      </div>
    )
  }
  if (state.status === 'error') {
    return (
      <div className={css.error} role="alert">
        <span>{t('preset.error').replace('{error}', state.error ?? '')}</span>
        <button type="button" className={css.retry} onClick={presets.load}>{t('preset.retry')}</button>
      </div>
    )
  }
  if (state.options.length === 0) {
    return <div className={css.empty}>{t('preset.empty')}</div>
  }

  return (
    <div className={css.grid} role="radiogroup" aria-label={t('step1.title')}>
      {state.options.map(option => {
        const selected = option.id === state.current
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            className={clsx(css.card, selected && css.cardSelected)}
            onClick={() => { void presets.select(option.id) }}
          >
            <span className={css.cardTop}>
              <span className={css.cardName}>{option.name}</span>
              {option.isDefault && <StateBadge variant="default" t={t} />}
            </span>
            {option.description !== undefined && <span className={css.cardDesc}>{option.description}</span>}
            {selected && <span className={css.check} aria-hidden="true">✓</span>}
          </button>
        )
      })}
    </div>
  )
}
