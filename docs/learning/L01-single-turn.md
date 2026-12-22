# L01：实现基础 LLM 单轮对话

## 阶段目标与版本

- 前置：[项目初始化](L00-project-setup.md)。
- 对应代码版本：随本文一起提交的本阶段快照；用 `git log --oneline -- docs/learning/L01-single-turn.md` 查询对应提交。
- 笔记按学习记录回顾整理，示例依据本阶段源码，并与代码放在同一提交。
- 目标：通过 HTTP 接收消息，使用模型与固定提示词生成回复。

## 本阶段学了什么

调用链为：Controller 接收请求 → DTO 校验 → AgentsService 执行 Agent → LlmService 提供 ChatOpenAI → 返回 reply。

模型 Service 从配置读取模型名、API Key 与 baseURL，设置请求超时和重试。AgentsService 用 createAgent 组合模型、系统提示词与工具。工具列表当前为空，因此该阶段主要表现为基础问答。

## 实际问题：这是否只是基础 LLM 对话服务？

用户判断当前项目只实现了基础对话，希望先确认，而不是直接新增功能。

结论成立：当时每次只提交一条用户消息，没有历史存储或会话定位，也没有工具调用、知识库检索或其他业务工作流。使用 createAgent 这个 API，并不意味着应用已经具备任务执行能力。

解决方式是先明确功能边界，把基础调用链作为 L01，再逐步增加多轮状态，而不是一开始就引入多 Agent 或复杂编排。

## 对应代码与解释

来源：该提交的 `src/agents/agents.service.ts`，源码摘录。

```ts
private createAssistantAgent() {
  return createAgent({
    model: this.llmService.getModel(),
    systemPrompt: _SysMessage,
    tools: [],
  });
}
```

固定系统提示词约束回复语言和风格。工具为空时，模型不能经由应用工具访问业务数据或执行操作。

本轮消息与响应的教学缩略示意如下；省略依赖注入与日志，不是完整方法：

```ts
const result = await this.agent.invoke({
  messages: [{ role: 'user', content: dto.message }],
});
return { reply: result.messages.at(-1)?.text ?? '' };
```

返回值是 Agent 执行结果，messages 的最后一条通常是本轮助手回复。此阶段每次输入只有当前一句，不会自动恢复前一请求的内容。

接口为 `POST /agents/sendMessage`；本阶段请求只包含 message，没有 threadId。必填字符串校验由 DTO 和全局 ValidationPipe 配合执行。

## 自己复现与验证

在具备可用模型配置后发送请求：

```json
{ "message": "你好，请介绍一下你自己" }
```

预期获得包含 reply 的响应。再分别提交“我叫小明”和“我叫什么”，此阶段不应依赖应用跨请求记忆。

首次归档的阶段快照通过类型检查与 ESLint（保留原有启动 Promise 警告）。最初项目能力判断基于源码；本次未重新发起真实模型请求。模型配置、网络、供应商兼容性仍需读者本地验证。

## 局限与下一步

固定提示词不能代替会话记忆；模型重试也不能代替业务错误处理。默认测试只覆盖根路由，不是模型对话的回归测试。

下一步：[L02 内存多轮会话](L02-memory-conversations.md)，理解 State、Checkpointer 与 thread_id。
