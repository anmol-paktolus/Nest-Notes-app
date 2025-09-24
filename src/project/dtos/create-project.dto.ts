import { ApiProperty } from '@nestjs/swagger';
import { ProjectStatus } from '../../databases/models/project.model';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateProjectDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  public project_name: string;

  @ApiProperty({ required: false, type: String })
  @IsOptional()
  @IsString()
  public project_description: string | null;

  @ApiProperty()
  @IsNotEmpty()
  @IsBoolean()
  public is_vendor_project: boolean;

  @ApiProperty({ enum: ProjectStatus })
  @IsNotEmpty()
  @IsEnum(ProjectStatus)
  public status: ProjectStatus;
}
