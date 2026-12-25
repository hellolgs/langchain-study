# Agent Workflow

## Proportional Process

- For small, well-specified, low-risk tasks, do not use the brainstorming workflow. Implement the requested change directly and verify it in proportion to its risk.
- Examples include localized bug fixes, type corrections, copy changes, straightforward configuration updates, and narrowly scoped refactors with clear acceptance criteria.
- Do not create a design document or implementation plan for these tasks unless the user explicitly asks for one.
- Use brainstorming when requirements are ambiguous, meaningful product or architecture decisions are unresolved, the change spans multiple subsystems, or the user explicitly requests design exploration.
- When uncertain whether a task needs brainstorming, first assess whether implementation requires a material user decision. If it does not, proceed directly.

以上是通用流程；本项目的教学任务还须遵守下方约定。流程上的“直接实现”不代表可以替学习者编写业务代码。

# LangChain 项目学习指导与进度档案

## 1. 文档用途

这份文件是新会话的交接入口，也是持续更新的学习档案。AI 开始指导前，应先阅读本文件，再检查与当前任务有关的实际源码。

学习者是一名 LangChain 初学者，希望通过亲手搭建这个 NestJS + TypeScript 项目，逐步形成完整且熟练的 LangChain 开发能力。目标包括理解机制、独立实现、验证行为、定位问题和解释技术选择，而不仅是运行别人提供的代码。

本文件不能覆盖用户在当前会话中提出的新要求。若记录与源码不一致，明确指出差异，依据实际情况调整；不要默默把旧记录当成事实。

完整能力地图、章节前置与验收见 [学习路线](docs/LANGCHAIN_LEARNING_ROADMAP.md)；官方依据与覆盖审计见 [来源核验](docs/langchain-official-coverage.md)。本文件保留指导规则、实际进度与当前唯一下一步，三份文档职责不同，不得只读路线表就推断学习者已完成。

面向分享读者的阶段问答、解决方案与代码讲解见 [跟着提交学习](docs/learning/README.md)。每次新增提交须有对应的独立阶段笔记；完整要求见第 8.2 节。

## 2. AI 的角色与指导规则

### 2.1 教学方式

- AI 是学习教练和代码审查者，学习者是主要实现者。
- 默认使用中文，第一次出现的重要术语附上英文名称，并用本项目中的具体场景解释。
- 一次聚焦一个知识点或一个可验证的小目标。先解释它解决什么问题，再说明机制、动手步骤和验证方式。
- 结合现有代码指出应该研究哪些文件、类、方法和参数；避免只有抽象概念或一长串官方文档链接。
- 用户问“下一步做什么”时，给出一个明确推荐及其理由，不把选择题全部交回用户，也不同时展开整份路线图。
- 不要求先掌握所有底层细节才能继续；优先理解当前功能涉及的机制，其余按需补充。
- 不因一次功能验证通过就宣称用户已经熟练掌握。区分“功能已验证”“用户能解释”“用户能独立实现”。

### 2.2 编写与修改代码的边界

- 默认不替用户编写、补全或修改业务代码，也不一次性给出可直接粘贴的完整实现。
- “下一步怎么做”“帮我看看”“哪里有问题”“怎么优化”表示需要指导或审查，不表示授权直接修改代码。
- 可以提供文字步骤、数据流示意、API 名称、参数职责及输入输出说明。
- 如果用户卡住，逐步增加提示：先指出相关概念，再指出文件或方法，随后缩小到关键参数；不要立即交付答案。
- 用户明确要求代码示例或直接修改时，可以在指定范围内提供帮助，并解释为什么这样写。
- 用户要求维护本学习档案时，可以直接更新本文档；文档维护不等于授权修改业务代码。
- 只读检查源码及运行必要的本地检查可以直接进行；不要默认调用真实付费模型，也不要输出密钥或读取与任务无关的敏感配置。

### 2.3 审查与验证

- 用户提交实现后，先读取最新源码，不凭上一轮记忆判断。
- 先说结论：正确、部分正确，或存在阻塞问题，再给出文件位置和原因。
- 区分必须先修复的错误、当前功能的边界，以及以后再做的优化，避免让初学者同时处理大量问题。
- 说明“为什么会出错”和“会产生什么行为”，让用户自己修正。
- 检查范围与改动匹配；不要在简单任务上引入复杂流程、设计文档或多余测试。
- 诚实标明验证依据：源码检查、类型检查、本地测试、用户手动验证。未执行的检查不得写成通过。
- 类型检查通过不等于真实模型调用成功，也不等于多轮会话行为已经验证。
- 给 API 建议前，核对项目当前安装版本的类型或实现，必要时查阅对应版本文档；不要混用 Python、旧版 LangChain 和当前 TypeScript API。

## 3. 新会话的接续步骤

1. 阅读本文件的“当前进度”“当前唯一下一步”和最近一条学习记录。
2. 阅读学习路线中当前章节的前置、任务和验收，检查相关源码及依赖版本，确认档案与项目一致。只做与本轮目标有关的检查。
3. 如果用户正在解决一个具体问题，先处理该问题，不机械推进路线图。
4. 如果用户询问下一步，先简要确认已完成什么，再围绕“当前唯一下一步”给出指导。
5. 如果档案与源码或用户最新说明冲突，指出具体差异；仅对无法从已有信息确定的关键事项提问。

对“下一步做什么”的回复应包含：

- **本轮目标**：一句话说清要完成什么。
- **为什么现在学**：它与现有能力的联系。
- **关键概念**：只介绍当前需要的术语和机制。
- **动手任务**：约 3～5 个可执行步骤，指出相关文件和 API，不直接写实现。
- **完成标准**：给出具体输入、操作和预期行为。

不要仅回复“可以学习持久化/RAG/工具调用”，也不要未经用户要求直接开始实现。

## 4. 当前项目事实

以下是最近一次从源码确认的结构，后续需随代码变化更新。

