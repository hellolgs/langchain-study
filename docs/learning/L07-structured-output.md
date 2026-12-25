# L07：结构化输出、错误校验与策略选择

## 阶段目标与版本

- 状态：学习功能验收通过；真实模型拒绝、供应商能力不足和结构化流仍未验收。
- 前置：[L06 流式输出](L06-streaming.md)。资料依据：[L07 准备核对](L07-00-structured-output-research.md)。
- 版本：langchain 1.6.11、@langchain/core 1.5.3、@langchain/openai 1.8.7、@langchain/langgraph 1.8.1、zod 4.6.7。
- 对应提交：随本文一起提交的快照。通过 `git log -- docs/learning/L07-structured-output.md` 查询。
- 目标：从自由文本转为有 schema 契约的业务对象，并区分解析校验失败、供应商能力与拒绝。

## 学习内容

schema 描述对象的字段、类型和约束。`responseFormat` 配置 Agent 的最终输出契约，不是简单地给原回答附加字段。最终结构化对象位于 `result.structuredResponse`；HTTP 接口返回哪些字段由 Service 决定。

本章先实践 Tool Strategy，再切到 Provider Strategy：

| 项目 | toolStrategy | providerStrategy |
| --- | --- | --- |
| 请求方式 | schema 转为内部提取工具，模型返回调用参数 | 通过供应商原生请求选项传递 JSON Schema |
| 历史特征 | 可出现 ai 工具调用、tool 结果及确认消息 | 正常结构化输出不需要内部 extract 工具消息 |
| 本地处理 | 校验工具参数 | 从 AI 消息内容解析 JSON 并校验 |
| 校验失败 | handleError:false 抛错，true 反馈错误并重新生成 | 终态不符合 schema 时抛结构化解析错误 |

当前 LangChain 实现把 Zod schema 转为 JSON Schema，再用 Validator 校验；这不等于支持任意 Zod 转换或自定义校验函数。`describe()` 只提供描述，不能代替非空、范围等约束。

`structuredResponse` 是本次调用的最终业务结果，不是“处理中的过程”。当前 LangGraph 将它放入 UntrackedValue，不进入 checkpoint；消息历史仍然通过 SQLite 持久化。接口 `getMessageState()` 只映射 `state.values.messages`，其中可能有 human、ai、tool 等类型。

## 实际问题与解决过程

### 1. “加结构化输出后，回复内容反而不对”

用户发现原来的聊天回答变成了空 content、工具 JSON 和 `Returning structured response` 文本。初始 schema 只有 title、category、confidence，没有完整回答字段；Service 又取最后一条消息的文本，所以得到的是框架确认消息。

用户给 schema 增加 answer，把接口改成读取 structuredResponse。曾经只返回 `reply: result.structuredResponse.answer`，最终快照返回完整结构化对象。前端当前契约已变为 title/category/confidence/answer，不再是 `{ reply }`。

### 2. “历史里明明有结构化数据，为什么说不是 structuredResponse？”

用户贴出的历史含 ai 空内容、tool JSON 字符串和 ai 确认文本。工具调用参数不在当前历史接口映射字段中，因此 ai.content 可以为空。工具消息里的 JSON 字符串属于 messages；它和 invoke 最终返回的业务对象是不同字段，不能把消息中的字符串当作最终对象已持久化的证明。

### 3. “几个动手任务都不知道怎么做”

教学先缩小为显式 `toolStrategy(schema, { handleError: false })`，再使用 FakeToolCallingModel 的预设调用制造类型错误。用户贴出的原始终端结果为：

```text
错误类型： StructuredOutputParsingError
错误信息： Failed to parse structured output for tool 'extract-1':
  - Property "confidence" does not match schema.
  - Instance type "string" is invalid. Expected "number"..
```

原因是 confidence 返回字符串，schema 要求数字。随后改为 handleError:true，预设先错误、后正确两次工具调用，用户反馈验证成功。重试是重新生成，不是修改原错误对象；持续返回错误仍可能失败。extract 名称来自内部计数，不宜在生产代码中硬编码。

### 4. “DeepSeek 应该支持原生结构化输出吧？”

AI 先查到官方 JSON Output 使用 `json_object`，指出合法 JSON 与严格 JSON Schema 不同。用户随后在真实业务 Agent 使用 providerStrategy 并反馈正常返回。因此最终采用 providerStrategy；这个证据只适用于当前模型和接口的正常请求，不推断所有 DeepSeek 接口均强制满足全部约束。LangChain 仍会本地解析、校验。

### 5. “Fake 模型加 structuredResponse 还是 undefined”

用户把临时 Fake 模型脚本切成 providerStrategy。AI 起初误以为 Agent 会调用该模型的 withStructuredOutput，并错误建议增加 structuredResponse 属性；用户反馈仍为 undefined 后，AI 复核安装实现并纠正。

实际路径是：Agent 绑定原生 schema 选项 → invoke 模型 → 解析 AIMessage.content。FakeToolCallingModel 的 `_generate()` 返回预设工具调用和回显内容，不会因 structuredResponse 属性自动生成原生 JSON。这种组合不能测试 DeepSeek 能力；Fake 脚本应恢复工具策略来验证工具参数校验，或使用真正模拟原生 JSON 响应的模型。用户最终明确临时 scripts 不纳入本章验收与提交，故本快照不包含该脚本。

