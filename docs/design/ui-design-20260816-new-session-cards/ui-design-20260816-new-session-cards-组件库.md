# UI 设计 - new-session-cards - 组件库设计

## 文档信息

| 项目 | 内容 |
|------|------|
| 文档版本 | v1.0.0 |
| 创建日期 | 2026-08-16 12:05:40 |
| 设计类型 | UI 设计（L2 组件级） |

---

## 1. 组件清单

| 组件ID | 名称 | 类型 | 用途 | 变体 |
|--------|------|------|------|------|
| COMP-001 | ConfigWizard | 容器 | 全屏面板骨架：头部/步骤条/内容区/操作区 | 默认 |
| COMP-002 | StepNav | 导航 | 3 节点步骤条 | 3 步 |
| COMP-003 | PresetCard | 卡片 | Step1 预置单选卡 | 未选/选中/默认/禁用 |
| COMP-004 | ModelCard | 卡片 | Step2 模型单选卡 | 未选/选中/默认/禁用 |
| COMP-005 | SummaryGroup | 卡片组 | Step3 综合卡（工作区/访问/计划） | 全宽/并排 |
| COMP-006 | ConfirmBar | 操作条 | 底部上一步/下一步/确认 | 下一步态/确认态 |
| COMP-007 | StateBadge | 徽标 | 「默认」来源标注 | 默认/已配置/缺失 |

---

## 2. COMP-001 ConfigWizard 容器

### 组件元数据

| 项目 | 内容 |
|------|------|
| 组件ID | COMP-001 |
| 类型 | 容器 |
| 用途 | 全屏面板骨架；实现为 `conversation.composer` 接管链 entry（hero 阶段匹配） |

### 区域结构与尺寸

| 区域 | 内容 | 间距 |
|------|------|------|
| 头部 | 鱼形 Logo(34px) + 标题 + 副标题 | 上 8vh 起步，宽松留白 |
| 步骤条 | StepNav | 与头部间距 48px |
| 内容区 | 当前步骤主卡，最大宽 880px 居中 | 与步骤条间距 32px |
| 操作区 | ConfirmBar，居中 | 与内容区间距 40px |

### 状态

| 状态 | 视觉表现 |
|------|---------|
| Loading | 内容区显示骨架屏（卡片轮廓 shimmer），操作区禁用 |
| Error | 内容区错误条（state-error token）+ 重试按钮 |
| Step N | 内容区淡入当前步骤，步骤条对应节点高亮 |

### 交互细节

- 步骤切换：内容区整体淡入（200ms ease-out）+ 轻微上移 8px
- 面板翻转（确认）：面板淡出 300ms，随后输入卡浮现（hero 输入区恢复）
- 组件 API（接口契约）：

```ts
interface ConfigWizardProps {
  /** 当前步骤 0..2 */
  step: number
  /** 进入下一步（Step2/3）或完成确认（Step3） */
  onAdvance: () => Promise<void>
  /** 返回上一步（Step1 禁用） */
  onBack: () => void
  /** 跳转到指定已访问步骤 */
  onJump: (step: number) => void
  /** 各步骤数据就绪标志 */
  ready: [boolean, boolean, boolean]
  /** 各步骤数据错误信息 */
  errors: [string | null, string | null, string | null]
  onRetry: (step: number) => void
}
```

---

## 3. COMP-002 StepNav 步骤条

### 组件元数据

| 项目 | 内容 |
|------|------|
| 组件ID | COMP-002 |
| 类型 | 导航 |
| 用途 | 展示 3 步进度；已访问步骤可点击回跳 |

### 节点设计

| 状态 | 视觉表现 |
|------|---------|
| 当前 | 实心圆（brand-primary）+ 步骤名加粗 |
| 已完成（已访问） | 描边圆+对勾，名称可点击（hover 变 brand 色） |
| 未到 | 灰描边圆 + 名称次色 |

连接线：节点间 48px 横线（border-l1），已走过段为 brand-primary。

### 交互细节

- 点击已完成节点 → `onJump(step)` 回跳（仅已完成步骤可点）
- 键盘：节点为 `<button>`，Tab 可达，Enter 触发
- 组件 API（接口契约）：

```ts
interface StepNavProps {
  steps: readonly string[]            // 步骤名（本地化文案）
  current: number                     // 当前步骤 0..2
  visited: readonly boolean[]         // 是否已访问（可回跳）
  onJump: (step: number) => void
}
```

---

## 4. COMP-003 PresetCard（Step1 预置单选卡）

### 组件元数据

| 项目 | 内容 |
|------|------|
| 组件ID | COMP-003 |
| 类型 | 卡片/选择 |
| 用途 | 每个 agent preset 一张可点选卡 |

### 变体与状态

| 状态 | 视觉表现 |
|------|---------|
| 未选中 | bg-layer-1 卡片 + border-l1 描边；hover 描边转 brand |
| 选中 | brand 描边 2px + 右上角对勾徽标 + color-mix(brand-primary 12%, transparent) 浅底（回退 bg-layer-2） |
| 默认来源 | 卡顶「默认」StateBadge（warn 色），表示未选时即用它 |
| 禁用 | 不可用预置置灰，不可点 |

### 卡片内容

| 元素 | 说明 |
|------|------|
| 图标区 | 预置图标（沿用 agent-preset 图标体系） |
| 名称 | label-primary，16px/600 |
| 描述 | label-secondary，13px，最多 2 行截断 |
| 默认徽标 | 仅 `isDefault` 预置显示 |

网格：常规 3 列，间距 16px；窄窗 2 列/1 列。卡片高约 120px，等高手风琴。

### 交互细节

