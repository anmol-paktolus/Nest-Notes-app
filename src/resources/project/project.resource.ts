import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { ProjectStatus } from '../../databases/models/project.model';

export class ProjectResource {
  @ApiProperty()
  @Expose()
  public project_name: string;

  @ApiProperty()
  @Expose()
  public project_description: string;

  @ApiProperty()
  @Expose()
  public is_vendor_project: boolean;

  @ApiProperty({ enum: ProjectStatus })
  @Expose()
  public status: ProjectStatus;
}
