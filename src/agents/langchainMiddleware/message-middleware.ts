import { ChatOpenAI } from '@langchain/openai';
import {
  createMiddleware,
  countTokensApproximately,
  summarizationMiddleware,
  //   trimMessages,
  AgentMiddleware,
} from 'langchain';
import { summaryPrompt } from '../prompts/summary.prompt';
const messageMiddleware = createMiddleware({
  name: 'messageMiddleware',
  beforeModel: (state) => {
    console.log(state.messages.length, 'beforeModel');
    return;
  },
  wrapModelCall: async (request, handler) => {
    console.log('[ request.systemMessage ]', request.systemMessage);
    console.log('[ request.messages.length ]', request.messages.length);
    // 注释的代码是裁剪的逻辑

    // const sysTokenCount = countTokensApproximately([request.systemMessage]);
    const allowedInputTokens = 900;
    const totalInputTokens = countTokensApproximately([
      request.systemMessage,
      ...request.messages,
    ]);
    console.log('[  humanToken]', allowedInputTokens, totalInputTokens);
    if (allowedInputTokens < totalInputTokens) {
      // 当前的token总量不足以容纳最后一条消息了
      console.log('[ 当前的token总量不足以容纳最后一条消息了 ]');
      throw Error(
        `当前token预算不足，剩余${allowedInputTokens},消息预算${totalInputTokens}`,
      );
    }
    // const trimmedMessages = await trimMessages(request.messages, {
    //   maxTokens: dialogueBudget,
    //   tokenCounter: countTokensApproximately,
    //   strategy: 'last',
    //   startOn: 'human',
    //   allowPartial: false,
    // });
    // const _request = {
    //   ...request,
    //   messages: trimmedMessages,
    // };

    const typeAndContent = request.messages.map((item) => {
      return {
        type: item.type,
        content: item.content,
      };
    });
    console.log('[ typeAndContent ]', typeAndContent);
    return handler(request);
  },
});

function messageSummarizationMiddleware(model: ChatOpenAI): AgentMiddleware {
  return summarizationMiddleware({
    model: model,
    trigger: { tokens: 200 },
    keep: { messages: 3 },
    summaryPrefix: '一个容易识别的中文摘要标记',
    summaryPrompt: summaryPrompt,
  });
}

export { messageMiddleware, messageSummarizationMiddleware };
