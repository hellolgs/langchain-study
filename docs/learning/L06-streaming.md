# L06：流式输出

## 阶段目标与版本

- 章节与状态：L06 流式输出，功能验收通过。
- 前置知识与前一篇笔记：[L05 上下文观察、裁剪、摘要与预算](L05-context-management.md)。
- 对应代码版本：随本文一起提交的快照；提交后通过 `git log --oneline -- docs/learning/L06-streaming.md` 查找实际提交。
- 核对版本：`langchain 1.6.11`、`@langchain/core 1.5.3`、`@nestjs/common 11.2.12`。
- 本阶段新增能力：观察 LangGraph Agent 的状态更新和模型消息片段，并把消息流转换为普通 HTTP 分块响应和 NestJS SSE；验证正常完成、模型失败和客户端断连。

## 学习内容

本阶段先区分了 Agent 执行流和 HTTP 传输流。

`streamMode: 'updates'` 返回节点完成后的状态更新。当前项目观察到的顶层 key 包括自定义中间件的 `before_model`、摘要中间件的 `before_model` 和 `model_request`。它用于观察工作流状态，不是逐 token 文本。

`streamMode: 'messages'` 返回一个二元组：

```text
[messageChunk, metadata]
```

`messageChunk` 是模型消息片段，`metadata.langgraph_node` 可以帮助识别来源。当前项目使用：

```ts
metadata.langgraph_node === 'model_request' &&
messageChunk.type === 'ai' &&
typeof messageChunk.content === 'string'
```

筛选面向用户的文本片段，再按顺序合并或传给传输层。摘要模型等内部调用不能默认直接展示给用户。

普通 HTTP 流和 SSE 也被分开验证：

- 普通 HTTP 流使用 `response.write()` 发送文本片段，最后使用 `response.end()`。
- SSE 使用 NestJS 的 `@Sse` 和 RxJS `Observable<MessageEvent>`，每个片段通过 `subscriber.next()` 发送，正常完成时发送 `done` 事件并调用 `complete()`。
- HTTP 流是传输方式；SSE 还规定了事件名称和 `data` 格式。SDK 支持 `stream` 不代表 Controller 已经向客户端持续推送。

## 实际问题与解决过程

### 1. `streamMode` 应该放在哪里？

最初把 `streamMode` 放进了 `configurable`。原因是混淆了 LangGraph 的线程配置和 Agent 流选项。修正后：

```ts
{
  configurable: {
    thread_id: dto.threadId,
  },
  streamMode: 'updates',
}
```

`thread_id` 用于定位持久化会话，`streamMode` 控制流事件投影。

### 2. 为什么 `messages` 流出现 `key 0`、`key 1`？

用户观察到 `key 1` 和 `type undefined`。原因是把二元组当成对象调用了 `Object.entries(chunk)`。数组被拆成：

```text
['0', messageChunk]
['1', metadata]
```

因此 `key 0` 是消息片段，`key 1` 是 metadata。正确解析是：

```ts
const [messageChunk, metadata] = chunk;
```

### 3. metadata 从哪里来？

metadata 是 LangGraph 在 `streamMode: 'messages'` 中随消息片段返回的第二个元素，不需要从消息内容中自己提取。实际观察到的字段包括：

```text
thread_id
langgraph_step
langgraph_node
langgraph_triggers
langgraph_path
ls_provider
ls_model_name
versions
```

其中当前项目用 `langgraph_node === 'model_request'` 区分对话模型节点。

### 4. 为什么先使用自定义 SSE 格式，而不是 OpenAI 兼容格式？

本阶段先使用简单事件：

```text
event: token
data: {"content":"数据库"}
```

以及：

```text
event: done
data: {}
```

这样可以先理解 Agent 片段、事件生命周期和传输层。OpenAI Chat Completions 兼容格式需要额外遵守 `choices[0].delta.content`、`finish_reason`、模型信息和 `[DONE]` 等协议；如果目标是接入已有 OpenAI 客户端，可以另设兼容端点。当前自定义格式的 Apifox 合并 JSONPath 是 `$.content`。

### 5. 为什么 Apifox 分条显示而不是自动合并？

当前每个 token 事件的数据根对象是：

```json
{"content":"文本片段"}
```

所以 Apifox 自定义 JSONPath 使用：

```text
$.content
```

`done` 事件是 `{}`，没有 `content`，只表示结束。

### 6. Ctrl+C 后为什么出现数据库连接错误？

一次测试中 `Ctrl+C` 发生在运行 Nest 的终端，触发了 `onModuleDestroy()` 并关闭 SQLite；在途 Agent 仍尝试写 checkpoint，于是出现 `The database connection is not open`。之后改为只在运行 curl 的终端中中断，确认客户端断连会触发取消，服务仍能处理新请求。

## 对应代码片段

以下为本次快照的源码节选，适用于 LangChain 1.6.11 与 NestJS 11.2.12。

### Agent 消息流

来源：`src/agents/agents.service.ts` 的 `observeMessagesServiceHttp` 和 `observeMessagesServiceSse`。

