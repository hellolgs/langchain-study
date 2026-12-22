import { Body, Controller, Post } from '@nestjs/common';
import { AgentsService } from './agents.service';
import { SendMessageDto } from './dto/send-message.dto';
import { GetMessageState } from './dto/get-state.dto';
@Controller('agents')
export class AgentsController {
  constructor(private readonly agentServer: AgentsService) {}

  @Post('/sendMessage')
  sendMessage(@Body() dto: SendMessageDto) {
    return this.agentServer.sendMessageService(dto);
  }
  @Post('/getMessageState')
  getMessagesState(@Body() dto: GetMessageState) {
    return this.agentServer.getMessageState(dto);
  }
}
