# 项目初始化：先能启动一个 NestJS 服务

## 阶段目标与版本

- 对应代码版本：随本文一起提交的本阶段快照；用 `git log --oneline -- docs/learning/L00-project-setup.md` 查询对应提交。
- 笔记按学习记录回顾整理，已与本阶段代码整合到同一提交；不代表文档原始编写时间。
- 目标：理解项目目录、依赖管理、入口、模块、Controller 和 Service 的基本职责，为 LLM 接入提供基础。
- 本阶段不是 LangChain 功能章节；没有模型接入，也没有会话记忆。

## 本阶段学习内容

请求先由 Controller 接收，再交给 Service；Module 声明它们的依赖关系。main.ts 创建应用并开始监听端口。TypeScript、ESLint、Prettier 和 Jest 配置提供后续开发基础。

主要文件为 `src/main.ts`、`src/app.module.ts`、`src/app.controller.ts`、`src/app.service.ts`、`package.json` 与 `test/app.e2e-spec.ts`。阅读时使用该 commit 的文件，而不是最终快照中的模块结构。

## 实际提问与处理

初始化阶段没有保留单独问答，不补造问题记录。后来用户要求“按照学习进展，每个进展提交一个 commit，commit 使用中文”，因此首次归档把基础工程单独保存，避免 L01 的模型接入与脚手架混成一个提交。

## 对应代码片段

来源：该提交的 `src/main.ts`，源码摘录。

```ts
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
```

NestFactory 根据 AppModule 组装应用。此时只有默认根路由，启动成功不等于模型服务已经接入。末尾 bootstrap Promise 的原有 lint 警告也不属于 LangChain 问题。

## 复现与验证

1. 在该阶段快照安装依赖，运行 `pnpm run start:dev`。
2. 请求 `GET /`，预期为 `Hello World!`。
3. 运行 `pnpm exec tsc --noEmit --incremental false`，确认可以编译。

首次归档时 AI 在隔离目录检查了该快照的 TypeScript 和 src/test ESLint：无错误，保留 bootstrap Promise 警告。本次笔记补录没有再启动旧快照，也没有执行真实模型请求。默认根路由测试只是基础 HTTP 测试，不是对话功能测试。

## 读者自测与下一步

自测：Controller 与 Service 分别负责什么？如果要接入模型，为什么适合单独建立一个模型 Service？

下一步：[L01 基础单轮对话](L01-single-turn.md)。