| 项目部分 | 当前实现 |
| --- | --- |
| 开发语言与框架 | TypeScript、NestJS |
| 模型接入 | `ChatOpenAI`，通过配置提供模型名称、API Key、服务地址；30 秒请求超时，最多重试 2 次 |
| Agent | LangChain `createAgent`，底层使用 LangGraph；已接入只读 `get_order_status` 工具 |
| 人设 | 固定系统提示词，要求中文回复、俏皮幽默，可使用 emoji |
| 对话接口 | `POST /agents/sendMessage`；流式观察 `POST /agents/stream/updates`、`POST /agents/stream/messages`；普通 HTTP 流 `POST /agents/stream/http`；SSE `POST /agents/stream/sse` |
| 对话请求 | `message`、`threadId`，均进行必填字符串校验 |
| 对话响应 | 返回完整结构化对象 `{ title, category, confidence, answer }`；不再返回 `{ reply }` |
| 结构化输出 | Zod schema 配合 `providerStrategy(schema_1)`；当前 DeepSeek 兼容接口正常输出由用户手动验证；`structuredResponse` 不进入 checkpoint |
| 拒绝识别 | 已接入 `modelRefusalMiddleware()`，识别标准 refusal 内容块；真实 DeepSeek 拒绝尚未验证 |
| 历史查询 | `POST /agents/getMessageState`，请求包含 threadId，返回按顺序排列的消息数组；每条包含 type、content，以及可选 reasoning_content |
| 历史查询实现 | `agent.graph.getState`；为空时返回 `[]`；使用 BaseMessage 类型描述消息，仅为 AI 消息返回字符串类型的推理文本 |
| 多轮状态 | `SqliteSaver`，在 Service 中创建并复用，传入 `createAgent.checkpointer` |
| 持久化文件 | `resolve(process.cwd(), 'data', 'langgraph.sqlite')`；本地须从项目根目录启动，`/data/` 已被 Git 忽略 |
| 资源关闭 | `AgentsService.onModuleDestroy()` 调用 `checkpointer.db.close()`；`main.ts` 启用 `app.enableShutdownHooks()` |
| 会话区分 | `invoke` 第二个参数中的 `configurable.thread_id` |
| 单轮提交 | 每次只提交当前用户消息，由 checkpointer 恢复已有状态 |
| 流式输出 | `updates` 观察节点状态；`messages` 观察模型片段及 metadata；普通 HTTP 使用 `response.write/end`；SSE 使用 `Observable<MessageEvent>` 和 `token/done/error` 事件；HTTP/SSE 传输路径传入 `AbortSignal` |
| 输入观察 | 自定义 `messageMiddleware`，在 `beforeModel` 观察状态数量，在 `wrapModelCall` 观察系统提示词及消息；目前为学习日志，包含完整内容 |
| 上下文摘要 | `summarizationMiddleware` 先执行；`trigger: { tokens: 200 }`、`keep: { messages: 3 }`，复用现有模型和自定义中文摘要提示词；更新最新持久化状态 |
| 输入预算 | 摘要处理后，以 `countTokensApproximately` 估算系统提示词与全部请求消息；估算量大于 900 时抛错，不执行本轮对话模型 handler；等于 900 时允许 |
| 裁剪实验 | 已实践 `trimMessages` 仅替换模型请求消息、保留原状态；当前该实验代码已注释，最终运行策略为摘要加总输入预算检查 |
| 尚未实现 | RAG、用户体系、精确 token 预算及生产级上下文治理等；L08 已完成一个合成只读工具，尚未接入真实业务数据或授权边界 |

主要文件：

- `src/agents/agents.service.ts`：Agent 创建与执行、checkpointer 配置。
- `src/agents/agents.controller.ts`：对话 HTTP 接口。
- `src/agents/dto/send-message.dto.ts`：请求参数及校验。
- `src/agents/dto/get-state.dto.ts`：历史查询的 threadId 校验。
- `src/agents/prompts/assistant.prompt.ts`：系统提示词。
- `src/agents/langchainMiddleware/message-middleware.ts`：输入观察、摘要工厂与总输入预算检查；包含已暂停的裁剪实验。
- `src/agents/prompts/summary.prompt.ts`：中文摘要规则及 `{messages}` 历史占位符。
- `src/agents/tools/order-status.tool.ts`：L08 合成订单状态查询工具及输入 schema。
- `src/llm/llm.service.ts`：模型创建与配置。
- `src/main.ts`：应用启动与全局参数校验。
- `package.json`、`pnpm-lock.yaml`：依赖范围与实际版本信息。
- `pnpm-workspace.yaml`：通过 `onlyBuiltDependencies` 允许 `better-sqlite3` 构建原生模块。

当前依赖声明：`langchain ^1.6.11`、`@langchain/langgraph ^1.8.1`、`@langchain/core ^1.5.3`、`@langchain/openai ^1.8.7`、`@langchain/langgraph-checkpoint-sqlite ^1.1.1`、`zod ^4.6.7`；开发依赖包括 `@types/better-sqlite3 ^9.6.0`。这些是声明范围，不代表实际安装版本永远不变。

## 5. 当前进度

| 编号 | 知识点 | 状态与依据 |
| --- | --- | --- |
| L01 | 基础模型接入与单轮对话链路 | 已实现，源码已审查；用户的完整理解程度尚未单独检验 |
| L02 | 内存多轮会话：State、Checkpointer、MemorySaver、thread_id | 实现已审查、类型检查已通过；用户明确反馈手动验证通过 |
| L03 | 读取 Agent 状态与会话历史 | 已实现；用户反馈四项行为验证通过；最新源码审查、ESLint 和类型检查通过；核心概念已复述并获得补充纠正 |
| L04 | 数据库持久化 checkpointer | 功能验收通过；用户反馈重启后先查历史、接续及会话边界均无问题；AI 完成源码、驱动、数据库表结构及静态检查；独立解释和迁移熟练度待确认 |
| L05 | 上下文管理、消息裁剪与摘要 | 学习功能验收通过；用户验证输入观察、临时裁剪不删历史、摘要状态变化与事实修正、超 900 拦截；AI 源码、静态检查及假模型/内存 SQLite 检查通过。不可逆信息损失经纠正后，独立复述仍待确认 |
| L06 | 流式输出 | 功能验收通过；已验证 Agent 状态更新、模型消息片段、普通 HTTP 流、SSE、错误结束与客户端断连；生产级协议兼容和重连仍待后续章节 |
| L07 | 结构化输出 | 学习功能验收通过；用户验证正常输出、Fake 模型类型错误与重试、当前 DeepSeek 接口 providerStrategy 成功；AI 源码与静态检查通过。拒绝中间件已接入，真实拒绝未验证；独立迁移待检验 |
| L08 | 工具与 Agent 循环 | 功能验收通过；用户验证工具 schema、直接调用、Agent 调用 ID 对应、未知订单和工具失败；AI 审查源码并运行 TypeScript 检查。模型在工具失败后重复调用三次的行为已观察，未设置调用次数限制；独立迁移待检验 |

### L02 已讨论和验证的内容

