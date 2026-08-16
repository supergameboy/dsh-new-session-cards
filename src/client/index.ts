/**
 * New-session configuration wizard, browser half.
 *
 * Registers one selector-routed `conversation.composer` chain entry: while
 * the current session is blank (the hero phase), not yet confirmed, and the
 * wizard preference is enabled, the wizard takes over the composer and walks
 * the user through the full configuration (task mode / model / workspace +
 * access + plan). Confirming advances to Step4 — the in-wizard message
 * composer (draft + Send + the "/" command menu); sending the first message
 * leaves the session's blank phase and the wizard gives way to the
 * conversation. "Use the standard input bar" skips the wizard entirely:
 * it flips an apply-closure latch and the chain re-routes to the fallback
 * input bar. Neither action sends a message by itself.
 *
 * The composer block is both the flip trigger and a guard: from wizard mount
 * to confirm the fallback bar (if ever briefly rendered) stays blocked, so a
 * first message can never be sent outside the wizard.
 */
import { createSnapshotStore } from '@deepseek-ai/dsh-client-runtime/client'
import type { ClientContext, SessionId } from '@deepseek-ai/dsh-client-runtime/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import type {} from '@deepseek-ai/dsh-client-ui-input-trigger/client'
import type { ComposerChainProps } from '@deepseek-ai/dsh-client-ui-conversation/client'
import type { ConnectionHandle } from '@deepseek-ai/dsh-api-remotes/client'
import { NS, zh, en } from './locales.ts'
import { wizardEnabled, setWizardEnabled } from './preference.ts'
import { ConfigWizard } from './wizard/ConfigWizard.tsx'
import type { WizardInjected } from './wizard/ConfigWizard.tsx'
import type { StepInputSlash } from './wizard/StepInput.tsx'
import { WizardPrefRow } from './wizard/WizardPrefRow.tsx'
import type { WizardPrefRowInjected } from './wizard/WizardPrefRow.tsx'
import type { ModelDirectoryView, WizardMatch, WizardPresetOption, WizardPresetsState } from './wizard/store.ts'
import { createWizardUiStore } from './wizard/store.ts'

/** Required client services (cordis fiber inject). */
export const inject = ['slots', 'locale', 'connection', 'remote', 'modelDirectories', 'sessions', 'inputTriggers']

/** The composer-block registry face (structural; owned by ui-conversation). */
interface ComposerBlocks {
  set(sessionId: SessionId, block: { reason: string } | undefined): void
}

/** The model-directory resolver face (structural; owned by ui-model-selection). */
interface ModelDirectories {
  directoryFor(sessionId: SessionId): {
    store: { getSnapshot(): ModelDirectoryView; subscribe(fn: () => void): () => void }
    load(): Promise<unknown>
    select(selection: { provider: string; model: string; reasoningEffort?: string }): Promise<unknown>
  }
}

