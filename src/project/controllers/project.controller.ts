import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiHeader,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ProjectModel } from '../../databases/models/project.model';
import { ReqTransaction } from '../../transaction-manager/decorators/transaction.decorator';
import { TransactionInterceptor } from '../../transaction-manager/interceptors/transaction/transaction.interceptor';
import { ProjectRepoService } from '../services/project-repo.service';
import { CreateProjectDto } from '../dtos/create-project.dto';
import { Transaction } from 'sequelize';
import { ResourceMap } from '../../common/decorators/resource-map.decorator';
import { PaginationQueryToNumberPipe } from '../../common/pipes/pagination-query-to-number/pagination-query-to-number.pipe';
import { SequelizePagination } from '../../interfaces/sequelize-pagination.interface';
import { ProjectPaginatedResource } from '../../resources/project/project-paginated.resource';
import { ProjectResource } from '../../resources/project/project.resource';
import { MapToProjectPipe } from '../pipes/map-to-project/map-to-project.pipe';
import { UpdateProjectDto } from '../dtos/update-project.dto';

@ApiHeader({
  name: 'accept',
  allowEmptyValue: false,
  required: true,
  schema: {
    type: 'string',
    enum: ['application/json'],
  },
})
@ApiTags('Project Management')
@Controller('project')
export class ProjectController {
  constructor(private readonly projectRepoService: ProjectRepoService) {}

  @ResourceMap(ProjectResource)
  @UseInterceptors(TransactionInterceptor)
  @ApiCreatedResponse({
    description: 'Project created successfully',
    status: 201,
    type: ProjectResource,
  })
  @Post()
  public async create(
    @Body() createProjectDto: CreateProjectDto,
    @ReqTransaction() transaction?: Transaction,
  ): Promise<ProjectModel> {
    return this.projectRepoService.create(createProjectDto, transaction);
  }

  @ResourceMap(ProjectPaginatedResource)
  @ApiResponse({ type: ProjectPaginatedResource })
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
  ): Promise<SequelizePagination<ProjectModel>> {
    if (isAll) {
      offset = (
        await this.projectRepoService.listing(
          { offset: 1, page: 1 },
          transaction,
        )
      ).totalItems;
      page = 1;
    }
    return await this.projectRepoService.listing(
      {
        offset,
        page,
      },
      transaction,
    );
  }

  @ResourceMap(ProjectResource)
  @ApiResponse({ type: ProjectResource })
  @ApiParam({ name: 'projectId', type: Number, required: true })
  @Get(':projectId(\\d+)')
  public async getOne(
    @Param('projectId', MapToProjectPipe) project: ProjectModel,
  ): Promise<ProjectModel> {
    return project;
  }

  @ResourceMap(ProjectResource)
  @UseInterceptors(TransactionInterceptor)
  @ApiResponse({ type: ProjectResource })
  @ApiParam({ name: 'projectId', type: Number, required: true })
  @Put(':projectId(\\d+)')
  public async update(
    @Param('projectId', MapToProjectPipe) project: ProjectModel,
    @Body() updateProjectDto: UpdateProjectDto,
    @ReqTransaction() transaction?: Transaction,
  ): Promise<ProjectModel> {
    console.log('Project', project);
    return this.projectRepoService.update(
      updateProjectDto,
      project,
      transaction,
    );
  }
}
