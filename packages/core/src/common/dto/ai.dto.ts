import { IsString, IsArray, IsObject, IsOptional, IsDefined, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class ChatMessage {
  @IsString()
  role!: string;

  @IsString()
  content!: string;
}

export class ChatDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChatMessage)
  messages!: ChatMessage[];
}

export class RagAskDto {
  @IsString()
  question!: string;
}

export class WikiIngestDto {
  @IsString()
  sourcePath!: string;

  @IsString()
  content!: string;
}

export class AgentRunDto {
  @IsString()
  goal!: string;
}
