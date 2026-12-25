import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { SendMessageDto } from './dto/send-message.dto';
import { LlmService } from 'src/llm/llm.service';
import {
  createAgent,
  modelRefusalMiddleware,
  providerStrategy,
} from 'langchain';
import { _SysMessage } from './prompts/assistant.prompt';
import { GetMessageState } from './dto/get-state.dto';
import { BaseMessage } from '@langchain/core/messages';

import { SqliteSaver } from '@langchain/langgraph-checkpoint-sqlite';
import { resolve } from 'node:path';

import {
  messageMiddleware,
  messageSummarizationMiddleware,
} from './langchainMiddleware/message-middleware';
import { get_order_status } from './tools/order-status.tool';
import z from 'zod';
interface MessageValue {
  messages?: BaseMessage[];
}
const schema_1 = z.object({
  title: z.string().describe('这是一个标题'),
  category: z.enum(['解释', '排错', '闲聊']).describe('一个对话类型的枚举'),
  confidence: z.number().max(1).min(0).describe('0-1之间的数字'),
  answer: z.string().describe('给用户开到的完整的回答'),
});
@Injectable()
export class AgentsService implements OnModuleDestroy {
  private readonly agent: ReturnType<AgentsService['createAssistantAgent']>;
  private readonly checkpointer: SqliteSaver;
  constructor(private readonly llmService: LlmService) {
    const dbPath = resolve(process.cwd(), 'data', 'langgraph.sqlite');
    this.checkpointer = SqliteSaver.fromConnString(dbPath);
    this.agent = this.createAssistantAgent();
  }
  private createAssistantAgent() {
    return createAgent({
      model: this.llmService.getModel(),
      systemPrompt: _SysMessage,
      tools: [get_order_status],
      checkpointer: this.checkpointer,
      responseFormat: providerStrategy(schema_1),
      middleware: [
        messageSummarizationMiddleware(this.llmService.getModel()),
        messageMiddleware,
        modelRefusalMiddleware(),
      ],
    });
  }
  async sendMessageService(dto: SendMessageDto) {
    const threadConfig = {
      thread_id: dto.threadId,
    };
    const result = await this.agent.invoke(
      {
        messages: [
          {
            role: 'user',
            content: dto.message,
          },
        ],
      },
      {
        configurable: {
          ...threadConfig,
        },
      },
    );
    // const laseMessage = result.messages.at(-1);
    console.log('[ result ]', result);
    return {
      ...result.structuredResponse,
    };
  }
  async getMessageState(dto: GetMessageState) {
    try {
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
    } catch (error) {
      return `获取状态失败：错误原因问：${JSON.stringify(error)}`;
    }
  }
  // updates更新。是监听的agent执行阶段的变更。
  async observeUpdatesService(dto: SendMessageDto) {
    for await (const chunk of await this.agent.stream(
      {
        messages: [{ role: 'user', content: dto.message }],
      },
      {
        configurable: {
          thread_id: dto.threadId,
        },
        streamMode: 'updates',
      },
    )) {
      const result = Object.entries(chunk);
      for (let index = 0; index < result.length; index++) {
        const [key, value] = result[index];
        console.log('[ key ]', key);
        if (value && typeof value === 'object' && value.messages) {
          for (let i = 0; i < value.messages.length; i++) {
            const element = value.messages[i];
            console.log('[ type ]', element.type);
            console.log('[ content ]', element.content);
          }
        }
      }
    }
  }
  async observeMessagesService(dto: SendMessageDto) {
    const result: string[] = [];
    for await (const chunk of await this.agent.stream(
      {
        messages: [{ role: 'user', content: dto.message }],
      },
      {
        configurable: {
          thread_id: dto.threadId,
        },
        streamMode: 'messages',
      },
    )) {
      // streamMode为messages的时候，返回的chunk和updates返回的结构不同
      const [messageChunk, metadata] = chunk;
      if (
        metadata.langgraph_node === 'model_request' &&
        messageChunk.type === 'ai' &&
        typeof messageChunk.content === 'string'
      ) {
        result.push(messageChunk.content);
      }
      console.log('[ type ]', messageChunk.type);
      console.log('[ content ]', messageChunk.content);
      console.log('[ metadata ]', metadata);
    }
    return result.join('');
  }
  observeMessagesServiceHttp(
    dto: SendMessageDto,
    abortController: AbortSignal,
  ) {
    return this.agent.stream(
      {
        messages: [{ role: 'user', content: dto.message }],
      },
      {
        configurable: {
          thread_id: dto.threadId,
        },
        streamMode: 'messages',
        signal: abortController,
      },
    );
  }
  observeMessagesServiceSse(dto: SendMessageDto, abortController: AbortSignal) {
    return this.agent.stream(
      {
        messages: [{ role: 'user', content: dto.message }],
      },
      {
        configurable: {
          thread_id: dto.threadId,
        },
        streamMode: 'messages',
        signal: abortController,
      },
    );
  }
  onModuleDestroy() {
    // 关闭数据库连接
    console.log('[ 销毁当前server ]');
    this.checkpointer.db.close();
  }
}