### 6. “modelRefusalMiddleware 看不懂”

它检测模型消息中的标准 refusal 内容块，并转成 ModelRefusalError；如果结构化解析错误中保留了这样的 AI 消息，也会检查。它不识别普通 text 中的拒绝句子，不修复 schema，不保证 DeepSeek 一定提供该标记。用户已接入，真实拒绝尚未测试。

## 对应代码片段

以下均为当前 `src/agents/agents.service.ts` 的源码摘录。省略其他方法；需要已有 LlmService、SQLite、摘要和预算配置。

```ts
const schema_1 = z.object({
  title: z.string().describe('这是一个标题'),
  category: z.enum(['解释', '排错', '闲聊']).describe('一个对话类型的枚举'),
  confidence: z.number().max(1).min(0).describe('0-1之间的数字'),
  answer: z.string().describe('给用户开到的完整的回答'),
});
```

四个字段都必填；title/answer 当前允许空字符串。answer 描述中的笔误保留源码原样，并不影响类型。confidence 是模型自报值，不是经评估得到的正确率。

`AgentsService.createAssistantAgent()` 仍使用原模型、SQLite、固定提示和中间件，相关配置为：

```ts
responseFormat: providerStrategy(schema_1),
middleware: [
  messageSummarizationMiddleware(this.llmService.getModel()),
  messageMiddleware,
  modelRefusalMiddleware(),
],
```

业务工具仍为 `tools: []`；接入业务工具及其与原生结构化输出的兼容性属于 L08。

`sendMessageService()` 在 invoke 成功后返回：

```ts
return {
  ...result.structuredResponse,
};
```

当前没有定制解析或拒绝异常到 HTTP 状态码的映射。

## 自己复现与验证

准备该快照的依赖，从项目根目录启动，提供 OPENAI_MODEL、OPENAI_BASE_URL、OPENAI_API_KEY 配置；不复制或提交真实凭据。真实模型请求由读者自行执行，会产生调用成本。

1. `pnpm install` 后运行 `pnpm exec tsc --noEmit --incremental false`。
2. 运行 `pnpm exec eslint src/agents/agents.service.ts src/agents/agents.controller.ts`。
3. 启动 Nest，向 `POST /agents/sendMessage` 提交合成输入 `{"message":"用一句话解释 schema","threadId":"l07-demo-new"}`。
4. 预期 HTTP 返回含 title、category、confidence、answer 的对象，而非 JSON 字符串；category 属于三个枚举，confidence 在 0～1。
5. 用同一 threadId 请求 `POST /agents/getMessageState`，预期得到消息数组，而非顶层 structuredResponse。
6. 若重做失败实验，可单独搭建 FakeToolCallingModel + toolStrategy：让 confidence 返回字符串，handleError:false 应抛 StructuredOutputParsingError；再以 true 配合后续正确预设结果观察重试成功。这是实验方法，不是本快照附带脚本。

| 证据 | 执行者与结果 |
| --- | --- |
| Tool Strategy 正常与历史 | 用户贴出合成输入对应的消息历史；AI 解释内部工具消息 |
| 类型错误 | 用户贴出上述原始终端错误 |
| 重试成功 | 用户手动反馈“没什么问题。我刚验证了一下”；AI 在本地合成模型也观察到成功对象 |
| 真实 providerStrategy 正常 | 用户反馈当前 DeepSeek 接口正常返回；AI 未调用真实模型 |
| 非持久化 | 准备期 AI 用 MemorySaver 本地合成：invoke 有结构化字段，getState 仅 messages；另核对 UntrackedValue 实现 |
| 最终静态检查 | AI 在本快照执行上述 TypeScript 和业务文件 ESLint，均通过 |
| 拒绝识别 | AI 读取中间件实现，确认用户接入；未测试真实 refusal |
| 临时脚本 | 用户要求排除验收；已知其 ESLint 和 provider/Fake 组合边界未作为业务通过证据 |

## 局限、读者自测与下一步

- schema 合法不保证事实正确；confidence 不等于准确率。原生策略成功不证明供应商强制执行每项约束。
- 结构化输出并不必然额外调用一次模型；本章曾沿用过时注释如此解释，现更正为取决于工具循环、重试、摘要等控制流。
- Service 当前输出完整 result 学习日志，应在后续处理日志范围；不记录私人会话和推理文本到分享笔记。
- 流式接口复用结构化 Agent，可能流出 JSON 文本片段；L06 的自然语言流验收不等于结构化流协议已验收。
- 用户已理解输出契约和接口字段的基础关系；拒绝识别独立解释、跨模型迁移和业务独立实现仍待检验。

读者自测：如果前端只需要 answer，应该改变 schema 还是 HTTP 映射？如果模型返回普通 text 拒绝而没有 refusal 块，中间件是否一定抛 ModelRefusalError？

下一步是 L08：先定义一个只读合成订单查询工具，直接 invoke 验证输入和结果，然后才接入 Agent。当前具体任务见 [AGENTS.md 第 6 节](../../AGENTS.md)。
