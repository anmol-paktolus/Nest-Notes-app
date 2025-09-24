import { Module } from '@nestjs/common';
import { NoteRepoService } from './services/note-repo/note-repo.service';
import { NoteController } from './controllers/note/note.controller';
import { ProjectModule } from '../project/project.module';

@Module({
  imports: [ProjectModule],
  providers: [NoteRepoService],
  controllers: [NoteController],
})
export class NotesModule {}
