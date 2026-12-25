# L08：工具与 Agent 循环

## 阶段目标与版本

- 章节与状态：L08，功能验收通过。
- 前置： [L07 结构化输出](L07-structured-output.md)。
- 对应代码版本：随本文一起提交的快照；本项目使用 `langchain ^1.6.11`、`@langchain/core ^1.5.3` 和 `zod ^4.6.7`。
- 新增能力：从只有最终结构化输出的 Agent，扩展为能够发现并执行一个业务查询工具，再根据工具结果继续生成最终回答。

## 学习内容

L07 的 `responseFormat` 描述最终回答的业务结构；L08 的工具 schema 描述模型调用工具时必须提供的输入。二者都使用 Zod，但职责不同。

`tool()` 接收执行函数和工具元数据。`name` 和 `description` 帮助模型选择工具，`schema` 校验模型生成的参数，执行函数运行在应用进程中。模型只能提出工具调用，不能直接执行 TypeScript 函数。

一次 Agent `invoke` 可能经过多步循环：模型提出 `tool_call`，工具节点执行并生成 `ToolMessage`，模型读取结果后继续调用工具或生成最终回答。工具调用 ID 用于把 AI 消息中的请求和对应的工具结果关联起来。

## 实际问题与解决过程

### “第 3 步应该写在哪里？”

用户已经创建工具文件并写好输入 schema，但执行函数仍是 `() => {}`。原因是把“定义工具”和“执行查询逻辑”混在了一步中。解决方式是在 `tool()` 的第一个参数中接收 `{ orderId }`，查询合成订单数据，分别返回已知订单结果或 `found: false` 的未找到结果。工具直接调用放在单独的临时脚本中，避免导入工具文件时自动执行测试。

### `DEMO-002` 的状态值不符合约定

首次实现把 `DEMO-002` 写成“未发货”。根据本章约定应为“待付款”，用户修正后重新验证。这个问题不是 TypeScript 错误，而是合成业务数据与验收约定不一致，必须通过行为结果检查发现。

### 为什么 `ToolMessage` 中看不到 `status`？

当前 `getMessageState()` 只返回 `type`、`content` 和可选的 `reasoning_content`，因此接口响应会丢弃 `status`、`name` 和 `tool_call_id`。原始 Agent 结果中仍能看到 `name` 和 `tool_call_id`。本阶段用原始 `[ result ]` 日志检查工具轨迹，不把历史查询接口的简化结果当成完整消息对象。

## 对应代码片段

以下是 `src/agents/tools/order-status.tool.ts` 的源码摘录，省略合成数组的完整声明：

```ts
const get_order_status = tool(
  ({ orderId }) => {
    const orderIndex = orderList.findIndex(
      (item) => item.orderId === orderId,
    );

    if (orderIndex !== -1) {
      return orderList[orderIndex];
    }

    return {
      orderId,
      found: false,
      message: `未找到订单${orderId}`,
    };
  },
  {
    name: 'get_order_status',
    description: '通过订单ID，查询对应订单的状态',
    schema: z.object({
      orderId: z.string().trim().min(1).describe('订单ID'),
    }),
  },
);
```

在 `src/agents/agents.service.ts` 中，工具通过以下配置交给 Agent：

```ts
tools: [get_order_status],
```

这只让工具对模型可见；工具是否被调用仍由模型根据用户请求决定。

## 自己复现与验证

### 工具直接调用

用户使用临时脚本调用：

```ts
await get_order_status.invoke({ orderId: 'DEMO-001' });
await get_order_status.invoke({ orderId: 'DEMO-002' });
await get_order_status.invoke({ orderId: 'UNKNOWN-001' });
```

用户确认已知订单分别返回“已发货”和“待付款”，未知订单返回 `found: false`。数字 `orderId` 通过运行时 schema 校验被拒绝；临时脚本中为测试非法输入使用了类型断言，以绕过 TypeScript 的静态类型限制。

### Agent 正常闭环

用户通过 `POST /agents/sendMessage` 发送“请查询订单 DEMO-001 的状态”，再通过 `POST /agents/getMessageState` 查询同一线程。用户观察到最终结构化结果包含标题、分类、置信度和回答；消息历史中出现 AI 工具调用、工具结果、后续 AI 调用和最终 JSON。

原始消息中的关联方式是：

```text
AIMessage.tool_calls[0].id === ToolMessage.tool_call_id
```

用户还使用全新线程查询 `UNKNOWN-001`，确认工具返回 `found: false`，最终回答明确说明未找到订单。一次早期请求出现了两次不同 ID 的工具调用；用全新线程复测后只调用一次，因此没有把偶发的混合日志误判为固定重复执行。

### 工具失败

用户临时为 `DEMO-ERROR` 增加抛错分支，发送查询请求并记录完整 `result`。Agent 先后用三个不同的调用 ID 调用同一个工具；三个 `ToolMessage` 都带有对应的 `tool_call_id`，内容为：

```text
Error: 工具执行失败
Please fix your mistakes.
```

之后模型停止调用并生成 `category: "排错"` 的结构化回答。该结果说明当前默认工具错误处理会把异常反馈给模型，模型可能自行重试；三次不是框架保证的固定上限。用户随后将抛错分支注释保留，避免影响正常合成数据查询。

### AI 执行检查

AI 读取了最新工具和 Agent 源码，并运行：

```bash
pnpm exec tsc --noEmit --incremental false
```

命令无输出且退出码为 `0`。AI 没有再次调用真实模型；正常闭环、未知订单和失败轨迹的真实供应商证据来自用户手动验证及其提供的原始结果。

## 局限、读者自测与下一步

- 工具仍使用内存中的合成订单数据，不访问数据库或外部服务。
- 当前没有工具授权、用户归属校验、工具调用次数限制、错误分类或敏感信息脱敏策略。
- `getMessageState` 是面向当前学习接口的简化序列化，不返回完整 `tool_calls`、工具名称、调用 ID 和工具状态。
- 模型在工具失败后可能重复调用；当前工具是只读的，生产工具还需要幂等、重试和副作用控制。
- 最终回答中对失败原因的自然语言解释可能是模型推测，不能替代工具返回的确定性错误信息。

读者自测：

1. 为什么 `ToolMessage.tool_call_id` 必须匹配 `AIMessage.tool_calls[].id`？如果没有这个关联，会影响什么？
2. `UNKNOWN-001` 的 `found: false` 和 `DEMO-ERROR` 抛出异常分别属于哪一层的失败？

下一步进入 L09，先用最小 `contextSchema` 和一次 `invoke` 的 `context` 区分持久化 state 与调用级 runtime context。
