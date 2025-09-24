import { ApiProperty } from '@nestjs/swagger';
import { NoteResource } from './note.resource';
import { PaginatedResource } from '../paginated.resource';
import { Expose } from 'class-transformer';

export class NotePaginatedResource extends PaginatedResource<NoteResource> {
  @ApiProperty()
  @Expose()
  public items: NoteResource[];
}
