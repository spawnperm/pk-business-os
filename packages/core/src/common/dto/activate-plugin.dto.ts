import { IsString, IsArray } from 'class-validator';

export class ActivatePluginDto {
  @IsString()
  tenant!: string;

  @IsArray()
  @IsString({ each: true })
  plugins!: string[];
}
