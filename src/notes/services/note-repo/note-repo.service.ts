import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { NoteModel } from '../../../databases/models/note.model';
import { ProjectModel } from '../../../databases/models/project.model';
import { Transaction } from 'sequelize';
import { PaginateOptions, PaginateService } from 'nestjs-sequelize-paginate';
import { SequelizePagination } from '../../../interfaces/sequelize-pagination.interface';

@Injectable()
export class NoteRepoService {
  constructor(
    @InjectModel(NoteModel) private noteModel: typeof NoteModel,
    private readonly paginateService: PaginateService,
  ) {}

  /**
   * Create a new note
   * @param project
   * @param notes
   * @param transaction
   * @returns
   */
  public async create(
    project: ProjectModel | number,
    notes: Pick<NoteModel, 'title' | 'description'>,
    transaction?: Transaction,
  ): Promise<NoteModel> {
    return this.noteModel
      .build()
      .set({
        project_id: typeof project === 'number' ? project : project.id,
        ...notes,
      })
      .save({ transaction });
  }

  /**
   * Get list of notes for API
   * @param paginationOptions
   * @param order
   * @param transaction
   * @returns
   */
  public async listing(
    paginationOptions: PaginateOptions = { offset: 15, page: 1 },
    transaction?: Transaction,
  ): Promise<SequelizePagination<NoteModel>> {
    paginationOptions.model = this.noteModel.scope();

    return this.paginateService.findAllPaginate(paginationOptions, {
      transaction,
    });
  }
}
