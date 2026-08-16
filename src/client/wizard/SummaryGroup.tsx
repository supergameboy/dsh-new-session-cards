import clsx from 'clsx'
import { useState } from 'react'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import { NS } from '../locales.ts'
import { StateBadge } from './StateBadge.tsx'
import css from './SummaryGroup.module.css'

/** One pickable workspace row for the Step3 switch list. */
export interface WorkspaceRow {
  readonly id: string
  readonly title: string
}

/**
 * Step3 review card: the workspace sub-card spans full width with an inline
 * switch list; access mode and plan mode sit side by side as status cards.
 * Access/plan show the «将使用当前…» badge (full same-source controls are a
 * registered stub — see the style-spec stub list).
 * @param props - workspace facts + verbs, access/plan status, and the locale seat.
 * @returns the summary group element.
 */
export function SummaryGroup({ workspace, workspaces, onSwitchWorkspace, t }: {
  workspace: { id: string; title: string } | null
  workspaces: readonly WorkspaceRow[]
  onSwitchWorkspace: (id: string) => void
  t: PropsLocale<typeof NS>['t']
}) {
  const [picking, setPicking] = useState(false)
  const shown = workspace?.title ?? t('workspace.empty')
  const others = workspace === null
    ? workspaces
    : workspaces.filter(row => row.id !== workspace.id)

  return (
    <div className={css.group}>
      <div className={css.workspaceCard}>
        <div className={css.workspaceHeader}>
          <span className={css.subTitle}>{t('workspace.title')}</span>
          <button type="button" className={css.switch} onClick={() => { setPicking(open => !open) }} aria-expanded={picking}>
            {t('workspace.switch')}
          </button>
        </div>
        <span className={clsx(css.workspaceName, workspace === null && css.workspaceEmpty)}>{shown}</span>
        {picking && (
          <ul className={css.pickList} role="listbox" aria-label={t('workspace.title')}>
            {others.length === 0 && <li className={css.pickEmpty}>{t('preset.empty')}</li>}
            {others.map(row => (
              <li key={row.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={false}
                  className={css.pickItem}
                  onClick={() => { setPicking(false); onSwitchWorkspace(row.id) }}
                >
                  {row.title}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className={css.sideRow}>
        <div className={css.sideCard}>
          <span className={css.subTitle}>{t('access.title')}</span>
          <StateBadge variant="default" label={t('access.default')} t={t} />
        </div>
        <div className={css.sideCard}>
          <span className={css.subTitle}>{t('plan.title')}</span>
          <StateBadge variant="default" label={t('plan.off')} t={t} />
        </div>
      </div>
    </div>
  )
}
