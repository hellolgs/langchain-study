# L02：让同一会话记住前面的内容

## 阶段目标与版本

- 前置：[L01](L01-single-turn.md)。
- 对应代码版本：随本文一起提交的本阶段快照；用 `git log --oneline -- docs/learning/L02-memory-conversations.md` 查询对应提交。
- 问答来自实际学习会话，已作精简转述；笔记经过回顾整理，与本阶段代码放在同一提交。
- 目标：同一线程的请求接续历史，不同线程隔离；先使用内存存储。

## 机制：不是模型自己记住了请求

第二次问“我叫什么”时，需要把前面说过的名字提供给模型。当前 createAgent 底层使用 LangGraph：checkpointer 保存/恢复状态，thread_id 选择哪一条会话，消息列表是状态的一部分。

MemorySaver 和 Agent 在默认单例 Service 中创建并跨请求复用；每次仅提交新消息，不自行重复拼接已存历史。

## 实际问题与解决方案

### Checkpointer 就是 LangGraph 的 MemorySaver 吗？

Checkpointer 是机制与接口约定，MemorySaver 是其内存实现。以后换数据库实现，仍使用 checkpointer 这个配置入口。

### 加了 thread_id，为什么编译仍失败？

原先把 configurable 和 messages 放进同一个对象，混淆了状态输入与运行配置。类型检查报 TS2353：状态输入不接受 configurable。将配置移到 invoke 的第二个参数后，检查通过。

### thread 是不是操作系统线程？invoke 是不是一次模型对话？

thread 是逻辑会话线程，不代表创建进程。invoke 执行 Agent 工作流，可能恢复状态、调用模型、调用工具、更新状态；当前无工具，所以看起来像发起一次对话。thread_id 不提供用户身份认证或授权。

## 对应代码与解释

来源：该提交 `src/agents/agents.service.ts`，以下为源码摘录。

```ts
private readonly checkpointer: MemorySaver;
constructor(private readonly llmService: LlmService) {
  this.checkpointer = new MemorySaver();
  this.agent = this.createAssistantAgent();
}
```

createAgent 的配置增加 `checkpointer: this.checkpointer`。先创建存储实例，再创建 Agent，避免使用尚未初始化的属性。

第二个参数的职责用如下教学简化片段说明；与源码行为一致，但合并了 threadConfig 变量：

```ts
await this.agent.invoke(
  { messages: [{ role: 'user', content: dto.message }] },
  { configurable: { thread_id: dto.threadId } },
);
```

messages 回答“本轮说了什么”，configurable.thread_id 回答“本次执行属于哪个线程”。DTO 同时要求 message 和 threadId 为非空字符串。

## 自己复现与验证

| 操作 | 预期 |
| --- | --- |
| threadId=A，先说“我叫小明”，再问“我叫什么” | 利用前文回答 |
| threadId=B，直接问名字 | 不能从 A 获得名字 |
| 停止服务并重启，再用 A 询问 | 内存记录已丢失 |

用户在收到上述验证要求后反馈“验证过了”。修正参数位置后，AI 类型检查通过；首次归档隔离阶段快照的类型和 ESLint 无错误，保留原有启动警告。AI 未独立执行真实模型的整组请求。

## 局限、读者自测与下一步

内存不会跨进程共享；历史会持续增长；同线程并发和用户会话归属尚未处理。先明确这些边界，不在本章一次实现全部工程功能。

自测：如果每个请求都新建 MemorySaver 会怎样？为什么不能在启用 checkpointer 后又重复提交整份历史？

下一步：[L03 读取状态与会话历史](L03-state-and-history.md)。
