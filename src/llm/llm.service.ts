import { Injectable } from '@nestjs/common';
import { ChatOpenAI } from '@langchain/openai';
import { ConfigService } from '@nestjs/config';
@Injectable()
export class LlmService {
  private model!: ChatOpenAI;
  constructor(private readonly configService: ConfigService) {
    this.initModelService();
  }
  initModelService() {
    if (!this.model) {
      this.model = new ChatOpenAI({
        model: this.configService.get<string>('OPENAI_MODEL'),
        apiKey: this.configService.getOrThrow<string>('OPENAI_API_KEY'),
        configuration: {
          baseURL: this.configService.get<string>('OPENAI_BASE_URL'),
        },
        timeout: 30_000,
        maxRetries: 2,
      });
    }
  }
  getModel() {
    return this.model;
  }
}
