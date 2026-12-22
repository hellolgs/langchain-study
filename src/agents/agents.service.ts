import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { SendMessageDto } from './dto/send-message.dto';
import { LlmService } from 'src/llm/llm.service';
import { createAgent } from 'langchain';
import { _SysMessage } from './prompts/assistant.prompt';
import { GetMessageState } from './dto/get-state.dto';
import { BaseMessage } from '@langchain/core/messages';

import { SqliteSaver } from '@langchain/langgraph-checkpoint-sqlite';
import { resolve } from 'node:path';

import {
  messageMiddleware,
  messageSummarizationMiddleware,
} from './langchainMiddleware/message-middleware';
interface MessageValue {
  messages?: BaseMessage[];
}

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
      tools: [],
      checkpointer: this.checkpointer,
      middleware: [
        messageSummarizationMiddleware(this.llmService.getModel()),
        messageMiddleware,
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
    const laseMessage = result.messages.at(-1);
    return {
      reply: laseMessage?.text ?? '',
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
  onModuleDestroy() {
    // 关闭数据库连接
    console.log('[ 销毁当前server ]');
    this.checkpointer.db.close();
  }
}
