# L04：服务重启后恢复会话

## 阶段与阅读前提

- 前置：L03，已经能按 threadId 读取消息历史。
- 状态：功能验收通过；独立解释与组件迁移熟练度仍待确认。
- 对应代码版本：随本文一起提交的 L04 完成快照；用 `git log --oneline -- docs/learning/L04-sqlite-persistence.md` 查询。
- 笔记按档案回顾整理，并随本阶段实现提交。前面的 L04 依赖准备不是本章完成。
- 问答与原验证来源：现有 AGENTS.md 的“L04 完成”记录，以下为整理转述，不冒充逐字聊天记录。本次补写笔记不等于重新执行了其中全部实验。

## 本章解决什么问题

MemorySaver 将状态放在进程内存中，服务退出后状态消失。本章使用 SQLite checkpointer 保存 Agent 状态，服务重新启动后，使用相同数据库文件和 thread_id 读取并继续执行。

SQLite 保存的是检查点等执行数据，不仅是历史接口输出的角色和文本。已有的消息提交和历史查询接口可以复用，无须自己增加一套历史拼接逻辑。

## 学习中遇到的问题与解决过程

| 问题（依据档案转述） | 原因 | 解决方案与理解 |
| --- | --- | --- |
| 为什么给 fromConnString 加 new 后报错？ | 混淆构造函数与静态工厂方法 | fromConnString 是类上的工厂方法，直接调用取得实例；属性类型同步改为 SqliteSaver |
| 依赖安装完成，为什么仍提示找不到绑定文件？ | better-sqlite3 依赖原生模块，pnpm 之前忽略了构建 | 允许该依赖构建，并按安装版本检查实际驱动可用性；安装包与驱动能运行是两件事 |
| db.close 为什么被 ESLint 认为类型不安全？ | 当时缺少 better-sqlite3 的类型声明 | 安装对应开发类型依赖，再运行 CLI 检查；编辑器仍显示旧诊断时重启 ESLint 服务 |
| Ctrl+C 为什么与 onModuleDestroy 有关？ | 框架需要监听退出信号，才能执行相应生命周期钩子 | 启用 enableShutdownHooks；受控的 app.close 也可触发关闭流程。强制终止进程不能保证钩子执行 |
| thread_id 和数据库路径分别负责什么？ | 将“数据库存放位置”与“会话定位”混在一起 | 数据库路径选择存储，thread_id 在该存储中定位会话；路径变化可能打开另一个数据库 |

## 对应代码与解释

以下为本章源码摘录，保留项目实际命名；是阅读用片段，不是完整可独立运行的 Service。

### 先创建数据库 checkpointer，再创建 Agent

来源：`src/agents/agents.service.ts` 的构造函数。

```ts
private readonly checkpointer: SqliteSaver;
constructor(private readonly llmService: LlmService) {
  const dbPath = resolve(process.cwd(), 'data', 'langgraph.sqlite');
  this.checkpointer = SqliteSaver.fromConnString(dbPath);
  this.agent = this.createAssistantAgent();
}
```

createAssistantAgent 继续将该实例传给 createAgent 的 checkpointer。每轮调用中的 configurable.thread_id 保持不变。

该路径依赖 process.cwd()。本地从项目根目录启动，并预先确保 data 父目录存在。当前源码尚未负责创建父目录；克隆项目后可在根目录运行 `mkdir -p data`。使用 `:memory:` 只会创建内存数据库，不满足跨重启目标。

### 释放连接

来源：`src/agents/agents.service.ts` 的关闭方法。

```ts
onModuleDestroy() {
  // 关闭数据库连接
  console.log('[ 销毁当前server ]');
  this.checkpointer.db.close();
}
```

类实现 OnModuleDestroy；`src/main.ts` 调用 `app.enableShutdownHooks()`。原启动文件注释中的 app.clone 是笔误，正确方法名称是 app.close；本次文档任务保留业务源码原状。

### 允许原生依赖构建

来源：`pnpm-workspace.yaml`。

```yaml
ignoredBuiltDependencies:
  - '@parcel/watcher'

onlyBuiltDependencies:
  - better-sqlite3
```

构建行为依赖 pnpm/Node 和驱动版本；遇到原生模块错误要先检查安装日志与支持环境，而不是仅修改 TypeScript 类型。实际凭据、数据库及其旁文件不能提交。

## 自己复现与验收

1. 从项目根目录启动，确保 data 目录存在，使用本地环境配置模型。真实模型请求可能产生费用。
2. 新建线程，告诉助手一个测试名字，并查询历史。
3. 完全停止 NestJS 服务，重新启动，保持数据库路径不变。
4. 不先发新消息，直接查询原线程：原历史仍存在、顺序不变。
5. 用原线程询问名字，应利用重启前的上下文，并追加新消息。
6. 换另一个线程、不存在的线程，分别验证隔离与空数组。

静态检查命令：

```sh
pnpm exec tsc --noEmit --incremental false
pnpm exec eslint src/agents/agents.service.ts src/main.ts
```

原档案记录：用户反馈重启、接续与会话边界验证通过；先前 AI 记录驱动连接、空状态及关闭检查通过，实际数据库存在 checkpoints/writes 表，数据文件被 Git 忽略。类型检查通过，ESLint 无错误并有一项原有 bootstrap Promise 警告。AI 未独立执行真实模型的完整 HTTP 重启验证。

## 局限与下一步

- 尚未验证多实例、同线程并发写入、数据库保留与清理策略。
- 数据路径依赖启动目录，线程 ID 仍不提供用户权限校验。
- 查询异常仍被转换为普通字符串，错误 HTTP 语义待后续改进。
- 模型输入不会因为数据库能保存更多历史就没有上限。

下一步为 L05：先观察模型实际输入，再学习预算、裁剪与摘要。本章通过不代表 L05 已经完成。
