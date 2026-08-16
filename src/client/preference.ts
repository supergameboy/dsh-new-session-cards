/**
 * Wizard preference: whether new sessions use the card wizard or the standard
 * hero input bar. Persisted in localStorage (a client-only plugin cannot
 * register a host settings namespace), mirrored in a snapshot store so the
 * settings row and the chain selector share one reactive source.
 */
import { createSnapshotStore } from '@deepseek-ai/dsh-client-runtime/client'

const STORAGE_KEY = 'dsh-new-session-cards:useWizard'

/** Read the persisted preference; any storage failure falls back to enabled. */
function readPersisted(): boolean {
  try {
    if (typeof localStorage === 'undefined') return true
    return localStorage.getItem(STORAGE_KEY) !== '0'
  } catch {
    return true
  }
}

/** Reactive mirror of the preference (true = wizard on). */
export const wizardEnabled = createSnapshotStore<boolean>(readPersisted())

/**
 * Update the preference: persists to localStorage (best effort) and publishes
 * to the store. False makes the chain selector stop taking over new sessions.
 * @param value - whether the wizard should appear for new sessions.
 */
export function setWizardEnabled(value: boolean): void {
  try {
    if (typeof localStorage === 'undefined') return
    if (value) localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, '0')
  } catch {
    // Storage unavailable: the change applies to this page only.
  }
  wizardEnabled.set(value)
}
