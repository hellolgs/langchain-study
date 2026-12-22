import { IsNotEmpty, IsString } from 'class-validator';
export class GetMessageState {
  @IsNotEmpty({ message: 'threadId不能为空' })
  @IsString({ message: 'threadId必须为字符串' })
  threadId!: string;
}