/**
 * Client plugin body: dictionaries, stores, the chain registration with the
 * wizard selector, and the per-session data bridge.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'new-session-cards: dictionaries')
  const t = ctx.locale.bind(NS)

  const slots = ctx.get('slots')
  if (slots === undefined) return
  const connection = ctx.get('connection') as ConnectionHandle | undefined
  const conversation = ctx.get('conversation') as { blocks: ComposerBlocks } | undefined
  const models = ctx.get('modelDirectories') as ModelDirectories | undefined
  const workspaces = ctx.get('workspaces') as { startSession(workspaceId?: string): void } | undefined

  // Confirmed latch: sessionId -> confirmed. The chain selector reads this
  // snapshot; it is set only by a successful confirm.
  const confirmed = createSnapshotStore<Record<string, boolean>>({})
  // Sessions the wizard armed the composer block for (cleared on unload).
  const blockedSessions = new Set<SessionId>()

  // Step1 roster: deployment presets + the staged current id.
  const presets = createSnapshotStore<WizardPresetsState>({
    status: 'idle', options: [], current: '', error: null,
  })

  const loadPresets = (): void => {
    if (connection === undefined || presets.getSnapshot().status === 'loading') return
    presets.update(s => { s.status = 'loading'; s.error = null })
    void connection.api.agentPresets.list({}).then((response) => {
      if (!response.result.ok) {
        // Extract before the immer mutator: narrowing does not reach the callback.
        const message = response.result.error.message
        presets.update(s => { s.status = 'error'; s.error = message })
        return
      }
      const roster = response.result.value.presets
      const options: WizardPresetOption[] = roster.map(preset => ({
        id: preset.id,
        name: preset.name ?? preset.id,
        ...(preset.description === undefined ? {} : { description: preset.description }),
        isDefault: preset.isDefault,
      }))
      const fallback = options.find(option => option.isDefault)?.id ?? options[0]?.id ?? ''
      presets.update(s => {
        s.status = 'ready'
        s.options = options
        // Keep a staged pick; otherwise fall back to the deployment default.
        if (s.current === '' || !options.some(option => option.id === s.current)) s.current = fallback
      })
    }).catch((error: unknown) => {
      presets.update(s => { s.status = 'error'; s.error = String(error) })
    })
  }

  const selectPreset = async (sessionId: SessionId, id: string): Promise<boolean> => {
    if (connection === undefined) return false
    try {
      const response = await connection.api.agentPresets.select({ sessionId, agentPreset: id })
      if (!response.result.ok) {
        const message = response.result.error.message
        presets.update(s => { s.error = message })
        return false
      }
      const applied = response.result.value.agentPreset
      presets.update(s => { s.current = applied })
      return true
    } catch (error) {
      presets.update(s => { s.error = String(error) })
      return false
    }
  }

  const block = (sessionId: SessionId): void => {
    if (conversation === undefined) return
    blockedSessions.add(sessionId)
    conversation.blocks.set(sessionId, { reason: t('blocked.reason') })
  }
  const unblock = (sessionId: SessionId): void => {
    if (conversation === undefined) return
    blockedSessions.delete(sessionId)
    conversation.blocks.set(sessionId, undefined)
  }

  const confirm = (sessionId: SessionId): Promise<void> => {
    // Enter Step4 (the in-wizard message composer): the wizard keeps the
    // composer, so no confirmed latch is set and the block is cleared (the
    // Step4 send path runs through the input machine, and the fallback bar
    // must be unblocked once the first message flips the session active).
    unblock(sessionId)
    return Promise.resolve()
  }

  // Pure chain routing: claim the composer for the blank, unconfirmed session
  // while the wizard preference is on. The preference is read synchronously,
  // so a change takes effect on the next new session.
  const selectWizard = ({ session }: ComposerChainProps): WizardMatch | null => {
    if (session === undefined) return null
    if (!wizardEnabled.getSnapshot()) return null
    if (session.composerPhase !== 'blank') return null
    if (confirmed.getSnapshot()[session.sessionId] === true) return null
    return { kind: 'new-session-wizard' }
  }

  const wizardUi = createWizardUiStore()

  // The slash pipeline (per-session controller) for Step4's command menu.
  // Resolved through the session scope like the shipped MenuView entry; the
  // menu itself is rendered by StepInput because the overlay-anchored
  // MenuView stays hidden under a composer takeover.
  const slashFor = (sessionId: SessionId): StepInputSlash | undefined => {
    const sessions = ctx.get('sessions') as { scope(sessionId: SessionId): unknown } | undefined
    const inputTriggers = ctx.get('inputTriggers') as { sessionOf(actx: unknown): SlashController } | undefined
    if (sessions === undefined || inputTriggers === undefined) return undefined
    const actx = sessions.scope(sessionId)
    if (actx === undefined) return undefined
    const controller = inputTriggers.sessionOf(actx)
    return {
      menu: controller.menu,
      track: (draft, caret, tier, draftRev) => controller.track(draft, caret, { tier }, draftRev),
      arbitrate: (key, composing) => controller.arbitrate(key, composing),
      pick: (source, index) => controller.pick(source, index),
      dismiss: () => controller.dismiss(),
    }
  }

  slots.inject('conversation.composer', () => slots.register({
    name: 'conversation.composer',
    select: selectWizard,
    priority: 0,
    locale: NS,
    store: wizardUi,
    inject: (sessionId: SessionId): WizardInjected => {
      const directory = models?.directoryFor(sessionId)
      return {
        presets: {
          store: presets,
          load: loadPresets,
          select: (id: string) => selectPreset(sessionId, id),
        },
        models: {
          store: directory?.store ?? EMPTY_DIRECTORY_STORE,
          load: () => { if (directory !== undefined) void directory.load().catch(() => { /* surfaced on the store */ }) },
          select: (selection) => directory === undefined
            ? Promise.resolve(false)
            : directory.select(selection).then(() => true, () => false),
        },
        // The settings-default comparison is a registered stub (v0.2.0): the
        // badge stays off until the default model is resolvable.
        currentModelIsDefault: false,
        confirm: () => confirm(sessionId),
        // Skip the wizard for this and future sessions: persist the
        // preference off and flip to the standard input bar (no message is
        // sent and no configuration is applied).
        skip: () => {
          setWizardEnabled(false)
          confirmed.update(d => { d[sessionId] = true })
          unblock(sessionId)
          return Promise.resolve()
        },
        startSession: (workspaceId: string) => { workspaces?.startSession(workspaceId) },
        // Arm the composer block while the wizard owns the screen.
        block: () => { block(sessionId) },
        unblock: () => { unblock(sessionId) },
        slash: slashFor(sessionId),
      }
    },
  }, ConfigWizard))

  // The General-settings preference row: wizard on/off (localStorage-backed).
  slots.inject('settings.general.item', () => slots.register({
    name: 'settings.general.item',
    id: 'new-session-cards-wizard',
    order: -10,
    locale: NS,
    inject: (): WizardPrefRowInjected => ({
      hooks: { wizardEnabled },
      setEnabled: (value) => { setWizardEnabled(value) },
    }),
  }, WizardPrefRow))

  // Unload hygiene: never leave a raised block behind on plugin stop/update.
  ctx.effect(() => () => {
    for (const sessionId of blockedSessions) {
      conversation?.blocks.set(sessionId, undefined)
    }
    blockedSessions.clear()
  }, 'new-session-cards: block cleanup')
}

/** Inert directory store when ui-model-selection is absent (Step2 reads an empty, ready catalog). */
const EMPTY_DIRECTORY_STORE: WizardInjected['models']['store'] = {
  getSnapshot: () => ({ current: null, groups: [], status: 'ready', error: null }),
  subscribe: () => () => {},
}

/** The per-session slash controller face (structural; owned by ui-input-trigger). */
interface SlashController {
  readonly menu: StepInputSlash['menu']
  track(draft: string, caret: number, guard: { tier: 'plain' | 'claimed' | 'frozen' }, draftRev: number): void
  arbitrate(key: 'up' | 'down' | 'enter' | 'escape', composing: boolean): 'consumed' | 'pick-highlighted' | 'pass'
  pick(source: string, index: number): void
  dismiss(): void
}
