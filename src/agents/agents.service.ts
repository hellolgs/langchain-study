import { Injectable } from '@nestjs/common';
import { SendMessageDto } from './dto/send-message.dto';
import { LlmService } from 'src/llm/llm.service';
import { createAgent } from 'langchain';
import { _SysMessage } from './prompts/assistant.prompt';
import { MemorySaver } from '@langchain/langgraph';

@Injectable()
export class AgentsService {
  private readonly agent: ReturnType<AgentsService['createAssistantAgent']>;
  private readonly checkpointer: MemorySaver;
  constructor(private readonly llmService: LlmService) {
    this.checkpointer = new MemorySaver();
    this.agent = this.createAssistantAgent();
  }
  private createAssistantAgent() {
    return createAgent({
      model: this.llmService.getModel(),
      systemPrompt: _SysMessage,
      tools: [],
      checkpointer: this.checkpointer,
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
    console.log('[  laseMessage?.text]', laseMessage?.text);
    return {
      reply: laseMessage?.text ?? '',
    };
  }
}
