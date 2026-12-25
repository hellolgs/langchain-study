# L07-00：结构化输出资料核对（准备）

> 本文主体保留进入 L07 时的准备记录。最终实现、已安装 Zod 及当前供应商验证以 [L07 完成笔记](L07-structured-output.md) 为准；准备期的“尚未实现/未验证”不代表最终快照。

## 阶段目标与版本

- 章节、步骤与状态：L07 准备阶段；仅核对官方文档和当前安装包源码，未接入业务代码。
- 前置知识与前一篇笔记：[L06 流式输出](L06-streaming.md)。
- 对应代码版本：随本文一起提交的快照；本次没有修改 `src/`。
- 本阶段新增能力：明确 `createAgent({ responseFormat })` 的 schema、策略选择、返回位置和失败边界，为学习者后续自行实现提供依据。

本项目声明并实际安装的相关版本（通过 `node_modules/*/package.json` 核对）为：

| 包 | 版本 |
| --- | --- |
| `langchain` | `1.6.11` |
| `@langchain/core` | `1.5.3` |
| `@langchain/openai` | `1.8.7` |
| `@langchain/langgraph` | `1.8.1` |

## 官方资料结论

官方指南 [Structured output](https://docs.langchain.com/oss/javascript/langchain/structured-output) 说明：`createAgent` 会捕获并校验 schema 结果，最终状态使用 `structuredResponse` 键；这与把 JSON 格式要求写进提示词不同。指南列出两种策略：

1. **Provider strategy**：供应商原生 JSON Schema 结构化输出。适合模型在 API 层支持原生 schema 的情况，官方描述为可用时最可靠。可显式写 `providerStrategy(schema)`，也可以直接把 schema 传给 `responseFormat`，由 LangChain 根据模型能力选择。
2. **Tool calling strategy**：把 schema 转成一个提取工具，模型用工具调用返回字段；适用于支持 tool calling 但没有原生 JSON Schema 的模型。可显式写 `toolStrategy(schema, options)`。

直接传 schema 时，当前 `langchain@1.6.11` 的实现会读取模型 `profile.structuredOutput === true`：有该能力时转成 `ProviderStrategy`，否则转成 `ToolStrategy`。因此“供应商不支持原生结构化输出”通常会进入工具策略；工具策略仍要求模型支持工具调用。若项目使用自定义 OpenAI 兼容模型名，`@langchain/openai@1.8.7` 的内置 profile 可能查不到该名称，不能仅凭 `ChatOpenAI` 类型断言供应商支持原生 schema。

官方还要求：如果 Agent 同时配置普通工具和结构化输出，模型必须支持同时使用工具与结构化输出。流式读取已校验结果可参考官方 [Stream structured output](https://docs.langchain.com/oss/javascript/langchain/streaming#stream-structured-output)。

## 当前安装包的类型与实现

### `createAgent` 的 `responseFormat` 类型

`node_modules/langchain/dist/agents/index.d.ts` 的重载确认，`createAgent` 支持以下输入：

- Zod/Standard Schema（`InteropZodType` / `SerializableSchema`）或 JSON Schema；
- `toolStrategy(...)` 返回的 `ToolStrategy`；
- `providerStrategy(...)` 返回的 `ProviderStrategy`；
- 多个 schema/策略组成的数组；
- 不配置 `responseFormat` 时，不会在结果中声明 `structuredResponse`。

`node_modules/langchain/dist/agents/types.d.ts` 对 `CreateAgentParams.responseFormat` 的注释明确写出：配置后结果按 schema 格式化，并放在最终状态的 `structuredResponse` 键。`node_modules/langchain/dist/agents/ReactAgent.d.ts` 的 `invoke` 返回类型也把 `structuredResponse` 作为配置结构化输出时的字段，并给出 `result.structuredResponse.<field>` 示例。

版本核对还发现一个需要避免照抄的注释差异：`types.d.ts` 的 JSON Schema 示例写成 `{ type: "json_schema", schema: {...} }`，但同版本 `responses.d.ts` 的 `JsonSchemaFormat` 和 `responses.js` 的 `transformResponseFormat` 对原始 schema 识别的是带 `properties` 的 JSON Schema 对象（例如 `{ type: "object", properties: {...} }`），或显式的 `providerStrategy(...)`/`toolStrategy(...)`。L07 实现时应以当前包类型和运行时为准，不直接复制该过时 wrapper 示例。

### 策略转换和校验

`node_modules/langchain/dist/agents/responses.js` 的 `transformResponseFormat` 逻辑是：

- 已经是 `ToolStrategy`/`ProviderStrategy` 时直接使用；
- 原始 schema 根据解析到的模型 `profile.structuredOutput` 选择 Provider 或 Tool；
- 数组 schema 会转成多个 `ToolStrategy`，要求数组元素类型一致。

`ToolStrategy.parse` 使用 JSON Schema `Validator` 校验工具参数；缺字段、类型错误或约束不满足会抛出 `StructuredOutputParsingError`。`ProviderStrategy.parse` 从 AI 消息文本解析 JSON，再用同一个 `Validator` 校验；没有文本、JSON 无法解析或 schema 校验失败时返回 `undefined`。随后 `AgentNode` 在没有工具调用的终态下把这种结果转换成 `StructuredOutputParsingError`，错误信息为模型输出不满足响应 schema。

### 返回值和持久化边界

`node_modules/langchain/dist/agents/nodes/AgentNode.js` 的成功路径返回：

- Provider 策略：`{ structuredResponse, messages: [response] }`；
- Tool 策略：解析后的 `structuredResponse`，并追加模型工具调用、`ToolMessage` 和“Returning structured response” 的 `AIMessage`。

所以一次 `await agent.invoke(...)` 的结果可以直接访问 `result.structuredResponse`，普通对话文本仍位于 `result.messages`。当前项目的 `sendMessageService` 只读取最后一条消息文本，接入 L07 时需要学习者明确决定业务接口是否返回结构化对象。

需要特别注意：`createAgentState` 使用 `new UntrackedValue()` 声明 `structuredResponse`。当前 `@langchain/langgraph@1.8.1` 的 `UntrackedValueChannel` 文档和实现写明该值“never checkpointed”；从 SQLite 检查点恢复时会重置为空。因此它适合作为本次调用的最终输出，不应假定会像 `messages` 一样进入持久化历史。L07 的手动验证应分别观察 `invoke` 返回值和 `getState`/重启后的状态。

## 失败边界（按当前实现和官方指南区分）

### schema 校验失败

工具策略默认 `handleError` 为真：`StructuredOutputParsingError` 或 `MultipleStructuredOutputsError` 会转成 `ToolMessage`，让模型重试。可以传 `handleError: false` 让异常直接抛出，传字符串或函数自定义重试消息。官方示例见 [Schema validation error](https://docs.langchain.com/oss/javascript/langchain/structured-output#schema-validation-error)。

模型错误地返回多个结构化工具调用时是 `MultipleStructuredOutputsError`，这和单个调用的字段校验失败是不同原因；官方示例见 [Multiple structured outputs error](https://docs.langchain.com/oss/javascript/langchain/structured-output#multiple-structured-outputs-error)。

Provider 策略没有工具重试回路：模型终态返回不满足 schema 时会抛 `StructuredOutputParsingError`。这是解析/校验失败，不等同于模型拒绝。

### 模型拒绝（refusal）

官方 [Model refusal](https://docs.langchain.com/oss/javascript/langchain/structured-output#model-refusal) 明确区分：Provider 策略在拒绝且没有结构化结果时抛 `StructuredOutputParsingError`；Tool 策略结束时没有 `structuredResponse`。如果要把供应商报告的 `refusal` 内容块统一转成 `ModelRefusalError`，应使用 `modelRefusalMiddleware`（当前版本 `langchain@1.6.11` 已包含）；该中间件不识别模型以普通文本表达的拒绝。

### 供应商/模型能力不足

直接 schema 的自动选择依据运行时 profile，不是 schema 校验本身。没有原生 JSON Schema 时会退回 ToolStrategy；如果模型连工具调用也不支持，实际错误来自模型绑定/供应商请求，不能把它记录为“schema 缺字段”或“模型拒绝”。当前 `ChatOpenAI` 使用的 `OPENAI_MODEL`、`OPENAI_BASE_URL` 由环境配置提供，未在本次研究中调用，因此具体供应商能力仍待用户手动验证。

## 适合本项目下一步的验证设计

以下只是给学习者的实验顺序，不是本次代写实现：

1. 先选一个小 schema（例如 `category` 字符串和 `confidence` 0～1 数字），确认当前环境是否直接可导入所需 schema 库；本项目当前没有顶层 `zod` 依赖，不能把文档里的 `import { z } from "zod"` 当作已安装事实。
2. 在同一个 `thread_id` 上做一次正常 `invoke`，打印 `result.structuredResponse`，同时查看 `result.messages`，比较结构化对象与普通消息的关系。
3. 用工具策略的 `handleError: false` 观察一次缺字段/类型错误，记录 `StructuredOutputParsingError`；若使用默认策略，记录模型收到的错误 `ToolMessage` 和是否重试成功。
4. 再用 `getState` 与重启后的查询确认 `structuredResponse` 的非持久化边界；不要只凭一次 `invoke` 结果推断 SQLite 已保存该对象。

## 验证与局限

- AI 执行：读取官方文档页面、当前安装包声明/实现和项目源码；未调用真实模型，未产生付费请求。
- AI 执行结果：确认版本、`responseFormat` 重载、策略自动选择、`structuredResponse` 返回位置、校验异常类和 `UntrackedValue` 不 checkpoint 的实现依据。另用 `FakeToolCallingModel` + `MemorySaver` 做了本地合成检查：`invoke` 返回值包含 `{ structuredResponse: { category: "x" } }`，随后 `agent.graph.getState(...)` 的 `values` 只包含消息数组，没有 `structuredResponse`；这与 `UntrackedValue` 的实现一致。
- 未验证：当前 `OPENAI_MODEL` 对应供应商是否支持原生 schema、真实模型拒绝、真实缺字段修正、HTTP 接口最终响应契约，以及用户重启后的 `getState` 实际输出。这些属于 L07 动手验收，不应在本准备笔记中写成通过。

## 下一步

学习者下一步应先自行定义一个最小 schema 并把它接入 `createAgent.responseFormat`，再按上面的正常与失败顺序验证。优先使用工具策略的显式 `handleError: false` 做可重复的校验失败观察，然后再比较 Provider 策略；这样能先看清 schema 校验边界，再处理供应商能力差异。


## 随 L07 结项补充的勘误

- AgentNode 的 providerStrategy 路径通过 bindTools 传入原生 JSON Schema 选项，然后 invoke 模型并从 AIMessage.content 解析 JSON；它不调用模型的 withStructuredOutput。仅给 FakeToolCallingModel 增加 structuredResponse 属性不能模拟这个路径。此前 AI 在会话中提出的相反建议已纠正。
- 结构化输出不必然在普通回答后再单独调用一次模型；当前 types.d.ts 的这条注释不能当作运行保证。调用次数还受工具循环、校验重试和摘要影响。
- 当前实现的 ToolStrategy/ProviderStrategy 都把 schema 转为 JSON Schema 后由 Validator 校验；不应把它们描述成执行任意 Zod transform/refine。
- 用户已安装 zod 并反馈当前 DeepSeek 兼容接口 providerStrategy 成功；真实 refusal 仍未验证。临时脚本按用户要求不纳入归档或验收。
