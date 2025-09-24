import { ApiProperty } from '@nestjs/swagger';
import { BaseResource } from '../base.resource';
import { Expose } from 'class-transformer';

export class NoteResource extends BaseResource {
  @ApiProperty({ required: true, nullable: false })
  @Expose()
  public title: string;

  @ApiProperty({ required: true, nullable: false })
  @Expose()
  public description: string;
}
