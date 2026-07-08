import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateDecisionDto {
  @IsString()
  @IsNotEmpty()
  field!: string;

  @IsNotEmpty()
  newValue!: any;

  @IsString()
  @IsNotEmpty()
  reason!: string;

  @IsOptional()
  @IsString()
  rationale?: string;

  @IsOptional()
  @IsString()
  ruleId?: string;
}

export class ApproveDecisionDto {
  @IsString()
  @IsNotEmpty()
  approvedBy!: string;

  @IsOptional()
  @IsString()
  reason?: string;
}