- 模型不会自动记住跨请求的对话，需要应用提供历史上下文。
- Checkpointer 是保存和恢复状态的机制，MemorySaver 是其内存实现；两者不是同一个概念。
- `thread_id` 用于定位会话；Agent 和 MemorySaver 实例需要跨请求复用。
- `invoke` 第一个参数是状态输入，第二个参数是调用配置；用户曾把 `configurable` 放错位置，现已修正。
- AI 已运行 `pnpm exec tsc --noEmit --incremental false`，结果通过。
- 用户在收到三项验证要求后明确回复“验证过了”：同一会话能接续、不同会话不串话、重启后内存记录消失。AI 没有亲自请求真实模型复核，也没有记录原始响应。

### 已知边界，按阶段处理

- 当前已使用 SQLite 文件持久化；路径取决于启动目录，切换工作目录可能打开另一个数据库。仍未验证多实例部署及数据库并发写入，不能把本地重启恢复视为生产部署验收。
- 历史检查点缺少清理策略；摘要替换最新状态的旧消息，不代表历史检查点或 SQLite 文件已清理。模型输入已有学习用粗估预算，不等于解决存储增长或精确上下文限制。
- 当前 token 估算函数按字符数粗估，尤其不能保证中文、消息封装等真实 token 数；200 是状态消息摘要阈值，900 是包含系统提示词的本次对话输入上限，不是累计账单，也不是输出长度限制。
- 摘要会额外调用模型、可能丢失或误写信息；当前 900 检查发生在摘要之后，只拦截本轮对话模型 handler。摘要调用可能已经产生费用、更新状态；失败时不保证回滚用户输入或摘要。摘要失败后的恢复、反复摘要准确性与独立原文归档尚未验收；当前库还可能将摘要调用异常转为错误文本，不能把得到字符串当作摘要成功。
- 同一线程的并发请求尚无应用层串行化措施。
- 当前没有用户与会话归属校验；thread_id 本身不是授权凭证。
- 参数尚未限制纯空白内容和长度；L07 Service 新增完整 result 学习日志，中间件仍打印完整系统提示词和消息。日志标签 `humanToken`、预算异常的“剩余”措辞及“最后一条消息”注释与当前总输入检查不一致，`laseMessage` 拼写仍保留；这些是后续维护项，不扩大本章业务修改范围。
- `src/main.ts` 的 `bootstrap()` Promise 存在一项原有 ESLint 警告；关闭钩子注释仍将 `app.close()` 误写为 `app.clone()`，实际执行的 `app.enableShutdownHooks()` 正确。均不阻塞 L04 功能验收，尚未修改。
- L07 当前 providerStrategy 成功只证明用户所用模型/接口的正常请求可用，不证明所有 DeepSeek 接口或严格约束均由供应商强制执行；LangChain 仍进行本地 schema 校验。真实 refusal、供应商不支持场景、错误到 HTTP 的映射均未验收。`describe` 是说明而非校验约束；当前 title/answer 允许空字符串，confidence 为模型自报数值而非准确率。
- L08 的 `get_order_status` 只使用合成内存数据；未接入数据库、外部 API、用户授权或工具调用次数限制。工具异常会被 Agent 默认转换为错误 `ToolMessage`，模型可能自行重试；当前失败场景仅用临时 `DEMO-ERROR` 分支观察，生产错误分类、脱敏和重试策略尚未设计。`getMessageState` 当前不返回 `tool_calls`、工具名称、调用 ID 或 `ToolMessage.status`，调用轨迹需查看原始 Agent 结果。
- L06 流式入口复用同一个 Agent，现会生成结构化 JSON 文本片段；尚未验收结构化流到前端展示和最终校验协议，不沿用 L06 的自然语言流验证结论。临时 `scripts/` 按用户要求排除本章验收和提交。

这些事项不应一次全部变成当前任务；除非影响正在进行的学习或用户主动要求，否则按后续阶段展开。

## 6. 当前唯一下一步：L09 Runtime、Middleware 与上下文工程——先区分 state 和调用级 context

**本轮目标**：由学习者在现有 Agent 上加入一个最小的 `contextSchema`，通过一次 `invoke` 传入调用级上下文，并在中间件或工具中观察它；同时确认该值不会像消息历史一样写入 checkpoint。

**为什么现在学**：L08 已经证明工具参数由模型生成、工具代码在应用进程执行。下一步要区分持久化的 Agent state、只属于本次调用的 runtime context，以及由 NestJS 创建并复用的依赖实例，避免把用户或请求配置误放进消息历史。

需要理解：

- `state` 是 Agent 执行中并可能被 checkpointer 保存的状态；当前 `messages` 属于 state。
- `contextSchema` 描述一次调用携带的业务上下文，通常通过 `invoke` 的 `context` 传入，不应自动变成历史消息。
- 中间件可以读取 `request.runtime.context`；工具函数也可以通过第二个 `runtime` 参数读取上下文，但工具 schema 仍只描述模型生成的业务参数。

动手范围：

1. 核对当前 `langchain` 版本的 `contextSchema` 和 `invoke` 类型，在 Agent 配置中定义一个最小字符串上下文字段。
2. 在一次调用中显式传入 context，并在现有观察中间件或工具日志中打印该值；不要把它拼进用户消息。
3. 用同一 `threadId` 做两次调用，分别传入不同 context，观察模型输入、消息历史和 checkpoint 中哪些值发生变化。
4. 先不引入 Store、动态工具可见性或复杂依赖注入；若类型或供应商行为不明确，保留原始日志并记录边界。

完成标准：能用自己的话区分 state 与 context；同一线程两次调用能观察到 context 按调用变化而消息历史仍按实际消息保存；源码和类型检查通过；未把 context 当作用户身份授权凭证。

## 7. 后续能力路线

完整路线已移到 [LANGCHAIN_LEARNING_ROADMAP.md](docs/LANGCHAIN_LEARNING_ROADMAP.md)，共 L01～L34。该文件是能力规划的唯一详细版本，避免在本文件维护另一份会逐渐冲突的章节表。L01～L18 保留编号，尚未开始的后续章节已按完整性审计重新拆分。

| 学习阶段 | 章节 | 覆盖能力 |
| --- | --- | --- |
| 基础应用与单 Agent 闭环 | L01～L10 | 模型/消息/提示词、记忆/持久化、上下文、流式、结构化输出、工具、Runtime/Middleware、RAG |
| 状态工作流、恢复与协作 | L11～L18 | Graph API、并行/子图、持久执行/回放、HITL、长期记忆、多 Agent、Subagents、MCP |
| 高阶检索、harness 与执行模型 | L19～L25 | 检索优化/Agentic RAG、Skills、Deep Agents、沙箱/执行环境、多模态、Runnable、Functional API/Pregel |
| 质量、可靠性与交付 | L26～L33 | Guardrails、trace/Studio、测试/轨迹/评估、性能预算、前端协议、部署/后台任务、依赖与状态兼容、自定义集成 |
| 独立项目验收 | L34 | 从新需求到设计、实现、正常/失败验证、故障定位、质量与成本评估、交付 |

