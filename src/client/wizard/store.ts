/**
 * Wizard state: the UI store (step / visited / submitting) rides the slot
 * store seat; the confirmed latch and the preset roster are apply-closure
 * snapshot stores the chain selector and the inject face read directly.
 */
import { defineStore, type EngineStoreHandle } from '@deepseek-ai/dsh-client-runtime/client'

/** One agent-preset option rendered as a Step1 card. */
export interface WizardPresetOption {
  readonly id: string
  readonly name: string
  readonly description?: string
  readonly isDefault: boolean
}

/** Step1 roster snapshot: the deployment presets plus the staged current id. */
export interface WizardPresetsState {
  status: 'idle' | 'loading' | 'ready' | 'error'
  options: readonly WizardPresetOption[]
  /** The staged current preset id (the deployment default until a pick lands). */
  current: string
  error: string | null
}

/** The chain selector's matched carrier. */
export interface WizardMatch {
  readonly kind: 'new-session-wizard'
}

/** Minimum model-directory contract the Step2 grid reads (structural subset of the service's snapshot). */
export interface ModelDirectoryView {
  readonly current: { readonly provider: string; readonly model: string } | null
  readonly groups: readonly {
    readonly id: string
    readonly name: string
    readonly models: readonly {
      readonly id: string
      readonly name: string
      readonly description?: string
    }[]
  }[]
  readonly status: 'idle' | 'loading' | 'ready' | 'selecting' | 'error'
  readonly error: string | null
}

/** Wizard UI state (step navigation + submission latch). */
export interface WizardUiState {
  /** Active step index 0..2. */
  step: number
  /** Whether each step has been visited (visited steps are re-enterable). */
  visited: readonly boolean[]
  /** True while the confirm submission is in flight. */
  submitting: boolean
}

type WizardUiActions = {
  setStep: (draft: WizardUiState, step: number) => void
  markVisited: (draft: WizardUiState, step: number) => void
  setSubmitting: (draft: WizardUiState, submitting: boolean) => void
}

/**
 * Declare the wizard UI store.
 * @returns the store handle (identity follows the applying fiber).
 */
export function createWizardUiStore(): EngineStoreHandle<WizardUiState, WizardUiActions> {
  return defineStore({
    init: (): WizardUiState => ({ step: 0, visited: [true, false, false], submitting: false }),
    actions: {
      setStep: (d, step) => { d.step = step },
      markVisited: (d, step) => {
        if (d.visited[step]) return
        const visited = [...d.visited]
        visited[step] = true
        d.visited = visited
      },
      setSubmitting: (d, submitting) => { d.submitting = submitting },
    },
  })
}
