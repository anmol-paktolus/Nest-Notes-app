import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class BaseResource {
  @ApiProperty()
  @Expose()
  public id: number;

  @ApiProperty()
  @Expose()
  public created_at: Date;

  @ApiProperty()
  @Expose()
  public updated_at: Date;
}
