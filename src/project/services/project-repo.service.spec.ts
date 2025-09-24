import { Test, TestingModule } from '@nestjs/testing';
import { ProjectRepoService } from './project-repo.service';

describe('ProjectService', () => {
  let service: ProjectRepoService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProjectRepoService],
    }).compile();

    service = module.get<ProjectRepoService>(ProjectRepoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
