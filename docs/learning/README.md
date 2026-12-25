# 跟着提交学习 LangChain

每个阶段提交同时包含该阶段代码和对应学习笔记。笔记按真实学习记录回顾整理，说明目标、提问、原因、解决方案、代码、验证及局限；不把回顾整理时间伪装成原始编写时间。

完整规划见 [学习路线](../LANGCHAIN_LEARNING_ROADMAP.md)，实际进度见 [AGENTS.md](../../AGENTS.md)。

## 本快照包含的学习阶段

| 阶段笔记 | 对应提交 | 状态 |
| --- | --- | --- |
| [项目初始化](L00-project-setup.md) | `26e2c4e` | 基础工程 |
| [L01 基础单轮对话](L01-single-turn.md) | `54286b4` | 已实现 |
| [L02 内存多轮会话](L02-memory-conversations.md) | `79db726` | 功能验证通过 |
| [L03 历史查询与类型问题](L03-state-and-history.md) | `b7473d2` | 功能验证通过 |
| [L04 SQLite 依赖准备](L04-00-sqlite-preparation.md) | `9d85730` | 仅准备，不是本章完成 |
| [学习档案与提交约定](workflow-learning-journal.md) | `80849ba` | 学习支持文档 |
| [L04 SQLite 会话持久化](L04-sqlite-persistence.md) | `fc9e6f8` | 功能验证通过 |
| [L05 上下文观察、裁剪、摘要与预算](L05-context-management.md) | 随本文一起提交的快照 | 学习功能验收通过；裁剪实验当前暂停 |
| [L06 流式输出](L06-streaming.md) | 随本文一起提交的快照 | 功能验收通过；已覆盖 updates、messages、普通 HTTP 流、SSE、错误和断连 |
| [L07 结构化输出资料核对](L07-00-structured-output-research.md) | 随本章完成快照提交 | 准备期核对，含最终勘误 |
| [L07 结构化输出](L07-structured-output.md) | 随本文一起提交的快照 | 学习功能验收通过；真实拒绝未验证 |
| [L08 工具与 Agent 循环](L08-tools-and-agent-loop.md) | 随本文一起提交的快照 | 功能验收通过；已覆盖直接调用、Agent 闭环、调用 ID、未找到和工具失败 |

当前下一步：L09，先用最小 `contextSchema` 和一次 `invoke` 的 `context` 区分持久化 state 与调用级 runtime context。L08 的真实供应商工具轨迹依据用户反馈；AI 静态检查单独记录，不据此认定独立迁移已熟练。

## 怎样查看代码与笔记

查看当前阶段及其差异：

```sh
git show --stat HEAD
git show HEAD:src/main.ts
git log --reverse --oneline -- docs/learning/
```

根据索引中的提交，可用 `git show 提交:文件路径` 阅读源码，用 `git diff 前一提交 当前提交 -- src/` 对比变化。运行旧快照时可使用单独目录的 worktree，不直接覆盖当前正在学习的代码。

运行前安装该快照依赖，并准备匹配版本的 Node 与 pnpm。模型阶段自行提供 OPENAI_API_KEY，按供应商配置 OPENAI_MODEL、OPENAI_BASE_URL；真实请求可能产生费用。SQLite 阶段还需要可运行的原生驱动和 data 父目录。凭据和实际会话数据库不提交。

## 历史整理与验证依据

用户明确要求将笔记融入对应阶段，因此学习历史经过重新整理；整理前历史保存在本地备份分支。各阶段业务代码与原阶段快照相同，文档在回顾后分配到对应提交。

本快照只链接已经存在的笔记，后续章节在后续提交中出现。笔记中的用户测试、AI 静态检查及历史验证分别记录；重排历史不等于重新调用模型验证全部场景。

模板见 [TEMPLATE.md](TEMPLATE.md)。新提交记录“随本文一起提交的快照”，提交后可通过 `git log -- 笔记路径` 查出哈希，避免在提交中引用自身哈希。
