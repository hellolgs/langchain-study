# L04 准备：依赖安装不等于持久化完成

## 阶段目标与版本

- 前置：[L03](L03-state-and-history.md)。
- 对应代码版本：随本文一起提交的本阶段快照；用 `git log --oneline -- docs/learning/L04-00-sqlite-preparation.md` 查询对应提交。
- 本提交已整合准备笔记；此阶段仅做依赖准备，Agent 仍用 MemorySaver。
- 目标：保存 SQLite checkpointer 依赖、锁文件及 pnpm 构建配置，为后续接入做准备。

## 学习内容与实际提问

用户在完成 L03 后询问能否进入下一章。建议用 SQLite 文件存储学习持久化，方便直接观察重启恢复，不需要另启动数据库服务。

另外，用户要求每个学习进展分别提交。依赖已经安装却未接入 Agent 的状态，应单独标为“准备(L04)”，不能把安装完成记成持久化验收通过。

## 对应配置与解释

来源：该提交 package.json 的依赖条目，源码摘录。

```json
"@langchain/langgraph-checkpoint-sqlite": "^1.1.1"
```

来源：同提交 pnpm-workspace.yaml，原始配置。

```yaml
ignoredBuiltDependencies:
  - '@parcel/watcher'
  - better-sqlite3
```

**这是当时的状态，不是推荐的最终驱动配置。** 它忽略了 better-sqlite3 原生构建。后续 L04 确实出现过绑定不可用问题，最终调整为允许构建；见完成篇。

锁文件记录安装解析结果；仅安装包或获得 TypeScript 类型，不代表底层原生驱动可以打开数据库。

## 验证与限制

首次归档时该快照类型检查和 ESLint 无错误，保留原有启动警告；没有执行本阶段数据库持久化测试。此时应检查“实现仍用 MemorySaver”，而不应期待停止服务后历史仍存在。

不提交实际数据库、日志或凭据。应用从内存切到文件后，原内存状态也不会自动迁移。

下一步：[L04 SQLite 会话持久化](L04-sqlite-persistence.md)，完成驱动、状态接入和重启验证。
