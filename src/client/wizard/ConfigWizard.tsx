import { useEffect, useRef } from 'react'
import type { PropsLocale, PropsRuntime, PropsStore } from '@deepseek-ai/dsh-client-ui-slots'
import { NS } from '../locales.ts'
import { createWizardUiStore, type WizardMatch } from './store.ts'
import type { PresetGridInjected } from './PresetGrid.tsx'
import type { ModelGridInjected } from './ModelGrid.tsx'
import { PresetGrid } from './PresetGrid.tsx'
import { ModelGrid } from './ModelGrid.tsx'
import { SummaryGroup } from './SummaryGroup.tsx'
import { StepNav } from './StepNav.tsx'
import { ConfirmBar } from './ConfirmBar.tsx'
import css from './ConfigWizard.module.css'

/** Registration-side business face of the wizard (data bridge + verbs). */
export interface WizardInjected {
  /** Step1 roster face. */
  presets: PresetGridInjected
  /** Step2 directory face. */
  models: ModelGridInjected
  /** Whether the current model equals the settings default (badge input). */
  currentModelIsDefault: boolean
  /** Confirm the configuration and flip the wizard into the input card (no message is sent). */
  confirm: () => Promise<void>
  /** Skip the wizard: flip to the standard input card with default configuration (no message is sent). */
  skip: () => Promise<void>
  /** Switch the New Session flow to another workspace's blank session. */
  startSession: (workspaceId: string) => void
  /** Arm the composer block (called on mount; the input bar stays unreachable). */
  block: () => void
  /** Clear the composer block (called on unmount / confirm). */
  unblock: () => void
}

/** Full wizard props: chain matched share + standard kit + store + injected face + locale seat. */
export type ConfigWizardProps =
  PropsRuntime<'conversation.composer'>
  & { matched: WizardMatch }
  & PropsStore<ReturnType<typeof createWizardUiStore>>
  & WizardInjected
  & PropsLocale<typeof NS>

const STEP_KEYS: readonly ['step.taskMode', 'step.model', 'step.rest'] = [
  'step.taskMode', 'step.model', 'step.rest',
]

/**
 * The new-session configuration wizard (COMP-001): the composer-takeover
 * entry rendered while a blank session has not been confirmed. Header, step
 * bar, one step card, and the action bar; Esc steps back. On confirm the
 * apply-side latch flips, the chain re-routes to the fallback input bar.
 * @param props - see {@link ConfigWizardProps}.
 * @returns the full-screen wizard element.
 */
export function ConfigWizard({
  useSession, useWorkspaces, useStore, actions,
  presets, models, currentModelIsDefault, confirm, skip, startSession, block, unblock, t,
}: ConfigWizardProps) {
  const session = useSession(s => s)
  const workspaces = useWorkspaces(s => s)
  const step = useStore(s => s.step)
  const visited = useStore(s => s.visited)
  const submitting = useStore(s => s.submitting)
  const headingRef = useRef<HTMLHeadingElement | null>(null)

  const sessionId = session?.sessionId
  const currentWorkspace = sessionId === undefined
    ? undefined
    : workspaces.items.find(workspace => workspace.sessionIds.includes(sessionId))
  const workspaceRows = workspaces.items
    .filter(workspace => workspace.title !== undefined)
    .map(workspace => ({ id: workspace.workspaceId, title: workspace.title }))

  // Focus the step heading on step changes so keyboard users land on the new
  // step's content (WCAG 2.1 AA focus management).
  useEffect(() => {
    headingRef.current?.focus()
  }, [step])

  // Arm the composer block while the wizard owns the screen: even if the
  // fallback bar were briefly rendered, the first message cannot be sent
  // until confirm clears the block. Unmount (the flip) clears it.
  useEffect(() => {
    block()
    return () => { unblock() }
  }, [block, unblock])

  // Esc steps back (no-op on the first step) — the wizard is the whole
  // screen, so Esc never dismisses the configuration silently.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape' || step === 0 || submitting) return
      event.preventDefault()
      actions.setStep(step - 1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => { window.removeEventListener('keydown', onKeyDown) }
  }, [step, submitting, actions])

  const presetsReady = presets.store.getSnapshot().status === 'ready'
  const modelsReady = models.store.getSnapshot().status === 'ready'
  const canAdvance = !submitting && (step === 0 ? presetsReady : step === 1 ? modelsReady : true)

  const advance = (): void => {
    if (submitting) return
    if (step < 2) {
      actions.markVisited(step + 1)
      actions.setStep(step + 1)
      return
    }
    actions.setSubmitting(true)
    void confirm().catch(() => { actions.setSubmitting(false) })
  }

  const useStandard = (): void => {
    if (submitting) return
    actions.setSubmitting(true)
    void skip().catch(() => { actions.setSubmitting(false) })
  }

  return (
    <div className={css.root} data-new-session-wizard="">
      <header className={css.header}>
        <h1 ref={headingRef} tabIndex={-1} className={css.title}>{t('wizard.title')}</h1>
        <p className={css.subtitle}>{t('wizard.subtitle')}</p>
      </header>
      <StepNav
        items={STEP_KEYS.map((key, index) => ({ step: index, label: t(key), visited: visited[index] }))}
        current={step}
        onJump={(target) => { actions.setStep(target) }}
      />
      <main className={css.stage}>
        {step === 0 && (
          <section key="step0" className={css.step}>
            <h2 className={css.stepTitle}>{t('step1.title')}</h2>
            <p className={css.stepHint}>{t('step1.hint')}</p>
            <PresetGrid presets={presets} t={t} />
          </section>
        )}
        {step === 1 && (
          <section key="step1" className={css.step}>
            <h2 className={css.stepTitle}>{t('step2.title')}</h2>
            <p className={css.stepHint}>{t('step2.hint')}</p>
            <ModelGrid models={models} currentIsDefault={currentModelIsDefault} t={t} />
          </section>
        )}
        {step === 2 && (
          <section key="step2" className={css.step}>
            <h2 className={css.stepTitle}>{t('step3.title')}</h2>
            <p className={css.stepHint}>{t('step3.hint')}</p>
            <SummaryGroup
              workspace={currentWorkspace === undefined ? null : { id: currentWorkspace.workspaceId, title: currentWorkspace.title }}
              workspaces={workspaceRows}
              onSwitchWorkspace={(id) => { startSession(id) }}
              t={t}
            />
          </section>
        )}
      </main>
      <ConfirmBar
        step={step}
        canAdvance={canAdvance}
        submitting={submitting}
        onBack={() => { actions.setStep(Math.max(0, step - 1)) }}
        onAdvance={advance}
        t={t}
      />
      <div className={css.standardRow}>
        <button type="button" className={css.standardButton} onClick={useStandard} disabled={submitting}>
          {t('standard.title')}
        </button>
        <span className={css.standardHint}>{t('standard.desc')}</span>
      </div>
    </div>
  )
}
