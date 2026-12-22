# L03：查询历史，并解决类型与空状态问题

## 阶段目标与版本

- 前置：[L02](L02-memory-conversations.md)。
- 对应代码版本：随本文一起提交的本阶段快照；用 `git log --oneline -- docs/learning/L03-state-and-history.md` 查询对应提交。
- 笔记按实际问答回顾整理，已随本阶段代码提交；不要求读者经历同样次数的修改。
- 目标：根据 threadId 读取已有状态，将消息按顺序返回，不产生新模型回复。

## 本阶段的完整数据路径

`POST /agents/getMessageState` → Body DTO 校验 → `agent.graph.getState` → 状态快照的 values.messages → 统一消息数组。

getState 读取状态快照，消息只是其中一部分。系统提示词可能是在调用模型时加入，不一定作为历史消息保存；检查点也不一定与问答轮次一一对应。

## 实际提问、原因与解决过程

### 文档写 graph.getState，graph 从哪里来？

手工使用 LangGraph 时，通常由 StateGraph.compile 得到已编译图。本项目使用 createAgent，内部已经构建图。安装的 LangChain 1.6.11 公开入口是 `this.agent.graph.getState`，无须另建图。

当时类型声明将 agent.getState 直接方法标为内部接口并返回 never，所以不能照搬旧版示例或靠断言绕开。升级后重新核对版本。

### 接口编译错误，为什么 @Body 不行？

Body 是装饰器工厂，需要 `@Body()`。原写法触发 TS1239/TS1271。另一个问题是直接 return Promise 的 try/catch 无法捕获后续异步拒绝；在本方法处理失败时需要等待它完成。

### 整个状态返回那么多字段，该看哪些？

当前先看 values.messages、thread_id 和 checkpoint_id。前者是消息，后两者分别定位会话和状态检查点。metadata.step 不是问答轮数，createdAt 不是每条消息的发送时间。

### 用户数组与 AI 数组分开，可以吗？

可以表示分类结果，但会丢失全局顺序，且不能保证两个数组能按下标配成问答。选择统一数组，每条保存 type 和 content。原 filter 回调还漏了 return，导致结果为空。

### JSON 里只有 ai，没有 human，怎么判断角色？

HTTP 中看到的是 LangChain 的序列化表示。constructor、类路径 id、kwargs 与消息实例的属性不是同一层。Service 中原始 BaseMessage 可以直接读取 type 和 content：human 表示用户，ai 表示助手；不能通过消息 UUID 是否含 HumanMessage 来判断。

### 能返回模型提供的推理文本吗？

这次使用的供应商将它放在消息对象的 additional_kwargs.reasoning_content。它是可选扩展，不保证所有模型都提供；先判断是字符串再返回。getState 只能取出已保存的内容，不能补出模型没有返回的推理，token 数量也不是推理文本。

### 为什么能运行，还出现 Unsafe return / Unsafe member access？

安装版本将 StateSnapshot.values 声明为 any，导致 messages、map、item 全部失去类型。仅在 `state.values.messages` 之后断言 BaseMessage[] 太晚，因为读取 messages 时已经从 any 上取属性。

解决过程：先明确 values 的结构，再读取消息，让 map 自动推导元素类型。类型断言不会验证真实数据，这一局部断言依赖应用对当前默认消息状态的了解。

### 为什么判字符串或 JSON.stringify(state.values) === '{}' 不合适？

未知线程通常返回 values={}。本接口只关心 messages 是否存在，不应将状态字符串化判空。`messages?.map` 缺失时返回 undefined，不等于空列表；应明确返回 `[]`。字符串判断实际应放在 reasoning_content 上。

## 对应代码与解释

来源：该提交 `src/agents/agents.service.ts`，源码摘录，省略外围 try/catch。

```ts
interface MessageValue {
  messages?: BaseMessage[];
}
```

```ts
const state = (await this.agent.graph.getState({
  configurable: {
    thread_id: dto.threadId,
  },
})) as {
  values: MessageValue;
};
if (!state.values?.messages) {
  return [];
} else {
  return state.values.messages.map((item) => {
    return {
      type: item.type,
      content: item.content,
      reasoning_content:
        item.type === 'ai' &&
        typeof item.additional_kwargs.reasoning_content === 'string'
          ? item.additional_kwargs.reasoning_content
          : undefined,
    };
  });
}
```

片段中的 BaseMessage 来自 `@langchain/core/messages`。注意：content 也可能是内容块，不宜一概断言为 string。reasoning_content 为 undefined 时，普通 JSON 对象序列化不会输出该键。

此类型方案适用于已知图状态；若接受结构不确定的外部数据，应先接收为 unknown，并通过数组/消息实例等运行时检查收窄，不能把类型断言当校验。

## 自己复现与验证

请求示例：

```json
{ "threadId": "study-history-A" }
```

| 操作 | 预期 |
| --- | --- |
| 同一会话完成两轮问答后查询 | 当前无工具正常场景共四条消息，按对话顺序排列 |
| 换另一个会话 | 不返回前一会话的消息 |
| 查询不存在的会话 | 返回 `[]` |
| 连续查询已有会话 | 不新增消息，不生成回复 |
| AI 有/无字符串推理字段 | 有则返回，无则省略，不影响正常消息 |

前四项用户反馈均无问题，并展示过 human/ai 的统一数组。后续用户自行修正类型、空数组和推理字段；最终源码的类型和 ESLint 检查通过。AI 未重新发起真实模型请求复测全部边界，不能将静态通过等同于完整接口测试。

## 已知问题与下一步

catch 当前仍返回普通字符串，可能以正常 HTTP 状态掩盖失败，JSON.stringify(Error) 也可能只得到 `{}`。这是待改进错误处理，不是推荐的最终设计。不要原样把完整内部状态暴露给客户端。

读者自测：类型断言与运行时校验分别做什么？可选链与空值默认值有什么区别？

下一步：[L04 SQLite 依赖准备](L04-00-sqlite-preparation.md)，随后是 [SQLite 持久化](L04-sqlite-persistence.md)。
