import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ProjectModel } from '../../databases/models/project.model';
import { Transaction } from 'sequelize';
import { PaginateOptions, PaginateService } from 'nestjs-sequelize-paginate';
import { SequelizePagination } from '../../interfaces/sequelize-pagination.interface';

@Injectable()
export class ProjectRepoService {
  constructor(
    @InjectModel(ProjectModel)
    private projectModel: typeof ProjectModel,
    private paginateService: PaginateService,
  ) {}

  /**
   * Create a new project
   * @param projectData
   * @param transaction
   * @returns
   */
  public async create(
    projectData: Pick<
      ProjectModel,
      'project_name' | 'is_vendor_project' | 'status' | 'project_description'
    >,
    transaction?: Transaction,
  ): Promise<ProjectModel> {
    return this.projectModel.build().set(projectData).save({ transaction });
  }

  /**
   * Get list of projects for API
   * @param paginationOptions
   * @param order
   * @param transaction
   * @returns
   */
  public async listing(
    paginationOptions: PaginateOptions = { offset: 15, page: 1 },
    transaction?: Transaction,
  ): Promise<SequelizePagination<ProjectModel>> {
    paginationOptions.model = this.projectModel.scope();

    return this.paginateService.findAllPaginate(paginationOptions, {
      transaction,
    });
  }

  /**
   * Update project details
   * @param data
   * @param project
   * @param transaction
   * @returns
   */
  public async update(
    data: Partial<ProjectModel>,
    project: ProjectModel,
    transaction?: Transaction,
  ): Promise<ProjectModel> {
    return project.set({ ...data }).save({ transaction });
  }

  /**
   * find the project or fail
   * @param projectId
   * @param transaction
   * @returns
   */
  public async findOrFail(
    projectId: number,
    transaction?: Transaction,
  ): Promise<ProjectModel> {
    return this.projectModel.findByPk(projectId, {
      rejectOnEmpty: true,
      transaction,
    });
  }

  /**
   * find the project by name
   * @param projectId
   * @param transaction
   * @returns
   */
  public async findByName(
    name: string,
    transaction?: Transaction,
  ): Promise<ProjectModel> {
    return this.projectModel.findOne({
      where: { project_name: name },
      transaction,
    });
  }
}
