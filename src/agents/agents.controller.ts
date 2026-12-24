import {
  Body,
  Controller,
  Post,
  RequestMethod,
  Res,
  Sse,
  MessageEvent,
} from '@nestjs/common';
import { AgentsService } from './agents.service';
import { SendMessageDto } from './dto/send-message.dto';
import { GetMessageState } from './dto/get-state.dto';
import type { Response } from 'express';
import { Observable } from 'rxjs';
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
  @Post('/stream/updates')
  sendUpdatesStream(@Body() dto: SendMessageDto) {
    return this.agentServer.observeUpdatesService(dto);
  }
  @Post('/stream/messages')
  sendMessagesStream(@Body() dto: SendMessageDto) {
    return this.agentServer.observeMessagesService(dto);
  }

  @Sse('/stream/sse', { method: RequestMethod.POST })
  sendMessageStreamSse(@Body() dto: SendMessageDto): Observable<MessageEvent> {
    return new Observable<MessageEvent>((subscriber) => {
      const abortController = new AbortController();
      let stopped = false;
      const run = async () => {
        try {
          const result = await this.agentServer.observeMessagesServiceSse(
            dto,
            abortController.signal,
          );
          for await (const chunk of result) {
            const [messageChunk, metadata] = chunk;
            if (stopped || subscriber.closed) {
              return;
            }
            if (
              metadata.langgraph_node === 'model_request' &&
              messageChunk.type === 'ai' &&
              typeof messageChunk.content === 'string'
            ) {
              subscriber.next({
                type: 'token',
                data: {
                  content: messageChunk.content,
                },
              });
            }
          }
          if (!stopped && !subscriber.closed) {
            subscriber.next({
              type: 'done',
              data: {},
            });
            subscriber.complete();
          }
        } catch (error) {
          if (stopped || abortController.signal.aborted) {
            return;
          }
          subscriber.next({
            type: 'error',
            data: { message: `本次生成失败，失败原因：${error}` },
          });
          subscriber.complete();
        }
      };
      void run();
      return () => {
        stopped = true;
        abortController.abort();
      };
    });
  }

  @Post('/stream/http')
  async sendMessagesStreamHttp(
    @Body() dto: SendMessageDto,
    @Res() response: Response,
  ) {
    const abortController = new AbortController();
    response.status(200);
    response.setHeader('Content-Type', 'text/plain; charset=utf-8');
    response.setHeader('Cache-Control', 'no-cache');
    response.flushHeaders();
    const closeFun = () => onClose(response, abortController);
    response.once('close', closeFun);
    try {
      const result = await this.agentServer.observeMessagesServiceHttp(
        dto,
        abortController.signal,
      );
      for await (const chunk of result) {
        const [messageChunk, metadata] = chunk;
        if (
          metadata.langgraph_node === 'model_request' &&
          messageChunk.type === 'ai' &&
          typeof messageChunk.content === 'string'
        ) {
          if (response.destroyed || response.writableEnded) {
            abortController.abort();
            return;
          }
          response.write(messageChunk.content);
        }
      }
    } catch (error) {
      if (abortController.signal.aborted) {
        console.log('[ 本次执行已经取消 ]');
      } else {
        console.log('[ 流式生成失败 ]', error);
        if (!response.destroyed && !response.writableEnded) {
          response.end(`内容生成失败，本次生成可能不完整`);
        }
      }
      return;
    } finally {
      response.off('close', closeFun);
      if (!response.destroyed && !response.writableEnded) {
        response.end();
      }
    }
  }
}

const onClose = (response: Response, abortController: AbortController) => {
  if (!response.writableFinished) {
    console.log('[ 客户端提前断开 ]');
    abortController.abort();
  }
};
