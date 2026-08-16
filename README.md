# dsh-new-session-cards

DSH（DeepSeek Harness）Web GUI 客户端插件：把新会话屏（hero 页）的配置方式改造成**三步沉浸式卡片向导**，防止"使用默认配置却忘记配置本次任务模式、模型等"。

对 DSH 本体**零修改**：以独立 bundle 分发，通过 `dsh plugin` 安装。

## 解决的问题

新会话屏原本的配置入口（工作区芯片、agent preset 芯片、输入卡右下角的小模型选择器）都默认落在部署默认值上，用户极易跳过配置直接发送，导致任务模式、模型等静默使用默认值。

本插件将新会话屏主体替换为**三步配置向导 + 第 4 步消息输入**：

1. **Step1 任务模式**：agent preset 卡片网格单选，默认预置带「默认」徽标
2. **Step2 模型**：模型卡片网格单选（provider 标签区分），默认模型带「默认」徽标
3. **Step3 其余配置**：工作区（全宽）+ 访问模式 / 计划模式（并排）
4. **Step4 输入内容**：点击「确认配置并开始」后进入——向导内的消息输入区（仅输入框 + 发送按钮 + "/" 命令菜单，与标准输入框同一套输入机器与命令管道）

在 Step4 输入首条消息并发送后，向导自然让位，进入正常对话界面。**确认本身不发送任何消息**。任何配置都不会在用户不知情的情况下使用默认值。

## 返回标准模式

两种方式可随时回到标准 hero 输入框（不发送消息、不应用向导配置）：

1. **向导内**：底部「使用标准输入框」链接——跳过向导并记住选择（之后新会话直接标准输入框）
2. **设置 → 通用设置 → 新会话配置向导**：开启 / 关闭（偏好存于浏览器 localStorage）

## 安装

### 前置条件

- DSH CLI 已安装，已初始化 `web` 或自定义 profile
- 插件构建产物（`lib/`）或构建工具链（见下方「从源码构建」）

### 从 Git 仓库安装

```sh
# 在任意目录执行；profile 名按需替换（demo）
dsh plugin --profile demo add github:<your-org>/dsh-new-session-cards#<commit-sha>
```

Git 安装拉取的是源码，pnpm ≥10 需要显式允许构建脚本（**只允许你信任的源码**）：

```yaml
# <profile 目录>/pnpm-workspace.yaml
allowBuilds:
  dsh-new-session-cards: true
```

然后重新执行 `add`。`prepare` 脚本会自动执行 `tsdown` 构建 `lib/`。

### 从本地目录 / tarball 安装

```sh
pnpm install && pnpm build        # 在仓库目录先构建
dsh plugin --profile demo add ./dsh-new-session-cards
# 或：pnpm pack 后
dsh plugin --profile demo add ./dsh-new-session-cards-0.1.0.tgz
```

### 验证与启用

```sh
dsh --profile demo --dump-config   # 应看到 "# == dsh-new-session-cards" 层
dsh --profile demo                 # 启动后打开新会话屏，应看到三步向导
```

## 卸载

```sh
dsh plugin --profile demo remove dsh-new-session-cards
```

## 从源码构建

```sh
pnpm install
pnpm build        # tsdown：产出 lib/index.js（node half）+ lib/client.js（浏览器 bundle）
```

`lib/client.js` 通过 `window.__ModuleLoader__.load({ id, factory })` 注册，平台模块（react 等）在运行时从 shell 的模块表解析，CSS Modules 内联为插件级 `<style>` 注入——与 DSH 内置客户端插件同一套加载契约。

### 构建说明

- **构建（tsdown）不依赖任何 `@deepseek-ai` npm 包**：浏览器 bundle 的 externals（react、`@deepseek-ai/dsh-client-runtime/client` 等）在运行时由 shell 的模块表提供，其余依赖（clsx）内联。npm registry 上 `@deepseek-ai` 依赖链不完整，因此 `package.json` 不声明它们。
- **类型检查（`pnpm typecheck`）**解析 DSH 源码树的构建产物：`tsconfig.json` 的 `paths` 指向 `../deepseek-harness/packages/*/*/lib/types`（需要 DSH 仓库 checkout 与构建产物在相邻目录；调整 `paths` 前缀可指向其他位置）。

## 工作原理

- **接管**：注册 `conversation.composer` 接管链 entry，`select()` 仅在 hero/空白会话阶段匹配；确认后选择器返回空，fallback 输入卡自然接管
- **数据**：
  - 预置：`connection.api.agentPresets.list()/select()`
  - 模型：`modelDirectories.directoryFor(sessionId).store/select()`
  - 工作区：会话/工作区标准 store
  - 访问模式/计划模式：与输入卡同源的权限/计划服务
- **主题**：全部颜色/字号/间距取 `--dsw-alias-*` 语义 token，明暗主题与本体一致
- **无障碍**：键盘全程可操作、焦点管理、`prefers-reduced-motion` 降级

## 设计文档

- [docs/design/ui-design-20260816-new-session-cards/](docs/design/ui-design-20260816-new-session-cards/) — 分形设计（L0 决策 → L1 页面 → L2 组件 → L3/L4 样式动效）

## License

MIT