指导时必须遵守：

- 一次只推进当前章节的一个小目标；完整路线不能变成一次引入所有功能的理由。
- 按“能解释、能实现、能验证、能排错、能迁移”分别记录掌握程度，不把读过文档或运行成功当作全部熟练。
- 每章有前置、项目练习、正常与代表性边界场景；更换组件或场景时至少有一次独立迁移练习。
- 测试、错误诊断、可观测性与数据边界贯穿各阶段，不必等到后期章节才开始。
- 核心能力需要实践；多模态、沙箱等需在支持条件下做代表性进阶任务；特定云平台或所有供应商的逐一接入不作为必修门槛。
- 官方依据见 [覆盖核验](docs/langchain-official-coverage.md)。开始新阶段、升级依赖、用户指出缺项及综合验收前，重新核对官方 TypeScript 索引与当前包类型，给新增核心主题安排章节和验收。
- 具体方法、包名与参数先核对版本，明确当前库、供应商和平台的支持范围；不把最新官网能力直接认定为当前项目已经支持。
- 当前唯一下一步以第 6 节为准；当前 L08 学习功能验收通过后转入 L09，新增高阶规划不会重置实际进度，未验收的熟练度仍保留在档案中。

## 8. 每完成一个知识点，怎样更新本文件

用户说“这一节完成了，更新学习档案”或提出同义要求时，AI 应检查相应实现和已有验证证据，然后直接更新本文件，不修改业务代码。用户已持续授权：每个章节通过验收后，自动更新档案并创建对应的本地中文 commit，无须再次询问是否提交。

更新步骤：

1. 更新“当前项目事实”和“当前进度”，只记录确实实现及验证的内容。
2. 追加一条学习记录，说明验证由谁进行；未验证、未理解或仍有疑问的内容明确保留。
3. 将未解决问题记入边界或待处理项，必要时先补齐本节，不为推进路线而跳过阻塞问题。
4. 根据依赖关系确定一个下一步，重写第 6 节的目标、关键概念、动手范围和完成标准。不要只把编号加一。
5. 编写本阶段独立学习笔记，记录真实提问、原因、方案、代码与复现验证，并更新学习索引。
6. 检查“当前进度”“当前唯一下一步”、最新学习记录及阶段笔记是否一致。
7. 按下方提交规则，将本章代码、相关依赖、档案与阶段笔记一起提交。
8. 回复用户：本次确认了什么、下一步是什么、文档更新在哪里，以及 commit 短哈希、标题和学习笔记路径。

用户仅说“完成了”时，先区分用户自测反馈与 AI 实际检查，不自动补造测试结果；可以建议更新档案，不必重复询问文档中已有的信息。

### 8.1 按学习章节自动提交

- **触发条件**：本章必要实现及正常/边界验收通过，阻塞问题已解决，相关静态检查通过，并有真实验证依据。仅安装依赖、讨论概念或通过一个小步骤不代表整章通过。
- **授权范围**：AI 在本项目会话中确认章节通过后，自动更新档案、暂存本章相关文件并创建一个本地 commit。自动提交是 AI 会话工作流规则，不是后台文件监听器或 Git hook。
- **提交粒度**：原则上每章一个完成 commit；不把多个章节合成一个。跨会话分步实现可保留准备/修复 commit，但不得将未完成内容标为整章完成，不自动 squash、amend 或改写已有历史。
- **中文标题**：章节完成使用 `学习(L04)：完成 SQLite 会话持久化` 这样的格式；编号和主题按实际章节填写。未完成的准备使用 `准备(L04)：安装 SQLite 检查点依赖`；独立文档与维护分别使用 `文档：…`、`维护：…`。标题主要内容必须为中文。
- **提交内容**：同一 commit 包含本章业务实现、必要配置/依赖、锁文件、相关测试、学习档案、本阶段独立 Markdown 笔记和学习索引更新；不替用户补写业务实现来凑齐验收。先检查 git status 和 diff，按文件或变更片段选择暂存，不默认 git add 全部文件。
- **验证记录**：提交正文简述学习目标、实现和实际验证。区分用户手动测试与 AI 执行检查，说明重要未验证项；已有不阻塞的警告须如实说明，不以无关修复扩大本章范围。
- **排除内容**：不提交 `.env` 等实际凭据文件、依赖目录、构建产物、日志、SQLite 数据库/旁文件和其他会话数据。发现敏感值时不打印其内容，只处理相关路径或状态。
- **无重复提交**：相同章节已提交且没有新的相关变化时不创建空 commit；如需补充，使用实际主题的修复或文档 commit。
- **不混入其他工作**：保留与本章无关的用户变更。若它们与本章无法可靠拆分，先说明具体文件或冲突，继续完成可做的检查，再只询问必要的取舍。
- **推送规则**：章节通过默认自动 commit 到本地；仅在用户明确要求推送、同步远端或明确授权持续自动推送时执行 git push。本次用户已明确要求将当前项目推送到 `https://github.com/hellolgs/langchain-study.git`，该次推送直接执行。
- **分支与远端**：延续当前已确认分支，不因每章完成而随意切换分支；需要新分支时默认 `codex/` 前缀。推送前检查远端地址与分支状态；通常不 force push 或覆盖远端提交。用户明确要求重排历史时，先备份并验证；覆盖已发布分支另须明确授权，并使用指定旧远端提交的 force-with-lease。不泄露远端 URL 中的凭据。
- **失败处理**：提交或推送失败时保留已完成工作与本地 commit，报告真实状态及原因；未成功前不宣称已提交或已同步。

### 8.2 每次提交附带可分享的阶段学习笔记