- 点选即切换：选中态即时高亮，点击同时调用 `agentPresets.select()`（写入会话）
- 失败：错误信息在卡组下方显示，选择回退
- 组件 API（接口契约）：

```ts
interface PresetCardProps {
  id: string
  name: string
  description?: string
  isDefault: boolean
  selected: boolean
  disabled?: boolean
  onSelect: (id: string) => void
}
```

---

## 5. COMP-004 ModelCard（Step2 模型单选卡）

### 组件元数据

| 项目 | 内容 |
|------|------|
| 组件ID | COMP-004 |
| 类型 | 卡片/选择 |
| 用途 | 每个模型一张可点选卡，provider 以标签区分 |

### 变体与状态

| 状态 | 视觉表现 |
|------|---------|
| 未选中 | 同 PresetCard 未选中 |
| 选中 | 同 PresetCard 选中 |
| 默认来源 | 「默认」StateBadge（当前模型=默认模型时显示） |
| 禁用 | 不可路由/不可用模型置灰 |

### 卡片内容

| 元素 | 说明 |
|------|------|
| provider 标签 | 左上角小标签（色块+provider 名，不同 provider 用不同色相但均取自 token 色板） |
| 名称 | label-primary，16px/600 |
| 描述 | label-secondary，13px，最多 2 行截断 |
| 默认徽标 | 当前选择 = 默认模型时显示 |

网格：常规 3~4 列，间距 16px。支持目录加载中骨架屏。

### 交互细节

- 点选即切换：调用 `directory.select({provider, model, reasoningEffort})`（保留当前 effort 或默认）
- 目录加载失败：卡组上方错误条 + 重试
- 组件 API（接口契约）：

```ts
interface ModelCardProps {
  providerId: string
  providerLabel: string
  modelId: string
  name: string
  description?: string
  isCurrent: boolean
  isDefault: boolean
  disabled?: boolean
  onSelect: (selection: { provider: string; model: string }) => void
}
```

---

## 6. COMP-005 SummaryGroup（Step3 综合卡）

### 组件元数据

| 项目 | 内容 |
|------|------|
| 组件ID | COMP-005 |
| 类型 | 卡片组 |
| 用途 | 工作区（全宽）+ 访问模式/计划模式（并排） |

### 布局

```mermaid
graph TB
    subgraph S3["Step3 综合卡"]
        W[工作区子卡 全宽<br/>当前工作区名 + 切换入口]
        subgraph R["并排行"]
            A[访问模式子卡<br/>权限选择（与输入卡同源控件）]
            P[计划模式子卡<br/>计划开关（与输入卡同源控件）]
        end
    end
```

### 子卡内容

| 子卡 | 内容 | 交互 |
|------|------|------|
| 工作区（全宽） | 当前工作区图标+名称；「切换」按钮 | 点击弹出工作区目录选择（复用 hero 工作区选择交互） |
| 访问模式（并排） | 权限选择控件（PermissionSelect 同款） | 与输入卡行为一致 |
| 计划模式（并排） | 计划开关（ui-plan 同款） | 与输入卡行为一致 |

每个子卡顶部标注默认来源（「默认」徽标或「将使用上次配置」）。

### 组件 API（接口契约）

```ts
interface SummaryGroupProps {
  workspace: { id: string; title: string } | null
  onPickWorkspace: () => void
  permissionValue: PermissionSelectValue | undefined
  onPermissionChange: (value: PermissionSelectValue) => void
  planActive: boolean
  onPlanToggle: (active: boolean) => void
}
```

---

## 7. COMP-006 ConfirmBar 操作区

### 组件元数据

| 项目 | 内容 |
|------|------|
| 组件ID | COMP-006 |
| 类型 | 操作条 |
| 用途 | 底部导航与最终确认 |

### 变体与状态

| 变体 | 内容 | 状态 |
|------|------|------|
| 下一步态（Step1/2） | 左：上一步（ghost）；右：下一步（primary，数据就绪才可点） | 禁用（数据未就绪）/可点 |
| 确认态（Step3） | 左：上一步（ghost）；右：「确认配置并开始」（primary） | 可点/提交中（loading） |

### 视觉

- 按钮尺寸：Medium 高 36px，下一步/确认按钮宽自适应 ≥ 160px
- 提交中：按钮显示 loading 图标并禁用，防重复提交
- 组件 API（接口契约）：

```ts
interface ConfirmBarProps {
  step: number
  canAdvance: boolean
  submitting: boolean
  onBack: () => void
  onAdvance: () => void
}
```

---

## 8. COMP-007 StateBadge 状态徽标

### 组件元数据

| 项目 | 内容 |
|------|------|
| 组件ID | COMP-007 |
| 类型 | 反馈 |
| 用途 | 标注配置来源状态 |

### 变体

| 变体 | 语义 | 视觉（token） |
|------|------|--------------|
| 默认 | 「默认」：当前值来自默认配置，未手动修改 | warn 色文字 + 浅底 |
| 已配置 | 「已配置」：用户已手动选择 | success 色 |
| 缺失 | 「未配置」：无可选项/异常 | error 色 |

尺寸：高 20px，圆角 full，字号 11px/500。键盘可达性：徽标不聚焦（纯标注），文本由 aria-label 提供。

---

## 9. 组件复用与一致约束

- 所有颜色、字号、间距、圆角、阴影仅取自样式规范（见《样式规范》文档），禁止字面色值
- 选择类组件（PresetCard/ModelCard）共享同一套选中/禁用/默认视觉语言
- Step3 子卡内的访问模式、计划模式控件与输入卡**同源同款**（同一数据服务、同一视觉），保证一致性
