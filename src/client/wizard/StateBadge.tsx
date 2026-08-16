import clsx from 'clsx'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import { NS } from '../locales.ts'
import css from './StateBadge.module.css'

/** Badge variants: the source status of a configuration value. */
export type StateBadgeVariant = 'default' | 'configured' | 'missing'

/**
 * Small source-status badge («默认» / «已配置» / «缺失»). Decorative labeling
 * only — never focusable; the surrounding control carries the accessible name.
 * @param props - variant, optional custom label, and the locale seat.
 * @returns the badge element.
 */
export function StateBadge({ variant, label, t }: {
  variant: StateBadgeVariant
  label?: string
  t: PropsLocale<typeof NS>['t']
}) {
  const text = label ?? (
    variant === 'default' ? t('badge.default')
      : variant === 'configured' ? t('badge.configured')
        : t('badge.missing')
  )
  return <span className={clsx(css.badge, css[variant])} aria-hidden="true">{text}</span>
}