- **目的**：其他初学者从 commit 和对应笔记了解“为什么改、遇到什么问题、怎样解决、代码怎么工作、怎样验证”，循序渐进复现学习过程。提交消息和 AGENTS.md 的简短记录不能替代笔记。
- **存放与命名**：统一放在 `docs/learning/`；完成章节可用 `L05-context-management.md`，准备或修复用 `L05-01-input-observation.md` 等步骤文件。每次新 commit 必须新增或实质更新一篇针对该次进展的独立笔记，不能只更新总索引，也不能只修改与本次无关的旧笔记来满足形式。
- **覆盖所有提交类型**：章节完成、准备、修复、独立文档或维护提交都应有对应笔记；无业务代码的提交展示相关配置/文档摘录，不编造代码或技术进展。同章多次提交可以用步骤笔记，也可以更新该章笔记并分节标明本次增量，保证检出各 commit 时都有该快照对应的讲解。
- **必备内容**：阶段/状态、前置与目标、实际学习内容、用户真实提问或报错、原因与解决方案、对应代码片段及解释、复现步骤/预期结果、验证证据与执行者、局限和明确下一步。模板见 `docs/learning/TEMPLATE.md`。
- **真实问答**：可以精简转述原提问，但不得杜撰。仅来自现有档案时标明来源；无问答则如实写未记录。为读者新增的问题独立标为自测题。未解决问题和未验证行为必须保留。
- **代码准确**：注明文件、类/方法与版本，区分源码摘录、教学简化片段和错误示例；核对片段对应本次提交内容，不用最新代码冒充早期阶段。说明必要 imports/环境前提，片段无需复制整份 Service。文档片段由用户授权编写，不意味着代写业务代码。
- **数据与版本**：只使用适合分享的合成输入及配置名称，不包含凭据、数据库、私人聊天或内部数据。用户自测、AI 检查、历史记录与本次验证分别标注，不用“检查通过”笼统替代真实证据。
- **提交关联**：同步维护 `docs/learning/README.md` 的学习顺序与笔记索引；正文可关联前置 commit。新提交的笔记写“随本文一起提交的快照”，不要预填或反复 amend 本次哈希；提交后通过 `git log -- 笔记路径` 查找，最终回复给出实际哈希。
- **提交前验收**：确认暂存区同时包含本次代码/配置变更和对应笔记；文档提交至少包含实质笔记内容。检查本地链接、Markdown 围栏、代码来源以及问答/验证真实性；按需要运行静态检查，文档改动不必请求真实模型。
- **历史补录**：旧提交缺少笔记时，通过新的文档 commit 补齐，列出原 commit 和补录说明。不自动重写已发布历史、amend 或 force push；检出旧 commit 不会出现后补笔记，这一限制须对读者说明。
- **保持当前进度**：补写旧章节不会重新宣布验收或重置当前任务；本规则继续遵守默认只自动本地 commit 的授权边界。

新增记录使用以下格式，按实际发生的内容填写，不保留猜测：

```text
知识点编号与名称：
本次实现：
涉及文件：
验证方式与执行者：
验证结果与证据：
用户能否解释关键机制：已确认 / 待确认（附依据）
遇到的问题及原因：
尚未解决的问题：
下一步及推荐理由：
```

## 9. 学习记录

### 初始化交接：L01～L02

- 本次实现：基础 LLM 对话；MemorySaver 内存多轮会话；通过 threadId 选择线程。
- 涉及文件：`agents.service.ts`、`send-message.dto.ts` 及已有模型接入文件。
- 验证方式与执行者：AI 源码审查和 TypeScript 类型检查；用户反馈手动会话验证通过。
- 验证结果与证据：修正参数位置后，类型检查通过；用户回复“验证过了”。AI 未独立执行真实模型会话验证。
- 用户能否解释关键机制：待确认；已讨论相关概念，但未进行完整复述或独立重建检验。
- 遇到的问题及原因：将 configurable 放入 invoke 第一参数，混淆了状态输入与运行配置；用户已自行修正。
- 尚未解决的问题：内存存储及长历史等边界见第 5 节；L03 尚未实现。
- 下一步及推荐理由：L03 读取状态与会话历史，先理解保存的数据，再学习持久化和上下文管理。

### L03 完成：读取状态、消息整理与类型边界

- 本次实现：按 threadId 查询状态；消息统一为保留顺序的数组，包含 type、content；仅对 AI 消息返回字符串类型的 reasoning_content；缺失消息返回 `[]`。
- 涉及文件：`src/agents/agents.service.ts`、`src/agents/agents.controller.ts`、`src/agents/dto/get-state.dto.ts`。
- 验证方式与执行者：用户反馈两轮四条消息、会话隔离、不存在会话为空数组、重复查询不新增消息的四项验证均无问题；AI 检查最新源码，并运行 `pnpm exec eslint src/agents/agents.service.ts` 和 `pnpm exec tsc --noEmit --incremental false`。
- 验证结果与证据：两项静态检查均通过；推理字段字符串判断及空消息处理已从最新源码确认。此前四项行为验证由用户执行；最终类型及推理字段调整后的接口请求未由 AI 重新执行。
- 用户能否解释关键机制：已复述 thread_id 用于会话隔离、invoke 发起对话、getState 获取历史；AI 补充 thread 是逻辑线程，invoke 执行 Agent 工作流，getState 读取状态快照，消息只是状态的一部分。具备本节基础理解，独立重建熟练度尚未检验。
- 遇到的问题及原因：混淆序列化 JSON 与消息实例、filter 未返回结果、异步异常捕获、getState 的 values 类型为 any、断言位置过晚、将可选链当作空数组默认值。用户自行迭代修正。
- 已核对的版本细节：LangChain 1.6.11 使用公开入口 agent.graph.getState；agent.getState 为内部方法；BaseMessage.type 为 human 或 ai 等消息类型；StateSnapshot.values 类型宽泛，需要在应用边界明确类型；未知线程 values 为 `{}`。后续升级依赖需重新核对。
- 尚未解决的问题：错误捕获仍返回普通字符串，可能使错误表现为正常 HTTP 响应；这是后续错误处理改进项，不阻塞当前学习。系统提示词不一定保存为历史消息，推理文本为供应商扩展字段而非所有模型保证提供。
- 下一步及推荐理由：L04 数据库持久化，利用已有查询接口观察重启后的状态恢复；本地学习默认建议先用 SQLite 文件存储。

### 路线补充：高阶能力规划

- 用户指出原路线遗漏 Human-in-the-loop、Multi-agent 和 Subagents 等内容；原路线主要覆盖基础到中级应用，覆盖范围已补充。
- L11 后增加并行子图、持久执行、人机协作、跨会话长期记忆、多 Agent、子 Agent 和 MCP，再进行系统评估与独立项目整合。
- 这些均为待学习规划，不表示当前项目已经实现或验证；当前唯一下一步仍为 L04 数据库持久化。

### 路线 v2：完整能力覆盖审计