```ts
return this.agent.stream(
  {
    messages: [{ role: 'user', content: dto.message }],
  },
  {
    configurable: {
      thread_id: dto.threadId,
    },
    streamMode: 'messages',
    signal,
  },
);
```

`signal` 只在需要取消的 HTTP/SSE 传输路径传入；普通观察接口保持无取消信号，便于学习事件结构。

### 普通 HTTP 流

来源：`src/agents/agents.controller.ts` 的 `sendMessagesStreamHttp`。

```ts
for await (const chunk of result) {
  const [messageChunk, metadata] = chunk;

  if (
    metadata.langgraph_node === 'model_request' &&
    messageChunk.type === 'ai' &&
    typeof messageChunk.content === 'string'
  ) {
    response.write(messageChunk.content);
  }
}

response.end();
```

异常路径会结束响应；客户端断连时通过 `AbortController` 把取消信号传给 Agent。它是普通文本流，不是 SSE。

### SSE 事件

来源：`src/agents/agents.controller.ts` 的 `sendMessageStreamSse`。

```ts
subscriber.next({
  type: 'token',
  data: {
    content: messageChunk.content,
  },
});
```

正常完成：

```ts
subscriber.next({
  type: 'done',
  data: {},
});
subscriber.complete();
```

Observable teardown：

```ts
return () => {
  stopped = true;
  abortController.abort();
};
```

teardown 在客户端取消订阅时执行，避免 Agent 流继续消费。发送 token 和 done 前还检查 `stopped` 或 `subscriber.closed`。

## 自己复现与验证

启动前提：从项目根目录启动 Nest，准备项目已有的模型配置；真实模型调用可能产生费用。以下 threadId 和消息是合成学习数据。

### A. updates 观察

调用 `POST /agents/stream/updates`，使用新的 threadId。用户观察到短消息执行中有中间件 `before_model` 更新，后续 `model_request` 更新包含 AI 回复；长线程对比用于观察摘要相关状态变化。短线程最终状态完整。

### B. messages 片段

调用 `POST /agents/stream/messages`。用户观察到文本按片段逐步输出，并从 metadata 中确认 `langgraph_node: 'model_request'`。完整消费后查询 `POST /agents/getMessageState`，同一线程只新增一轮 human 和一条完整 ai 消息。

### C. 普通 HTTP 流

调用 `POST /agents/stream/http`，使用：

```sh
curl -N \
  -X POST http://localhost:9527/agents/stream/http \
  -H 'Content-Type: application/json' \
  -d '{"threadId":"l06-http-debug-01","message":"请详细解释数据库索引，并分段回答"}'
```

用户反馈 `curl -N` 能逐段看到内容。Apifox 普通请求面板一次性显示，判定为客户端展示缓冲；不能据此否定服务端分块发送。

### D. SSE

调用 `POST /agents/stream/sse`，使用 `curl -N` 观察多条 `token` 事件和最后的 `done` 事件。用户反馈 SSE 接口已经走通，并确认 Apifox 分条显示的 token 数据为 `{"content":"..." }`；自动合并使用 `$.content`。

### E. 错误与客户端断连

用户验证了普通 HTTP 流的失败路径不会持续挂起；客户端断连后，取消的 thread 没有 AI 回复，只有 human 提问，新请求不受影响。SSE 代码也加入了 Observable teardown、AbortSignal 和取消后的事件保护。

### AI 检查

AI 检查最新源码并运行：

```sh
pnpm exec tsc --noEmit --incremental false
pnpm exec eslint src/agents/agents.controller.ts src/agents/agents.service.ts
```

两项静态检查通过。AI 另使用本地假流和 HTTP 客户端断连测试复现并定位了断连后继续写入的问题，确认加入退出和 teardown 后不再向已关闭响应写入；该检查没有调用真实模型，也没有替代用户的真实模型验证。

## 局限、读者自测与下一步

本阶段仍有这些边界：

- SSE 事件协议是本项目自定义的 `token/done/error`，没有实现 OpenAI Chat Completions 兼容端点。
- 当前接口没有重连、事件 ID、断点恢复或历史片段补发；客户端断连后，已取消执行不会自动续传。
- 错误处理仍是学习用实现；服务端不应把原始错误字符串直接发给客户端。
- 普通 HTTP 流和 SSE 的 Controller 逻辑有重复，后续可抽取共享的消息片段筛选和取消策略。
- `thread_id` 仍不是用户授权凭证，同线程并发和 SQLite 生产并发边界未解决。
- 当前只处理字符串内容块；多模态内容块、工具调用片段和子 Agent 进度留到后续章节。

读者自测：

1. 为什么 `updates` 不能直接按顺序拼接成用户回答？
2. 如果把 SSE 数据改为 `{ data: { content: '片段' } }`，Apifox JSONPath 应该改成什么？
3. 为什么普通 HTTP 流可以使用 `response.write()`，而 SSE 使用 `subscriber.next()`？
4. 客户端断连后为什么需要同时停止 Observable 和传给 Agent 的 `AbortSignal`？

下一步是 L07 结构化输出：先使用当前版本支持的 schema/responseFormat 定义一个业务对象，验证正常结果和校验失败边界。
