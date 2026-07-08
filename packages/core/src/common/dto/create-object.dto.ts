import { IsString, IsOptional, IsObject } from 'class-validator';

export class CreateObjectDto {
  @IsString()
  typeId!: string;

  @IsOptional()
  @IsObject()
  attributes?: Record<string, unknown>;
}

export class UpdateObjectDto {
  @IsOptional()
  @IsObject()
  attributes?: Record<string, unknown>;
}
