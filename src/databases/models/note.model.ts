import {
  Column,
  DataType,
  DeletedAt,
  ForeignKey,
  Table,
} from 'sequelize-typescript';
import { BaseModel } from './base.model';
import { ProjectModel } from './project.model';

@Table({ tableName: 'notes' })
export class NoteModel extends BaseModel<NoteModel> {
  @Column
  @ForeignKey(() => ProjectModel)
  public project_id: number;

  @Column
  public title: string;

  @Column(DataType.STRING)
  public description: string | null;

  @DeletedAt
  public deleted_at: Date | null;
}
