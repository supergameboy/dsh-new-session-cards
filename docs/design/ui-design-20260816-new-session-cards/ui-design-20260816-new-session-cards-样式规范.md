# UI 设计 - new-session-cards - 样式规范与动效

## 文档信息

| 项目 | 内容 |
|------|------|
| 文档版本 | v1.0.0 |
| 创建日期 | 2026-08-16 12:05:50 |
| 设计类型 | UI 设计（L3 元素级 / L4 动效级） |

---

## 1. 设计原则

1. **零字面色值**：所有颜色仅引用 `--dsw-alias-*` 语义 token（由 ui-theme 提供明暗两套值）
2. **CSS Modules + clsx**：与 DSH 客户端一致，不引入组件库/Tailwind
3. **主题所有者只管明暗**：插件 CSS 不写 light/dark 分支
4. **宽松沉浸**：大留白、大卡片、间距偏宽松（决策 #12）

---

## 2. 色彩规范（L3）

### 2.1 Token 映射表

| 用途 | Token | 说明 |
|------|-------|------|
| 面板背景 | `--dsw-alias-bg-base` | 全屏底色 |
| 卡片背景 | `--dsw-alias-bg-layer-1` | 预置卡/模型卡/子卡 |
| 选中卡背景 | `color-mix(in srgb, var(--dsw-alias-state-business-primary) 12%, transparent)`，回退 `--dsw-alias-bg-layer-2` | 选中态浅品牌底 |
| 卡片描边 | `--dsw-alias-border-l1` | 默认态 |
| 选中描边 | `--dsw-alias-state-business-primary` | 2px；品牌蓝（`brand-primary` 解析为墨色，仅用于按钮家族） |
| 主标题/卡名 | `--dsw-alias-label-primary` | 文字 |
| 描述/辅助 | `--dsw-alias-label-secondary` | 文字 |
| 步骤条当前/走过 | `--dsw-alias-state-business-primary` | 进度；当前节点文字用 `--dsw-alias-label-primary-foreground` |
| 步骤条未到 | `--dsw-alias-border-l1` | 描边 |
| 对勾徽标 | `--dsw-alias-state-business-primary` 底 + `--dsw-alias-label-primary-foreground` 勾 | 选中卡右上角 |
| 主按钮 | `--dsw-alias-button-primary-fill` 底 + `--dsw-alias-label-primary-foreground` 字（ui-primitives Button） | hover `--dsw-alias-button-primary-hover` |
| 「默认」徽标 | `--dsw-alias-state-warn-primary` | 文字+浅底 |
| 「已配置」徽标 | `--dsw-alias-state-success-primary` | 文字+浅底 |
| 「缺失」徽标/错误条 | `--dsw-alias-state-error-primary` | 文字+浅底 |
| provider 标签 | 中性底 `--dsw-alias-bg-layer-2` + `--dsw-alias-label-secondary` 文字，左侧 4px 装饰色条 | 色条为纯装饰，信息由文字承载 |

### 2.2 provider 标签色条规则（UI-10 落实）

- 色条色相取 `--dsw-alias-state-business/success/warn/error-primary` 四个语义色循环分配；provider 数量超过 4 个时按序回退循环
- 色条仅 4px 宽纯装饰：对比度与色盲可辨性不依赖它，可区分性由标签文字保证
- 标签文字用 label-secondary（12px/500），底色 bg-layer-2，对比度由主题 token 保证

### 2.3 语义色浅底

徽标/选中态浅底统一用 `color-mix(in srgb, <token> 12%, transparent)`，不新增色值。若目标浏览器不支持 `color-mix`，回退为 `--dsw-alias-bg-layer-2` 底 + 语义色文字（实现阶段定，见 stub 清单）。

---

## 3. 字体规范（L3）

| 层级 | 字号 | 字重 | 行高 | 用途 |
|------|------|------|------|------|
| 标题 | 24px | 600 | 1.3 | 面板主标题「开始新任务」 |
| 副标题 | 14px | 400 | 1.5 | 面板副标题 |
| 步骤名 | 14px | 500 | 1.4 | StepNav |
| 卡名 | 16px | 600 | 1.3 | 预置卡/模型卡名称 |
| 卡描述 | 13px | 400 | 1.5 | 卡描述（≤2 行截断） |
| 徽标 | 11px | 500 | 1.4 | StateBadge |
| 按钮 | 14px | 500 | 1.4 | ConfirmBar |

字体族沿用主题（不声明字体族，继承 `--dsw-*` 排版变量）。

---

## 4. 间距与几何（L3，宽松密度）

