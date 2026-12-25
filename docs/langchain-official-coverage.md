# LangChain JavaScript/TypeScript 官方能力覆盖核验

本文件是学习路线的来源依据，不是完成记录。新增能力域不会改变实际验收证据；当前进度以 AGENTS.md 为准。L01～L07 学习功能证据见档案，当前下一步为 L08 业务工具。L07 真实拒绝与结构化流未验收。

## 核验方法与支持度

- 已实际获取官网 [总索引](https://docs.langchain.com/llms.txt)、[TypeScript 索引](https://docs.langchain.com/_llms/agent-runtime/build/type-script.txt)、[部署索引](https://docs.langchain.com/_llms/agent-runtime/deploy.txt) 和 [评估索引](https://docs.langchain.com/_llms/agent-improvement.txt)，并成功获取下表所有链接的官方 Markdown 正文。
- 表中 `/oss/javascript/` 页面表示已确认存在官方 JavaScript/TypeScript 文档；不表示本项目当前依赖已经包含该页最新 API。进入每节仍需核对 package/lockfile、类型声明、Node 版本与供应商能力。
- `/langsmith/` 页面是平台概念或跨语言文档；`vitest-jest` 为 JavaScript 测试入口。平台能力不自动等于本地 SDK 能力，也不要求购买或部署全部平台才能完成核心学习。
- “核心”表示必须形成理解和可验证的实践；“场景进阶”至少理解用途、限制，并选有代表性的场景实践。无需接入所有模型供应商、向量库或云平台。
- 这里不提供业务实现，不把 Python-only 教程作为 JavaScript API 依据，不声称联网文档与项目版本完全一致。

## L05 结项与 L06 接续的局部核对

本次重新读取官方总索引、[TypeScript 索引](https://docs.langchain.com/_llms/agent-runtime/build/type-script.txt) 及 JavaScript 的 [自定义中间件](https://docs.langchain.com/oss/javascript/langchain/middleware/custom.md)、[内置中间件](https://docs.langchain.com/oss/javascript/langchain/middleware/built-in.md)、[短期记忆](https://docs.langchain.com/oss/javascript/langchain/short-term-memory.md) 和 [流式概览](https://docs.langchain.com/oss/javascript/langchain/streaming/overview.md)，并与安装的 LangChain 1.6.11、`@langchain/core` 1.5.3 类型和实现核对。此为当前章节相关主题的复核，不声称重新审计了整张能力矩阵。

- `createMiddleware.wrapModelCall` 可观察模型请求并转交 handler；`trimMessages` 可用于临时选取输入，状态影响仍由接入位置和返回值决定。
- `summarizationMiddleware` 支持 `trigger`、`keep`、`summaryPrompt`；当前版本在 `beforeModel` 返回消息删除及摘要替换的状态更新，摘要为带来源标记的 human 消息。默认 token 计数为字符粗估，不能当作供应商精确分词。
- `ReactAgent.stream` 的当前类型支持流模式配置和异步迭代；官方区分 `updates`、`messages`、`custom`。本项目 L06 已实际验证 `updates` 状态更新、`messages` 模型片段、普通 HTTP 分块响应和 NestJS SSE；这些协议实现是项目代码，不等于 LangChain SDK 自动提供 HTTP/SSE。

阶段证据及尚未验收项见 [L05 笔记](learning/L05-context-management.md) 和 [AGENTS.md](../AGENTS.md)。

## L07 结项与 L08 接续的局部核对

L07 的安装类型与实现、官方结构化输出和 refusal 说明见 [准备核对](learning/L07-00-structured-output-research.md)，最终代码、用户手动证据和 AI 检查见 [L07 笔记](learning/L07-structured-output.md)。当前用户反馈 DeepSeek 兼容接口 providerStrategy 正常返回，不能据此证明所有供应商约束或接口均支持。

接续 L08 已读取官方 JavaScript [Tools](https://docs.langchain.com/oss/javascript/langchain/tools.md)，并核对 `@langchain/core@1.5.3` 的 `tools/index.d.ts`：`tool(func, { name, description, schema })` 支持 Zod v4 对象参数并返回可 invoke 的工具。先直接验证只读工具，随后再验证 Agent 选择与执行；providerStrategy 与普通工具同时使用仍需当前接口支持。没有请求真实模型或实现 L08 业务功能。

## 能力覆盖矩阵

下表已与 [详细学习路线](LANGCHAIN_LEARNING_ROADMAP.md) 的 L01～L34 逐项映射；章节编号是学习归属，不代表已完成。

| 能力域 | 学习与验收范围 | 建议层次 | 官方依据与支持度 | 对应章节 |
| --- | --- | --- | --- | --- |
| 模型与供应商能力 | 模型初始化、参数、批处理、动态选择、能力差异、拒绝、token用量；推理文本不保证可得。 | 核心 | [JS/TS页](https://docs.langchain.com/oss/javascript/langchain/models.md) | L01、L07、L09、L23、L24、L30 |
| 消息与多模态 | 角色、工具消息、内容块、流式chunks、序列化；图片/音频/文档需模型支持。 | 核心概念；多模态场景进阶 | [JS/TS页](https://docs.langchain.com/oss/javascript/langchain/messages.md) | L01、L03、L06、L08、L23 |
| 结构化输出 | schema、供应商原生与工具策略、校验失败与拒绝处理。 | 核心 | [JS/TS页](https://docs.langchain.com/oss/javascript/langchain/structured-output.md) | L07 |
| 工具与运行时依赖 | 工具schema、执行结果、隐藏的运行时依赖；区分模型可见参数与应用提供的context。 | 核心 | [JS/TS页1](https://docs.langchain.com/oss/javascript/langchain/tools.md)、[JS/TS页2](https://docs.langchain.com/oss/javascript/langchain/runtime.md) | L08、L09、L24 |
| 上下文工程 | 动态指令、模型输入消息、工具选择、临时context与持久state；按任务控制模型看见什么。 | 核心 | [JS/TS页](https://docs.langchain.com/oss/javascript/langchain/context-engineering.md) | L05、L09、L20、L21 |
| 短期记忆与持久化 | thread、checkpointer、checkpoint；裁剪/摘要与读取状态，重启恢复。 | 核心 | [JS/TS页1](https://docs.langchain.com/oss/javascript/langchain/short-term-memory.md)、[JS/TS页2](https://docs.langchain.com/oss/javascript/langgraph/checkpointers.md) | L02～L05、L13 |
| 长期记忆与Store | 跨线程namespace、检索和写入；区分用户长期信息、同线程状态与知识库。 | 核心 | [JS/TS页1](https://docs.langchain.com/oss/javascript/langchain/long-term-memory.md)、[JS/TS页2](https://docs.langchain.com/oss/javascript/langgraph/stores.md) | L15 |
| Streaming与客户端重连 | 模型文本、工具、状态更新与自定义事件；区分服务执行与浏览器连接生命周期。 | 核心；复杂UI场景进阶 | [JS/TS页1](https://docs.langchain.com/oss/javascript/langchain/streaming.md)、[JS/TS页2](https://docs.langchain.com/oss/javascript/langchain/frontend/join-rejoin.md) | L06、L17、L31 |
| 中间件与执行控制 | 钩子与包装器；重试、降级、调用次数限制、错误处理、动态模型及工具选择。 | 核心 | [JS/TS页1](https://docs.langchain.com/oss/javascript/langchain/middleware/built-in.md)、[JS/TS页2](https://docs.langchain.com/oss/javascript/langchain/middleware/custom.md) | L09、L30 |
| Guardrails | 输入/输出及工具前后的校验、PII处理与人工审核；与应用鉴权、schema校验分层。 | 核心 | [JS/TS页](https://docs.langchain.com/oss/javascript/langchain/guardrails.md) | L14、L26 |
| 文档切分与检索优化 | token/结构/语义切分、metadata；查询改写、混合搜索、MMR和重排，并比较检索效果。 | 核心RAG+进阶 | [JS/TS页1](https://docs.langchain.com/oss/javascript/langchain/chunking.md)、[JS/TS页2](https://docs.langchain.com/oss/javascript/langchain/retrieval-optimization.md) | L10、L19、L29 |
| Graph状态与动态控制流 | 状态schema、reducers、私有状态；Send动态分发、Command状态更新与路由。 | 核心进阶 | [JS/TS页1](https://docs.langchain.com/oss/javascript/langgraph/graph-api-state.md)、[JS/TS页2](https://docs.langchain.com/oss/javascript/langgraph/graph-api-send-command.md) | L11、L12 |
| 节点可靠性与缓存 | 节点runtime配置、retry、timeout、error handlers、cache；区分缓存与checkpoint。 | 核心进阶 | [JS/TS页](https://docs.langchain.com/oss/javascript/langgraph/graph-api-nodes.md) | L25、L30 |
| 持久执行、恢复与回放 | 检查点、fork、恢复；确定性与副作用幂等，避免把恢复误认为从任意代码行继续。 | 核心进阶 | [JS/TS页1](https://docs.langchain.com/oss/javascript/langgraph/checkpointers.md)、[JS/TS页2](https://docs.langchain.com/oss/javascript/langgraph/use-time-travel.md)、[JS/TS页3](https://docs.langchain.com/oss/javascript/langgraph/functional-api.md) | L04、L13、L25 |
| Human-in-the-loop | 中断、持久等待、人工输入与恢复；节点可能重执行，审核可拒绝或修改。 | 核心进阶 | [JS/TS页](https://docs.langchain.com/oss/javascript/langgraph/interrupts.md) | L14 |
| Functional API与底层执行模型 | entrypoint/task、普通控制流、checkpoint恢复、幂等；Pregel的actor/channel/superstep。 | 前者进阶；底层原理理解 | [JS/TS页1](https://docs.langchain.com/oss/javascript/langgraph/functional-api.md)、[JS/TS页2](https://docs.langchain.com/oss/javascript/langgraph/pregel.md) | L25 |
| 多Agent模式选择 | 委派、路由、交接与自定义混合工作流；比较调用数、延迟和上下文成本。 | 核心进阶 | [JS/TS页1](https://docs.langchain.com/oss/javascript/langchain/multi-agent/index.md)、[JS/TS页2](https://docs.langchain.com/oss/javascript/langchain/multi-agent/custom-workflow.md) | L16 |
| Subagents与上下文隔离 | 主Agent调用专家子Agent并取得结果；传入信息、返回摘要、失败和并发边界。 | 核心进阶 | [JS/TS页](https://docs.langchain.com/oss/javascript/langchain/multi-agent/subagents.md) | L17、L21 |
| Handoffs与Router | 转移活动Agent/控制权与一次性路由分派的区别；共享和隔离哪些消息。 | 核心进阶 | [JS/TS页1](https://docs.langchain.com/oss/javascript/langchain/multi-agent/handoffs.md)、[JS/TS页2](https://docs.langchain.com/oss/javascript/langchain/multi-agent/router.md) | L16 |
| Skills与渐进式披露 | 按需加载专门指令，控制上下文占用；区分skill、工具和独立Agent。 | 核心进阶 | [JS/TS页1](https://docs.langchain.com/oss/javascript/langchain/multi-agent/skills.md)、[JS/TS页2](https://docs.langchain.com/oss/javascript/deepagents/skills.md) | L20、L21 |
| Deep Agents与规划 | SDK/harness提供规划、子任务、文件上下文、压缩/卸载和长期任务支持；与createAgent/手写图比较。 | 进阶主线，选择小练习 | [JS/TS页1](https://docs.langchain.com/oss/javascript/deepagents/overview.md)、[JS/TS页2](https://docs.langchain.com/oss/javascript/deepagents/context-engineering.md) | L21 |
| 文件后端与代码执行隔离 | 虚拟/本地/持久文件系统与sandbox生命周期；执行环境不是模型或checkpointer。 | 场景进阶 | [JS/TS页1](https://docs.langchain.com/oss/javascript/deepagents/backends.md)、[JS/TS页2](https://docs.langchain.com/oss/javascript/deepagents/sandboxes.md) | L22 |
| 异步子Agent | 后台子任务生命周期、并发与结果交付；不能简单当作同步委派的无await版本。 | 场景进阶 | [JS/TS页](https://docs.langchain.com/oss/javascript/deepagents/async-subagents.md) | L17、L21、L32 |
| MCP连接、认证与迁移 | 连接生命周期、多服务器、凭据来源、OAuth、缓存与协议版本；先核对适配器版本。 | 核心集成；OAuth场景进阶 | [JS/TS页1](https://docs.langchain.com/oss/javascript/langchain/mcp/connections.md)、[JS/TS页2](https://docs.langchain.com/oss/javascript/langchain/mcp/auth.md)、[JS/TS页3](https://docs.langchain.com/oss/javascript/migrate/langchain-mcp-adapters.md) | L18、L26、L33 |
| 单元与集成测试 | 无真实API的fakeModel、工具返回与错误模拟；真实模型测试独立、结构断言、费用与波动控制。 | 核心，贯穿各章 | [JS/TS页1](https://docs.langchain.com/oss/javascript/langchain/test/unit-testing.md)、[JS/TS页2](https://docs.langchain.com/oss/javascript/langchain/test/integration-testing.md) | L28；贯穿各章 |
| Agent轨迹评估 | 不只评估最终文字，还检查工具调用顺序/参数/轨迹；确定性匹配及judge。 | 核心 | [JS/TS页](https://docs.langchain.com/oss/javascript/langchain/test/evals.md) | L28、L29 |
| 系统评估闭环 | dataset/example/experiment、离线/在线、人工反馈、代码/模型judge与pairwise；给judge本身做校准。 | 核心概念；在线平台场景进阶 | [平台概念/跨语言1](https://docs.langchain.com/langsmith/evaluation-concepts.md)、[JS测试页2](https://docs.langchain.com/langsmith/vitest-jest.md) | L29 |
| 可观测性 | run/trace、选择性跟踪、输入输出与模型/工具步骤；与日志和eval各司其职。 | 核心 | [JS/TS页](https://docs.langchain.com/oss/javascript/langchain/observability.md) | L27 |
| 生产运行与部署 | 区分NestJS自行承载与Agent Server；线程/run/队列、后台运行、并发消息策略和资源生命周期。 | 运行概念核心；特定平台选修 | [平台概念/跨语言1](https://docs.langchain.com/langsmith/agent-server.md)、[平台概念/跨语言2](https://docs.langchain.com/langsmith/double-texting.md)、[平台概念/跨语言3](https://docs.langchain.com/langsmith/deploy-standalone-server.md) | L30、L32 |
| 认证与数据归属 | thread/store等资源的访问控制；前端传来的thread_id不能代替用户身份。平台示例需映射回NestJS。 | 核心工程能力 | [平台概念/跨语言](https://docs.langchain.com/langsmith/auth.md) | L15、L18、L26、L32 |
| 版本与运行中图兼容 | 依赖迁移、schema/节点变更、旧线程和in-flight run的兼容；更换提示词也可能改变业务行为。 | 核心进阶 | [JS/TS页1](https://docs.langchain.com/oss/javascript/langgraph/backward-compatibility.md)、[JS/TS页2](https://docs.langchain.com/oss/javascript/releases/changelog.md) | L33 |
| 生成式UI与长任务交互 | 文本、工具卡片、状态/人工审核/分支；生成式UI有受控、声明式和开放式等不同集成方式。 | 场景进阶 | [JS/TS页](https://docs.langchain.com/oss/javascript/langchain/frontend/generative-ui-overview.md) | L31 |
| Managed Agents平台 | 托管harness/runtime、sandbox、调度和身份等；不是自建LangChain应用的必要依赖。 | 平台选修 | [JS平台页](https://docs.langchain.com/langsmith/javascript/managed-agents-overview.md) | L21、L32（平台分支） |

## 对原路线的主要补足

原有标题能覆盖一部分方向，但“Middleware”“RAG”“自定义工作流”“评估”“项目整合”过于宽泛，不能据此判断能力是否学全。建议逐项列出产出和边界用例：

1. **模型与上下文**：补模型能力差异、多模态内容块、运行时依赖注入、动态提示/工具选择、用量、缓存、降级和拒绝处理。
2. **检索**：补索引与文档生命周期、切分选择、过滤、查询改写、混合检索、MMR/重排、引用/无证据回答及检索和生成分层评估；高级检索不应只写为“以后选修”。
3. **执行机制**：补reducers/动态分发、节点缓存、超时与重试、任务恢复的确定性和副作用幂等、Functional API，以及schema/图升级兼容。
4. **Agent架构**：补Skills渐进式披露、Handoffs/Router的独立练习、Deep Agents规划与上下文卸载、后台子任务生命周期；不能只会创建多个Agent。
5. **可靠性与交付**：补Guardrails、权限与数据归属、调用预算/并发/取消、离线与在线评估、轨迹质量、可观测性、回归和版本迁移。
6. **场景覆盖**：多模态、文件/代码sandbox、生成式UI、异步Agent和平台调度应有明确位置与选学条件，避免完全遗漏，也避免让所有平台接入都成为基础章节的门槛。

## 完整性如何持续维护

- 完整性以“能力域—前置知识—独立任务—正常与失败用例—证据—回访”闭环核对，不以章节数量或是否出现时髦术语判断。
- 每个核心域至少完成一次独立实现与解释，并提供一个可重复的边界用例；生产与平台域可在本地模拟对应故障，是否真正部署由用户另行决定。
- 每进入一个新模块、升级主要依赖或发现官方新能力域时，重新检查 TypeScript 索引、相关迁移指南和本项目兼容性；新增条目写为待学，不追认已掌握。
- 当前官网结构、框架 API 与模型能力会变化，因此这是一份可复查的核心覆盖基线，不是“永远无遗漏”的保证。
