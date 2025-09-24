import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { ProjectResource } from './project.resource';
import { PaginatedResource } from '../paginated.resource';

export class ProjectPaginatedResource extends PaginatedResource<ProjectResource> {
  @ApiProperty()
  @Expose()
  @Type(() => ProjectResource)
  items: ProjectResource[];
}
