import { Module } from '@nestjs/common';
import { ProjectRepoService } from './services/project-repo.service';
import { ProjectController } from './controllers/project.controller';

@Module({
  providers: [ProjectRepoService],
  controllers: [ProjectController],
  exports: [ProjectRepoService],
})
export class ProjectModule {}