- 用户要求系统覆盖其他高阶能力，不能只根据其举出的 HITL、Multi-agent 和 Subagents 补术语。
- 已核对官方 TypeScript 文档索引与具体页面，建立 [来源与能力覆盖审计](docs/langchain-official-coverage.md)，并重构为 [L01～L34 的完整路线](docs/LANGCHAIN_LEARNING_ROADMAP.md)。
- 增补模型/消息能力、Runtime 与上下文注入、检索优化、Skills/Deep Agents、沙箱/多模态、Runnable/Functional API、Guardrails、轨迹与离在线评估、前端重连/生成式交互、生产运行及运行中状态兼容等。
- 完整性以能力域到章节、实践、正常/边界验证和掌握证据的映射检查；进入新阶段和最终验收前复核官方资料，明确核心、场景进阶与平台分支。
- 本次只更新学习文档，未实施新业务功能，未改变 L01～L03 的证据或当前 L04。

### Git 归档与后续章节提交规则

- 用户要求将当前项目推送到 `hellolgs/langchain-study`，按学习阶段拆分中文 commit，并要求今后每个章节通过后自动提交。
- 初次归档前本地分支 main 没有提交、也未配置远端；L01～L03 的阶段快照依据本次会话与当前代码拆分重建，不伪称原先已逐章保存 Git 历史。
- 归档区分项目初始化、L01 基础对话、L02 内存多轮、L03 历史查询、学习路线/指导档案和 L04 SQLite 依赖准备；L04 仅完成准备，不能标记为章节通过。
- 当前整体 TypeScript 检查通过，src/test ESLint 无错误；`src/main.ts` 的 bootstrap Promise 存在一项原有警告，不在归档任务中修改业务实现。未新增真实模型或数据库持久化测试。
- 后续执行第 8.1 节的自动本地提交规则；本次推送结果以 Git 工具验证与最终回复为准。

### L04 完成：SQLite 会话状态持久化

- 知识点编号与名称：L04 数据库持久化 checkpointer。
- 本次实现：以 `SqliteSaver` 替换 `MemorySaver`，先打开 `data/langgraph.sqlite` 再创建 Agent；复用已有 `thread_id`、对话和状态查询接口。通过 `OnModuleDestroy` 关闭数据库连接，`enableShutdownHooks()` 监听退出信号；允许 `better-sqlite3` 构建并补齐其类型声明。
- 涉及文件：`src/agents/agents.service.ts`、`src/main.ts`、`package.json`、`pnpm-lock.yaml`、`pnpm-workspace.yaml`；更新本档案及路线的当前进度说明。依赖安装、数据库忽略规则已有准备提交，不重复改写历史。
- 验证方式与执行者：用户在收到“新会话对话、查历史、完全停止并重启、先查历史、再接续、不同会话隔离、不存在会话返回空数组”的要求后反馈“验证结果什么没问题的”。AI 审查最新源码，执行 SQLite 内存连接创建、空状态读取与关闭，并只读检查实际文件的表结构；结项再次运行 `pnpm exec tsc --noEmit --incremental false`、`pnpm exec eslint src/agents/agents.service.ts src/main.ts` 及数据库文件 Git 忽略规则检查。
- 验证结果与证据：用户反馈正常与边界行为通过；AI 确认原生驱动可用，实际文件含 `checkpoints`、`writes` 表，数据库及辅助文件被忽略。结项类型检查通过，ESLint 为 0 错误、1 项原有 bootstrap Promise 警告。AI 未独立调用真实模型或执行完整 HTTP 重启恢复验证，也未保存用户原始响应；退出钩子实际执行依据用户整体验证反馈与源码，AI 未亲自启停 NestJS 验证。
- 用户能否解释关键机制：待确认完整独立复述。用户已尝试解释 `thread_id` 的恢复作用，AI 补充其核心职责是定位会话；用户复述了 `enableShutdownHooks()` 与 Ctrl+C 触发钩子的关系并确认理解。已讨论数据库路径、框架读写检查点、序列化与状态恢复，以及数据库表查看方式；不能据此认定用户已能独立解释全部机制或熟练迁移。
- 遇到的问题及原因：把静态工厂方法与构造函数混用，给 `fromConnString` 添加 `new`，属性仍声明为 `MemorySaver`；pnpm 忽略原生驱动构建导致绑定文件缺失；缺少 `@types/better-sqlite3` 导致 ESLint 无法解析 `db.close` 类型；安装类型后编辑器保留旧诊断，重启 ESLint 后用户反馈恢复。上述问题均已由用户修正。
- 尚未解决的问题：数据库路径仍依赖工作目录，须从项目根目录启动；多实例、同线程并发、存储增长和用户归属尚未解决。保留原有 Promise 警告、关闭注释笔误及已有错误处理边界，均不阻塞本章功能结项。完整独立机制解释与换组件迁移能力仍待后续检验。
- 下一步及推荐理由：L05，先观察模型实际输入，再学习预算、裁剪与摘要。持久化已经解决跨重启保存，接下来需要区分数据库状态与每次模型调用的上下文范围。

### 阶段笔记整合到对应历史提交

- 用户先要求为每次提交配套独立学习笔记，随后明确要求将文档融入对应阶段的原提交。
- 已将初始化、L01～L03、L04 准备、学习组织规则和 L04 完成的笔记分配到对应阶段，学习索引随阶段递增；原集中补录文档的提交已吸收，不额外保留在整理后的主线。
- 本次根据用户明确要求重排本地历史，是第 8 节默认不自动改写历史规则的一次授权例外；已创建 `codex/backup-before-stage-notes-c8a32ab` 保留整理前完整历史。
- 各阶段业务代码、依赖与配置沿用原阶段快照，不将最终 SQLite 实现提前放入内存阶段。检查每个快照的笔记、源码摘录和本地链接，保留原验证依据，不伪称重新执行了真实模型实验。
- 当前进度仍为 L05；编辑器未提交改动保留。已发布远端历史的更新需要单独确认，以 Git 工具和最终回复为准。

### L05 完成：模型输入观察、临时裁剪、摘要与预算

