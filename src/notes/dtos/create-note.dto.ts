import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateNoteDto {
  @ApiProperty({ required: true, nullable: false })
  @IsString()
  @IsNotEmpty()
  public title: string;

  @ApiProperty({ required: true, nullable: false })
  @IsString()
  @IsNotEmpty()
  public description: string;
}
