import { Module } from '@nestjs/common';
import { ProjectRepoService } from './services/project-repo.service';
import { ProjectController } from './controllers/project.controller';
import { UniqueProjectValidator } from './validators/is-unique-project.validator';

@Module({
  providers: [ProjectRepoService, UniqueProjectValidator],
  controllers: [ProjectController],
  exports: [ProjectRepoService],
})
export class ProjectModule {}
