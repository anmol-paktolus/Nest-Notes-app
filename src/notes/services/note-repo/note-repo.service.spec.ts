import { Test, TestingModule } from '@nestjs/testing';
import { NoteRepoService } from './note-repo.service';

describe('NoteRepoService', () => {
  let service: NoteRepoService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [NoteRepoService],
    }).compile();

    service = module.get<NoteRepoService>(NoteRepoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
