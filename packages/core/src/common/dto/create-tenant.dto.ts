import { IsString, IsOptional, IsObject } from 'class-validator';

export class CreateTenantDto {
  @IsString()
  key!: string;

  @IsString()
  name!: string;

  @IsString()
  schema!: string;

  @IsOptional()
  @IsString()
  domain?: string;

  @IsOptional()
  @IsObject()
  config?: Record<string, unknown>;
}
