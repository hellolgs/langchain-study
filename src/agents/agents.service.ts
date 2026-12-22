import { Injectable } from '@nestjs/common';
import { SendMessageDto } from './dto/send-message.dto';
import { LlmService } from 'src/llm/llm.service';
import { createAgent } from 'langchain';
import { _SysMessage } from './prompts/assistant.prompt';

@Injectable()
export class AgentsService {
  private readonly agent: ReturnType<AgentsService['createAssistantAgent']>;
  constructor(private readonly llmService: LlmService) {
    this.agent = this.createAssistantAgent();
  }
  private createAssistantAgent() {
    return createAgent({
      model: this.llmService.getModel(),
      systemPrompt: _SysMessage,
      tools: [],
    });
  }
  async sendMessageService(dto: SendMessageDto) {
    const result = await this.agent.invoke({
      messages: [
        {
          role: 'user',
          content: dto.message,
        },
      ],
    });
    const laseMessage = result.messages.at(-1);
    console.log('[  laseMessage?.text]', laseMessage?.text);
    return {
      reply: laseMessage?.text ?? '',
    };
  }
}