| 名称 | 值 | 使用场景 |
|------|-----|---------|
| 间距-1 | 8px | 卡内元素 |
| 间距-2 | 12px | 卡内分组 |
| 间距-3 | 16px | 卡片网格间距 |
| 间距-4 | 24px | 区域间 |
| 间距-5 | 32px | 内容区-步骤条 |
| 间距-6 | 40px | 内容区-操作区 |
| 间距-7 | 48px | 头部-步骤条 |
| 面板上留白 | 8vh | 头部起始 |

圆角：卡片 12px；徽标 full；按钮 8px；错误条 8px。
阴影：卡片默认无阴影（描边体系）；hover 用主题 shadow（如有）或仅描边变化；面板无投影（全屏主体）。

---

## 5. 动效规范（L4）

| 动效 | 时长 | 缓动 | 触发 |
|------|------|------|------|
| 步骤内容淡入 | 200ms | ease-out | 步骤切换 |
| 卡片 hover | 100ms | ease-out | 悬停 |
| 选中描边 | 150ms | ease-out | 点选 |
| 面板翻转 | 300ms | ease-in-out | 确认后淡出 |
| 骨架 shimmer | 1.2s 循环 | linear | 加载中 |

`prefers-reduced-motion: reduce`：以上全部降级为瞬时（无位移、无淡入、无 shimmer）。

---

## 6. 行业标准合规性（SC-006 强制）

| 标准 | 本设计落实 |
|------|-----------|
| WCAG 2.1 AA 对比度 | 全部文字颜色取自语义 token（主题保证 ≥4.5:1）；徽标小字号用语义色+浅底增强 |
| WAI-ARIA | 步骤条节点为真实 button；单选卡为 radiogroup/radio 语义（或 button+aria-pressed）；错误条 `role="alert"` |
| 键盘导航 | Tab/方向键遍历、Enter 选择、Esc 返回上一步；焦点环沿用主题 |
| 语义化 HTML | 标题层级 h1→h2 依序；卡片用 article/button 语义 |
| prefers-reduced-motion | 全动效降级（见 §5） |
| 本地化 | 全部文案走 locale 字典（zh/en），无硬编码字符串 |
| 可观测性 | 面板加载/确认关键动作输出 console 诊断（客户端日志） |
| 自定义约定 | 无自定义协议；交互全部复用 DSH 既有服务契约，不新增 RPC 面 |

---

## 7. stub 清单（SC-007 登记）

| stub 位置 | 用途 | 消除里程碑 | 消除方案 |
|-----------|------|-----------|---------|
| 面板骨架（Step 内容区占位） | 实现初期以占位组件联调 | v0.2.0 实现期 | 按组件库文档逐组件替换（已实现） |
| color-mix 浅底回退分支 | 旧浏览器无 color-mix | v0.2.0 实现期 | 若目标浏览器支持则删除回退；否则固定 bg-layer-2 底 |
| Step3 工作区选择器 | 复用 hero 工作区交互的接入点 | v0.2.0 实现期 | 接入工作区目录选择（hero 同款）；当前实现为面板内联列表（useWorkspaces + startSession） |
| 「稍后再说」快速通道（暂不做） | 设计上保留的逃逸口，本期不实现 | 后续版本评估 | 若需绕过向导则新增显式跳过+确认 |
| 模型「默认」徽标判定（`currentModelIsDefault` 恒 false） | 客户端暂无 settings 默认模型的可靠读取面 | v0.2.0 实现期 | 接入 settings 默认模型（`agentDefaultModel`）与目录 current 的对比 |
| Step3 访问模式/计划模式完整控件 | 全屏向导内嵌与输入卡同源的权限/计划交互控件 | v0.2.0 实现期 | 经 commandUi popup 控制器接入；当前实现为状态徽标卡（「将使用当前…」） |

---

## 8. 验收对照（DP 原则：效果可验证）

| 验收项 | 检验方法 |
|--------|---------|
| 新会话屏出现三步向导而非直接输入卡 | 打开新会话屏，目视 + 截图 |
| 每步预填当前值并标注默认来源 | 存在「默认」徽标的选项即当前值 |
| 未完成确认无法进入输入卡 | 全程无输入卡在场（面板即主体） |
| 确认后翻转回输入卡 | 点击确认 → 面板淡出、输入卡出现 |
| 已访问步骤可回跳 | 步骤条点击已完成节点 → 回到该步且选择保留 |
| 键盘可完成全程配置 | 仅用 Tab/Enter 走完三步并确认 |
| reduced-motion 下无动画 | 开启系统减弱动态后步骤切换瞬时完成 |
| 明暗主题下对比度均达标 | 两种主题截图核对 token 生效 |
