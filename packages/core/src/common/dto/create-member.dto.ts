import { IsString, IsOptional, IsObject, IsEmail } from 'class-validator';

export class CreateMemberDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsObject()
  attributes?: Record<string, unknown>;
}

export class UpgradeTierDto {
  @IsString()
  tier!: string;
}
