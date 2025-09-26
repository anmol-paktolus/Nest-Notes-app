import { Column, DataType, DeletedAt, Table } from 'sequelize-typescript';
import { BaseModel } from './base.model';

export enum ProjectStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  DELETED = 'deleted',
}

export type ProjectSortColumns =
  | 'project_name'
  | 'status'
  | 'createdAt'
  | 'updatedAt';

@Table({ tableName: 'projects' })
export class ProjectModel extends BaseModel<ProjectModel> {
  @Column
  public project_name: string;

  @Column(DataType.STRING)
  public project_description: string | null;

  @Column
  public is_vendor_project: boolean;

  @Column
  public status: ProjectStatus;

  @DeletedAt
  public deleted_at: Date | null;
}
