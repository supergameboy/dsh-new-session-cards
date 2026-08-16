import clsx from 'clsx'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { Button } from '@deepseek-ai/dsh-client-ui-primitives'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import { NS } from '../locales.ts'
import css from './StepInput.module.css'

/** The input-machine action subset Step4 drives (structural; owned by ui-conversation). */
export interface StepInputActions {
  setDraft(text: string): void
  submit(): void
}

/** Minimum slash-pipeline face (structural; owned by ui-input-trigger). */
export interface StepInputSlash {
  readonly menu: { getSnapshot(): StepInputMenuState; subscribe(fn: () => void): () => void }
  readonly track: (draft: string, caret: number, tier: 'plain' | 'claimed' | 'frozen', draftRev: number) => void
  readonly arbitrate: (key: 'up' | 'down' | 'enter' | 'escape', composing: boolean) => 'consumed' | 'pick-highlighted' | 'pass'
  readonly pick: (source: string, index: number) => void
  readonly dismiss: () => void
}

/** Menu snapshot contract (structural subset of the slash menu store). */
export interface StepInputMenuState {
  readonly open: boolean
  readonly groups: readonly {
    readonly source: string
    readonly status: 'pending' | 'ready'
    readonly items: readonly {
      readonly name: string
      readonly description?: string
      readonly icon?: unknown
    }[]
  }[]
  readonly highlight: { readonly source: string; readonly index: number } | null
}

/** Guard tier from the input-machine phase (same mapping as the composer's wiring). */
function guardOf(phase: string): 'plain' | 'claimed' | 'frozen' {
  if (phase === 'plain') return 'plain'
  if (phase === 'claimed') return 'claimed'
  return 'frozen'
}

/** DOM id of one option row (the aria-activedescendant target). */
function optionId(source: string, index: number): string {
  return `dsh-nsc-option-${source}-${index}`
}

/**
 * Step4 message composer: the input bar body reused inside the wizard —
 * draft textarea, Send, and the live "/" command menu (rendered from the
 * slash controller's menu store because the overlay-anchored MenuView is
 * hidden under a composer takeover). Sending submits through the input
 * machine; the session flips out of blank and the wizard gives way to the
 * conversation.
 * @param props - the input machine faces, the slash pipeline, back navigation, and the locale seat.
 * @returns the step input element.
 */
export function StepInput({ useInput, inputActions, slash, onBack, t }: {
  useInput: <T>(selector: (snapshot: { draft: string; phase: string; draftRev: number }) => T) => T
  inputActions: StepInputActions
  slash: StepInputSlash | undefined
  onBack: () => void
  t: PropsLocale<typeof NS>['t']
}) {
  const input = useInput(s => s)
  const menu = useSyncExternalStore(
    fn => (slash?.menu.subscribe(fn) ?? (() => {})),
    () => (slash?.menu.getSnapshot() ?? CLOSED_MENU),
  )
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)

  const draft = input?.draft ?? ''
  const busy = input !== undefined && (input.phase === 'adjudicating' || input.phase === 'submitting')
  const empty = draft.trim() === ''
  const menuOpen = menu.open

  // Focus the box on entry (the step owns the input focus).
  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  const onChange = (value: string): void => {
    if (input === undefined) return
    const el = textareaRef.current
    const caret = el?.selectionStart ?? value.length
    inputActions.setDraft(value)
    slash?.track(value, caret, guardOf(input.phase), input.draftRev)
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>): void => {
    if (input === undefined) return
    if (event.nativeEvent.isComposing) return
    if (menuOpen && slash !== undefined) {
      const key = event.key === 'ArrowUp' ? 'up' : event.key === 'ArrowDown' ? 'down'
        : event.key === 'Enter' ? 'enter' : event.key === 'Escape' ? 'escape' : null
      if (key !== null) {
        const verdict = slash.arbitrate(key, false)
        if (verdict !== 'pass') {
          event.preventDefault()
          return
        }
      }
    }
    if (event.key === 'Enter' && !event.shiftKey && !busy && !empty) {
      event.preventDefault()
      inputActions.submit()
    }
  }

  const sendDisabled = empty || busy || input === undefined
  const highlight = menuOpen ? menu.highlight : null

  return (
    <div className={css.step}>
      <h2 className={css.title}>{t('step4.title')}</h2>
      <p className={css.hint}>{t('step4.hint')}</p>
      <div className={css.card}>
        <textarea
          ref={textareaRef}
          className={css.input}
          value={draft}
          placeholder={t('input.placeholder')}
          rows={4}
          onChange={event => { onChange(event.target.value) }}
          onKeyDown={onKeyDown}
          onSelect={(event) => {
            const el = event.currentTarget
            slash?.track(el.value, el.selectionStart ?? el.value.length, guardOf(input?.phase ?? 'plain'), input?.draftRev ?? 0)
          }}
          aria-label={t('step4.title')}
          aria-autocomplete="list"
          aria-controls={menuOpen ? 'dsh-nsc-menu' : undefined}
          aria-activedescendant={highlight !== null ? optionId(highlight.source, highlight.index) : undefined}
          data-step-input=""
        />
        {menuOpen && slash !== undefined && (
          <div id="dsh-nsc-menu" className={css.menu} role="listbox" aria-label={t('step4.hint')}>
            {menu.groups.map(group => (group.status === 'ready' && group.items.length === 0)
              ? null
              : (
                <div key={group.source} className={css.group}>
                  <div className={css.groupTitle} role="presentation" data-source={group.source}>/{group.source}</div>
                  {group.status === 'pending'
                    ? <div className={css.loading}>…</div>
                    : group.items.map((item, index) => {
                      const active = highlight !== null && highlight.source === group.source && highlight.index === index
                      return (
                        <button
                          key={`${group.source}:${item.name}`}
                          id={optionId(group.source, index)}
                          type="button"
                          role="option"
                          aria-selected={active}
                          className={clsx(css.item, active && css.active)}
                          onMouseDown={(ev) => {
                            ev.preventDefault()
                            slash.pick(group.source, index)
                          }}
                        >
                          <span className={css.itemName}>{item.name}</span>
                          {item.description !== undefined && <span className={css.itemDesc}>{item.description}</span>}
                        </button>
                      )
                    })}
                </div>
              ))}
          </div>
        )}
      </div>
      <div className={css.actions}>
        <Button variant="ghost" onClick={onBack} disabled={busy}>
          {t('input.backToConfig')}
        </Button>
        <Button
          variant="primary"
          onClick={() => { inputActions.submit() }}
          disabled={sendDisabled}
          aria-busy={busy}
        >
          {busy ? t('input.sending') : t('input.send')}
        </Button>
      </div>
    </div>
  )
}

/** Closed-menu fallback when the slash pipeline is absent. */
const CLOSED_MENU: StepInputMenuState = { open: false, groups: [], highlight: null }
