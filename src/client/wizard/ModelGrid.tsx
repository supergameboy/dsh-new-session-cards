import clsx from 'clsx'
import { useEffect, useSyncExternalStore } from 'react'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import { NS } from '../locales.ts'
import type { ModelDirectoryView } from './store.ts'
import { StateBadge } from './StateBadge.tsx'
import css from './ModelGrid.module.css'

/** Step2 data face: the session's shared model directory plus the verbs. */
export interface ModelGridInjected {
  readonly store: { getSnapshot(): ModelDirectoryView; subscribe(fn: () => void): () => void }
  readonly load: () => void
  readonly select: (selection: { provider: string; model: string }) => Promise<boolean>
}

/** Provider accent strip hues, cycled per provider (decorative only; the label text carries the info). */
const PROVIDER_ACCENTS = [
  'var(--dsw-alias-state-business-primary)',
  'var(--dsw-alias-state-success-primary)',
  'var(--dsw-alias-state-warn-primary)',
  'var(--dsw-alias-state-error-primary)',
] as const

/**
 * Step2 model picker: one selectable card per model, provider identified by a
 * label with a decorative accent strip. The current model carries a «默认»
 * badge when it equals the settings default. Loading shows a skeleton; errors
 * show an inline retry.
 * @param props - the injected directory face, whether the current model is the default, and the locale seat.
 * @returns the card grid element.
 */
export function ModelGrid({ models, currentIsDefault, t }: {
  models: ModelGridInjected
  currentIsDefault: boolean
  t: PropsLocale<typeof NS>['t']
}) {
  const state = useSyncExternalStore(
    fn => models.store.subscribe(fn),
    () => models.store.getSnapshot(),
  )

  // Load the directory on mount (nothing else ever triggers it).
  useEffect(() => {
    models.load()
  }, [models.load])

  if (state.status === 'loading' || state.status === 'idle') {
    return (
      <div className={css.grid} aria-busy="true">
        {[0, 1, 2, 3].map(index => <div key={index} className={clsx(css.card, css.skeleton)} />)}
      </div>
    )
  }
  if (state.status === 'error') {
    return (
      <div className={css.error} role="alert">
        <span>{t('model.error').replace('{error}', state.error ?? '')}</span>
        <button type="button" className={css.retry} onClick={models.load}>{t('model.retry')}</button>
      </div>
    )
  }
  const rows = state.groups.flatMap((group, groupIndex) =>
    group.models.map(model => ({
      key: `${group.id}/${model.id}`,
      providerLabel: group.name,
      accent: PROVIDER_ACCENTS[groupIndex % PROVIDER_ACCENTS.length],
      model,
      selection: { provider: group.id, model: model.id },
    })))
  if (rows.length === 0) {
    return <div className={css.empty}>{t('model.empty')}</div>
  }

  return (
    <div className={css.grid} role="radiogroup" aria-label={t('step2.title')}>
      {rows.map(row => {
        const selected = state.current !== null
          && state.current.provider === row.selection.provider
          && state.current.model === row.selection.model
        return (
          <button
            key={row.key}
            type="button"
            role="radio"
            aria-checked={selected}
            className={clsx(css.card, selected && css.cardSelected)}
            onClick={() => { void models.select(row.selection) }}
          >
            <span className={css.providerRow}>
              <span className={css.accent} style={{ background: row.accent }} aria-hidden="true" />
              <span className={css.providerLabel}>{row.providerLabel}</span>
              {selected && currentIsDefault && <StateBadge variant="default" t={t} />}
            </span>
            <span className={css.cardName}>{row.model.name}</span>
            {row.model.description !== undefined && <span className={css.cardDesc}>{row.model.description}</span>}
            {selected && <span className={css.check} aria-hidden="true">✓</span>}
          </button>
        )
      })}
    </div>
  )
}
