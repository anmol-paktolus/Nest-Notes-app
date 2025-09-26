import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { IsNotEmptyString } from '../../common/validators/non-empty-string.validator';

export class CreateNoteDto {
  @ApiProperty({ required: true, nullable: false })
  @IsString()
  @IsNotEmpty()
  @IsNotEmptyString()
  public title: string;

  @ApiProperty({ required: true, nullable: false })
  @IsString()
  @IsNotEmpty()
  public description: string;
}
