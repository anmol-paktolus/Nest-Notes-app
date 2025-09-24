import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseInterceptors,
} from '@nestjs/common';
import { NoteRepoService } from '../../services/note-repo/note-repo.service';
import {
  ApiCreatedResponse,
  ApiHeader,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateNoteDto } from '../../dtos/create-note.dto';
import { Transaction } from 'sequelize';
import { ReqTransaction } from '../../../transaction-manager/decorators/transaction.decorator';
import { MapToProjectPipe } from '../../../project/pipes/map-to-project/map-to-project.pipe';
import { ProjectModel } from '../../../databases/models/project.model';
import { ResourceMap } from '../../../common/decorators/resource-map.decorator';
import { TransactionInterceptor } from '../../../transaction-manager/interceptors/transaction/transaction.interceptor';
import { NoteResource } from '../../../resources/notes/note.resource';
import { NoteModel } from '../../../databases/models/note.model';
import { SequelizePagination } from '../../../interfaces/sequelize-pagination.interface';
import { PaginationQueryToNumberPipe } from '../../../common/pipes/pagination-query-to-number/pagination-query-to-number.pipe';
import { NotePaginatedResource } from '../../../resources/notes/note-paginated.resource';

@ApiHeader({
  name: 'accept',
  allowEmptyValue: false,
  required: true,
  schema: {
    type: 'string',
    enum: ['application/json'],
  },
})
@ApiTags('Notes Management')
@Controller('notes')
export class NoteController {
  constructor(private readonly noteRepoSerivce: NoteRepoService) {}

  @ResourceMap(NoteResource)
  @UseInterceptors(TransactionInterceptor)
  @ApiParam({ type: Number, name: 'projectId', required: true })
  @ApiCreatedResponse({ type: NoteResource, status: 201 })
  @Post(':projectId(\\d+)')
  public async create(
    @Param('projectId', MapToProjectPipe) project: ProjectModel,
    @Body() createNoteDto: CreateNoteDto,
    @ReqTransaction() transaction?: Transaction,
  ): Promise<NoteModel> {
    return this.noteRepoSerivce.create(project, createNoteDto, transaction);
  }

  @ResourceMap(NotePaginatedResource)
  @ApiResponse({ type: NotePaginatedResource })
  @ApiQuery({ name: 'perPage', type: Number, required: false })
  @ApiQuery({ name: 'offset', type: Number, required: false })
  @ApiQuery({ name: 'page', type: Number, required: false })
  @ApiQuery({ name: 'all', type: Boolean, required: false })
  @Get()
  public async index(
    @Query('perPage', PaginationQueryToNumberPipe) offset: number,
    @Query('page', PaginationQueryToNumberPipe) page: number,
    @Query('all') isAll: boolean,
    @ReqTransaction() transaction?: Transaction,
  ): Promise<SequelizePagination<NoteModel>> {
    if (isAll) {
      offset = (
        await this.noteRepoSerivce.listing({ offset: 1, page: 1 }, transaction)
      ).totalItems;
      page = 1;
    }
    return await this.noteRepoSerivce.listing(
      {
        offset,
        page,
      },
      transaction,
    );
  }
}
