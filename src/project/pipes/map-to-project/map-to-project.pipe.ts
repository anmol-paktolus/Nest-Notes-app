import { Injectable, PipeTransform } from '@nestjs/common';
import { ProjectRepoService } from '../../services/project-repo.service';
import { ProjectModel } from '../../../databases/models/project.model';

@Injectable()
export class MapToProjectPipe implements PipeTransform {
  constructor(private readonly projectService: ProjectRepoService) {}
  transform(projectId: number): Promise<ProjectModel> {
    console.log('ProjectId=======', projectId);
    return this.projectService.findOrFail(projectId);
  }
}