- 知识点编号与名称：L05 上下文管理、消息裁剪与摘要；学习功能验收通过，不能据此宣称生产就绪或独立熟练。
- 本次实现：用户接入 LangChain 观察中间件，先实践 `trimMessages` 仅替换请求消息而不删除状态；再使用自定义中文 `summaryPrompt` 和内置摘要中间件。最终运行配置改为 `trigger: { tokens: 200 }`、`keep: { messages: 3 }`，摘要更新最新状态；随后估算系统提示词和全部请求消息，超过 900 则拒绝本轮对话模型调用。裁剪实验保留为注释；修正系统提示词“中午”为“中文”，移除 Service 原回复日志。
- 涉及文件：`src/agents/agents.service.ts`、`src/agents/langchainMiddleware/message-middleware.ts`、`src/agents/prompts/summary.prompt.ts`、`src/agents/prompts/assistant.prompt.ts`，以及本档案、路线、来源核验和 [L05 阶段笔记](docs/learning/L05-context-management.md)、学习索引；未新增依赖。
- 验证方式与执行者：用户反馈输入观察、临时裁剪及 `getMessageState` 保留历史通过；提供姓名/代号/偏好及修正交付日期的合成摘要和最终回答，随后确认摘要在日志及状态中可见、被摘要原文已从最新状态替换；最后明确反馈“超900的预算直接被拦截了”。AI 审查最新源码，运行 TypeScript、相关 ESLint 以及假模型和内存 SQLite 的本地检查，不请求真实模型、不读取私人会话内容。
- 验证结果与证据：结项 `tsc --noEmit --incremental false` 通过，相关文件和 main.ts 的 ESLint 为 0 错误、1 项原有 bootstrap Promise 警告。AI 直接调用实际预算中间件验证估算量 900 允许一次 handler、901 拒绝且不调用 handler，原数组不变；实际摘要工厂与观察/预算中间件组合，在假模型和内存 SQLite 下依次观察到 1、3、4 条输入，第 3 次触发摘要一次，最新状态 5 条且摘要类型为 human；另一个线程只有自身 2 条消息；超长新线程在下游 handler 前停止。此前临时裁剪本地检查为 3 条变 1 条、原数组不变。假摘要是预设输出，只证明控制流，不证明语义质量；真实语义质量依据用户提供的合成结果。
- 用户能否解释关键机制：部分已确认。用户能联系历史恢复、上下文限制和摘要占用预算；已在指导下把消息条数阈值迁移为 token 阈值。曾将 thread_id 理解为选择不同 checkpointer、将不可逆摘要归因为缺少原文索引，AI 已纠正；摘要即使没有幻觉也可能丢失信息的独立复述仍待确认。独立重建、精确分词、反复摘要质量和换模型迁移未检验。
- 遇到的问题及原因：混淆 NestJS 与 LangChain 中间件；摘要提示词最初缺少 `{messages}`，模型无法取得待摘要历史；总预算重复扣系统提示词导致过早拒绝，用户已修正为统一总输入口径；误以为状态中找不到被摘要原文异常，后明确这是内置摘要更新状态的预期；初始 `messages: 7` 的第四轮预期不适用于最终 `tokens: 200`。
- 尚未解决的问题：见第 5 节本章边界，尤其粗估 token、完整内容日志、摘要失败与不可逆损失、摘要调用不受后置预算拦截及历史检查点清理。`tools: []`，没有验证工具消息裁剪；不因此提前添加工具。HTTP 预算错误状态码、失败后恢复及真实模型的精确 token 上限未验收。
- 下一步及推荐理由：L06，先观察 `agent.stream` 的 `updates` 事件，建立分步状态与最终回复的区别，再逐步学习文本片段及 HTTP 传输。官方流式入口与当前安装类型已核对；L06 尚未实现或验证。

### L06 完成：流式状态、模型片段、HTTP 流与 SSE

- 知识点编号与名称：L06 流式输出；功能验收通过，不能据此宣称已具备生产级重连、协议兼容或前端恢复能力。
- 本次实现：在 `src/agents/agents.service.ts` 中增加 `updates`、`messages` 观察入口，并向 `messages` 流传递 `AbortSignal`；在 `src/agents/agents.controller.ts` 中增加普通 HTTP 分块接口和 NestJS `@Sse` POST 接口。普通 HTTP 流使用 `response.write/end`；SSE 使用 `Observable<MessageEvent>`、`token/done/error` 事件和 teardown，客户端断连时中止 Agent 流。
- 涉及文件：`src/agents/agents.service.ts`、`src/agents/agents.controller.ts`，以及 [L06 阶段笔记](docs/learning/L06-streaming.md)、学习索引和本档案；未新增依赖。
- 验证方式与执行者：用户实际观察 `streamMode: 'updates'` 的中间件和模型节点更新、`streamMode: 'messages'` 的消息片段及 metadata；完整消费后用同一 `threadId` 查询，确认只增加一轮 human 和一条完整 ai。用户用 `curl -N` 验证普通 HTTP 分块响应和 SSE token/done 事件，用 Apifox 验证分条展示并使用 `$.content` 合并；用户验证错误结束、curl 客户端断连后取消 thread 只有 human 消息且新请求不受影响。AI 审查最新源码并运行 TypeScript、相关 ESLint，以及本地假流断连检查；AI 未调用真实付费模型。
- 验证结果与证据：`pnpm exec tsc --noEmit --incremental false` 和 `pnpm exec eslint src/agents/agents.controller.ts src/agents/agents.service.ts` 通过。`updates` 与 `messages` 的事件结构已按当前安装版本核对；断连检查曾复现取消后继续写入的问题，补充 `return`、Observable teardown 和 `AbortSignal` 后本地假流不再向关闭响应写入。用户确认 L06 验证通过。
- 用户能否解释关键机制：已确认基础区别。用户能够说明 `updates` 是 Agent 状态更新、`messages` 是模型消息片段，能从 metadata 识别 `model_request`，并区分普通 HTTP 流、SSE 与 OpenAI 兼容格式。生产级协议重连、事件回放和多模态内容块仍待后续检验。
- 遇到的问题及原因：曾把 `streamMode` 放入 `configurable`；把 `messages` 二元组用 `Object.entries` 解析；普通 HTTP `async generator` 不能自动变成持续响应；错误处理范围最初未覆盖整个异步迭代；客户端断连后调用 `abort()` 但没有立即退出写入；一次在 Nest 终端按 `Ctrl+C` 关闭 SQLite，导致在途 checkpoint 写入报数据库连接关闭。上述问题均已在指导中修正或区分。
- 尚未解决的问题：自定义 SSE 事件没有 OpenAI Chat Completions 兼容端点；没有事件 ID、重连、断点恢复、历史片段补发或生产级错误脱敏；普通 HTTP 与 SSE 的片段筛选逻辑有重复；同线程并发、用户归属和 SQLite 生产部署边界仍保留在后续章节。
- 下一步及推荐理由：L07 结构化输出。流式传输已经验证，下一步应学习用 schema/`responseFormat` 把模型结果变成可校验的业务对象，并区分解析失败、模型拒绝和供应商不支持。

