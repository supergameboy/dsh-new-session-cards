/**
 * Locale dictionaries for the new-session wizard.
 * Product copy is Chinese; English is the paired translation.
 */
import type {} from '@deepseek-ai/dsh-client-ui-slots'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** This plugin's own wizard copy. */
    newSessionCards: NewSessionCardsKey
  }
}

/** The locale namespace for this plugin. */
export const NS = 'newSessionCards'

/** Chinese dictionary. */
export const zh = {
  'wizard.title': '开始新任务',
  'wizard.subtitle': '先确认本次任务的配置，再开始会话',
  'step.taskMode': '任务模式',
  'step.model': '模型',
  'step.rest': '其余配置',
  'step.input': '输入内容',
  'step1.title': '选择任务模式',
  'step1.hint': '任务模式决定本次会话使用的预置配置与工具集',
  'step2.title': '选择模型',
  'step2.hint': '本次会话将使用你选择的模型',
  'step3.title': '核对其余配置',
  'step3.hint': '确认工作区与输入行为，然后开始',
  'step4.title': '输入内容',
  'step4.hint': '输入初始提示词，回车或点击发送开始对话；输入 / 可召唤命令菜单',
  'input.placeholder': '描述你要让 Agent 完成的内容…',
  'input.send': '发送',
  'input.sending': '发送中…',
  'input.backToConfig': '上一步（修改配置）',
  'preset.default': '默认',
  'preset.empty': '没有可用的任务模式。',
  'preset.error': '任务模式加载失败：{error}',
  'preset.retry': '重试',
  'preset.selecting': '正在应用任务模式…',
  'model.default': '默认',
  'model.empty': '没有可用的模型。',
  'model.error': '模型目录加载失败：{error}',
  'model.retry': '重试',
  'model.selecting': '正在应用模型…',
  'workspace.title': '工作区',
  'workspace.empty': '尚未选择工作区',
  'workspace.switch': '切换',
  'access.title': '访问模式',
  'access.default': '将使用当前访问模式',
  'plan.title': '计划模式',
  'plan.off': '关闭',
  'plan.on': '开启',
  'badge.default': '默认',
  'badge.configured': '已配置',
  'badge.missing': '缺失',
  'confirm': '确认配置并开始',
  'next': '下一步',
  'back': '上一步',
  'submitting': '正在确认…',
  'blocked.reason': '请先完成新会话配置',
  'standard.title': '使用标准输入框',
  'standard.desc': '跳过配置向导，直接使用标准的新会话输入框',
  'pref.title': '新会话配置向导',
  'pref.desc': '新会话开始时展示三步配置向导，防止漏配任务模式与模型',
  'pref.on': '开启',
  'pref.off': '关闭',
} as const

/** English dictionary. */
export const en: Record<keyof typeof zh, string> = {
  'wizard.title': 'Start a new task',
  'wizard.subtitle': 'Confirm the configuration for this task before starting',
  'step.taskMode': 'Task mode',
  'step.model': 'Model',
  'step.rest': 'Other settings',
  'step.input': 'Message',
  'step1.title': 'Choose a task mode',
  'step1.hint': 'The task mode decides the preset composition and toolset for this session',
  'step2.title': 'Choose a model',
  'step2.hint': 'This session will use the model you choose',
  'step3.title': 'Review the remaining settings',
  'step3.hint': 'Confirm the workspace and input behavior, then start',
  'step4.title': 'Write your message',
  'step4.hint': 'Type your first message and press Enter or Send to start; type / for the command menu',
  'input.placeholder': 'Describe what you want the agent to do…',
  'input.send': 'Send',
  'input.sending': 'Sending…',
  'input.backToConfig': 'Back (edit configuration)',
  'preset.default': 'Default',
  'preset.empty': 'No task modes available.',
  'preset.error': 'Failed to load task modes: {error}',
  'preset.retry': 'Retry',
  'preset.selecting': 'Applying task mode…',
  'model.default': 'Default',
  'model.empty': 'No models available.',
  'model.error': 'Failed to load the model catalog: {error}',
  'model.retry': 'Retry',
  'model.selecting': 'Applying model…',
  'workspace.title': 'Workspace',
  'workspace.empty': 'No workspace chosen yet',
  'workspace.switch': 'Switch',
  'access.title': 'Access mode',
  'access.default': 'The current access mode will be used',
  'plan.title': 'Plan mode',
  'plan.off': 'Off',
  'plan.on': 'On',
  'badge.default': 'Default',
  'badge.configured': 'Configured',
  'badge.missing': 'Missing',
  'confirm': 'Confirm and start',
  'next': 'Next',
  'back': 'Back',
  'submitting': 'Confirming…',
  'blocked.reason': 'Finish the new-session configuration first',
  'standard.title': 'Use the standard input bar',
  'standard.desc': 'Skip the wizard and use the standard new-session input bar',
  'pref.title': 'New-session configuration wizard',
  'pref.desc': 'Show the three-step configuration wizard for new sessions to avoid missing the task mode or model',
  'pref.on': 'On',
  'pref.off': 'Off',
}

/** The locale key union. */
export type NewSessionCardsKey = keyof typeof zh
