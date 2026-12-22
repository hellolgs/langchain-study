import { IsNotEmpty, IsString } from 'class-validator';

export class SendMessageDto {
  @IsNotEmpty({ message: 'message不能为空' })
  @IsString({
    message: 'message必须为字符串',
  })
  message!: string;
}
