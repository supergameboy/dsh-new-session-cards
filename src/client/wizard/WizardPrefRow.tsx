import { useState } from 'react'
import type { SnapshotStore } from '@deepseek-ai/dsh-client-runtime/client'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { IconChevronDownOutline14, Menu } from '@deepseek-ai/dsh-client-ui-primitives'
import { NS } from '../locales.ts'
import css from './WizardPrefRow.module.css'

/** Registration-side preference face for the General-settings row. */
export interface WizardPrefRowInjected {
  hooks: {
    /** Persisted preference bound as useWizardEnabled. */
    wizardEnabled: SnapshotStore<boolean>
  }
  /** Change the preference. */
  setEnabled: (value: boolean) => void
}

/** Full Settings-row props. */
export type WizardPrefRowProps =
  PropsRuntime<'settings.general.item'>
  & PropsLocale<typeof NS>
  & InjectFace<WizardPrefRowInjected>

const OPTIONS = [
  { id: 'on', value: true },
  { id: 'off', value: false },
] as const

/**
 * General-settings row: whether new sessions show the configuration wizard.
 * @param props - the preference face and the locale seat.
 * @returns the preference row.
 */
export function WizardPrefRow({ useWizardEnabled, setEnabled, t }: WizardPrefRowProps) {
  const enabled = useWizardEnabled(value => value)
  const [open, setOpen] = useState(false)

  return (
    <div className={css.row}>
      <div className={css.rowText}>
        <div className={css.title}>{t('pref.title')}</div>
        <div className={css.desc}>{t('pref.desc')}</div>
      </div>
      <Menu
        open={open}
        onClose={() => { setOpen(false) }}
        items={OPTIONS.map(option => ({ id: option.id, label: option.value ? t('pref.on') : t('pref.off') }))}
        selectedId={enabled ? 'on' : 'off'}
        onSelect={(id) => {
          setOpen(false)
          setEnabled(OPTIONS.find(option => option.id === id)?.value ?? true)
        }}
        align="end"
        portal
        anchor={(
          <button
            type="button"
            className={css.selector}
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={() => { setOpen(value => !value) }}
          >
            {enabled ? t('pref.on') : t('pref.off')}
            <IconChevronDownOutline14 className={css.chevron} />
          </button>
        )}
      />
    </div>
  )
}