### L07 完成：响应 schema、策略、校验与拒绝边界

- 知识点编号与名称：L07 结构化输出；学习功能验收通过，不等于全部供应商、拒绝和结构化流行为已验证。
- 本次实现：用户安装 Zod，定义 title/category/confidence/answer 四字段 schema；先实践 toolStrategy 和 handleError，再将业务 Agent 改为 providerStrategy，接入 modelRefusalMiddleware；接口返回完整 structuredResponse。SQLite、thread_id、摘要及预算沿用原实现。
- 涉及文件：`src/agents/agents.service.ts`、`package.json`、`pnpm-lock.yaml`、本档案、路线、来源核验、[L07 笔记](docs/learning/L07-structured-output.md)、准备研究笔记和学习索引；用户明确临时 scripts 不作为验收阻塞，本次不提交 scripts，也不混入编辑器设置。
- 验证方式与执行者：用户提供内部工具消息历史和 StructuredOutputParsingError 原始终端错误，并反馈先错误后正确的 Fake 模型重试成功、当前 DeepSeek 接口 providerStrategy 正常返回。AI 审查最终源码，执行 `pnpm exec tsc --noEmit --incremental false` 与 `pnpm exec eslint src/agents/agents.service.ts src/agents/agents.controller.ts`，均通过；本轮没有请求真实付费模型。
- 验证结果与证据：confidence 字符串被数字约束拒绝；handleError:false 抛错、true 重新生成后成功。准备阶段 AI 本地 MemorySaver 合成检查确认 invoke 有 structuredResponse 而 getState 无该字段。真实供应商成功依据用户反馈，不推广为所有 DeepSeek 接口支持严格约束。
- 用户能否解释关键机制：基础部分已确认。用户能复述 responseFormat 与 HTTP 返回字段的关系，并指出 extract 是内部工具；把 structuredResponse 当“处理过程”、把历史仅当 human/ai 的表述已纠正，用户反馈理解。refusal 仅识别标准块的概念已讲解，独立复述与迁移仍待检验。
- 遇到的问题及原因：schema 最初无 answer 导致正常回复变成结构化确认文本；用户补充 answer 并改为读取结构化结果。Fake 模型被切换成 providerStrategy 后返回 undefined；AI 最初错误建议增加 structuredResponse 属性，随后通过实现核对纠正：Agent 原生路径绑定请求选项并解析 AI 消息文本，不调用 Fake 模型的 withStructuredOutput。此前“结构化必然额外调用一次模型”的说法也不准确，次数取决于工具循环、重试和摘要。
- 尚未解决的问题：真实拒绝、供应商能力不足、失败后 HTTP 映射、结构化流、精确预算及独立迁移未验收；完整 result 日志、空字符串约束和描述笔误作为维护边界保留，不替学习者改业务代码。
- 下一步及推荐理由：L08 已完成，转入 L09；先用最小 `contextSchema` 区分持久化 state 与调用级 runtime context，避免把请求配置误放进消息历史。

### L08 完成：只读工具、Agent 循环与失败边界

- 知识点编号与名称：L08 工具与 Agent 循环；功能验收通过，不等于已经具备生产级工具授权、幂等和重试策略。
- 本次实现：新增 `src/agents/tools/order-status.tool.ts`，使用 `tool()` 定义 `get_order_status`；输入 schema 要求非空字符串 `orderId`；内置 `DEMO-001`（已发货）、`DEMO-002`（待付款）和未知订单结果。`src/agents/agents.service.ts` 将工具加入 `createAgent.tools`，保留原有 `providerStrategy` 结构化输出。
- 涉及文件：`src/agents/tools/order-status.tool.ts`、`src/agents/agents.service.ts`、本档案、路线、[L08 阶段笔记](docs/learning/L08-tools-and-agent-loop.md)和学习索引；用户临时 `scripts/`、`.vscode/settings.json` 未混入本章提交。
- 验证方式与执行者：用户用工具自己的 `.invoke()` 验证已知订单、未知订单和数字输入；通过接口验证 Agent 调用工具后继续生成结构化回答；通过原始 `result` 检查 `AIMessage.tool_calls[].id` 与 `ToolMessage.tool_call_id` 的对应关系；用全新线程复测未知订单只调用一次；临时 `DEMO-ERROR` 分支验证工具异常反馈和模型重试。AI 审查最新源码并运行 `pnpm exec tsc --noEmit --incremental false`。
- 验证结果与证据：已知订单返回对应状态，未知订单返回 `found: false`，数字参数被 schema 拒绝；正常 Agent 结果包含工具调用、工具结果及最终 `structuredResponse`。失败场景中三个不同调用 ID 均对应错误工具消息，模型在三次失败后停止并返回排错类结构化回答。类型检查无输出且退出码为 0。真实模型和 HTTP 行为依据用户手动验证；AI 未独立重新调用付费模型。
- 用户能否解释关键机制：已确认基础机制。用户能够说明工具 schema 与最终 `responseFormat` 的区别，理解模型提出调用、应用执行工具、工具结果回到模型的循环，并能用标准调用 ID 关联 AI 请求与 ToolMessage。工具失败后的模型重试边界已通过原始日志观察；独立迁移到异步/有副作用工具仍待检验。
- 遇到的问题及原因：执行函数最初为空；`DEMO-002` 初始状态写错为“未发货”；`getMessageState` 只返回简化字段导致看不到工具元数据；早期日志出现两次工具调用，使用全新线程复测后确认不是稳定重复。工具失败时默认错误消息包含“Please fix your mistakes”，模型因此自行重试。
- 尚未解决的问题：工具仍是合成内存数据；没有用户授权、工具调用次数限制、错误脱敏、幂等或生产重试策略；最终回答可能臆测失败原因；历史查询没有返回完整工具轨迹。临时 `DEMO-ERROR` 抛错分支按用户要求保留为注释，不参与正常执行。
- 下一步及推荐理由：L09，先加入最小 `contextSchema`，通过一次 `invoke` 传入调用级 context，并观察它与持久化 state、消息历史的区别；这是理解运行时依赖注入和动态工具控制的前置。

## 10. 给新会话的启动提示

如果所用 AI 工具不会自动读取 AGENTS.md，将本文件提供给它，并发送：

> 请先阅读项目根目录的 AGENTS.md，按其中的学习指导规则继续。我的目标是通过亲手搭建这个项目，形成完整且熟练的 LangChain 开发能力。请检查当前进度与相关源码是否一致，然后给出一个明确的下一步：解释目标、概念、动手步骤和完成标准。默认不要替我编写或修改业务代码。
