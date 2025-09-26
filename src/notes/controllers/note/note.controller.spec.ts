import { Test, TestingModule } from '@nestjs/testing';
import { NoteController } from './note.controller';
import { NoteRepoService } from '../../services/note-repo/note-repo.service';
import { CreateNoteDto } from '../../dtos/create-note.dto';
import { NoteModel } from '../../../databases/models/note.model';
import {
  ProjectModel,
  ProjectStatus,
} from '../../../databases/models/project.model';
import { Transaction } from 'sequelize';
import { MapToProjectPipe } from '../../../project/pipes/map-to-project/map-to-project.pipe';
import { PaginationQueryToNumberPipe } from '../../../common/pipes/pagination-query-to-number/pagination-query-to-number.pipe';
import { TransactionProviderService } from '../../../transaction-manager/services/transaction-provider/transaction-provider.service';
import { ProjectRepoService } from '../../../project/services/project-repo.service';

describe('NoteController', () => {
  let controller: NoteController;
  let noteRepoService: NoteRepoService;

  const dateString = '2025-01-02T00:00:00.000Z';

  const mockProject: ProjectModel = {
    id: 1,
    project_name: 'Test Project',
    project_description: 'Project for notes',
    is_vendor_project: true,
    status: ProjectStatus.ACTIVE,
    created_at: new Date(dateString),
    updated_at: new Date(dateString),
    deleted_at: null,
  } as ProjectModel;

  const mockNote: NoteModel = {
    id: 101,
    project_id: 1,
    title: 'Test Note Title',
    description: 'Test Note Description',
    created_at: new Date(dateString),
    updated_at: new Date(dateString),
    deleted_at: null,
  } as unknown as NoteModel;

  const mockPaginatedResponse = {
    page: 1,
    nextPage: null,
    prevPage: null,
    offset: 15,
    totalItems: 2,
    itemCount: 15,
    totalPages: 1,
    items: [
      mockNote,
      {
        id: 102,
        project_id: 1,
        title: 'Second Note Title',
        description: 'Second Note Description',
        created_at: new Date(dateString),
        updated_at: new Date(dateString),
        deleted_at: null,
      } as unknown as NoteModel,
    ],
  };

  const mockNoteRepoService = {
    create: jest.fn(),
    listing: jest.fn(),
  };

  const mockProjectRepoService = {
    projectRepoService: jest.fn(),
  };

  const mockMapToProjectPipe = { transform: jest.fn() };
  const mockPaginationQueryToNumberPipe = { transform: jest.fn() };

  const mockTransactionProviderService = { transactionService: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NoteController],
      providers: [
        {
          provide: NoteRepoService,
          useValue: mockNoteRepoService,
        },
        {
          provide: MapToProjectPipe,
          useValue: mockMapToProjectPipe,
        },
        {
          provide: PaginationQueryToNumberPipe,
          useValue: mockPaginationQueryToNumberPipe,
        },
        {
          provide: TransactionProviderService,
          useValue: mockTransactionProviderService,
        },
        {
          provide: ProjectRepoService,
          useValue: mockProjectRepoService,
        },
      ],
    }).compile();

    controller = module.get<NoteController>(NoteController);
    noteRepoService = module.get<NoteRepoService>(NoteRepoService);

    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Controller Initialization', () => {
    it('should be defined', () => {
      expect(controller).toBeDefined();
    });

    it('should have noteRepoService injected', () => {
      expect(noteRepoService).toBeDefined();
    });
  });

  describe('create', () => {
    const createNoteDto: CreateNoteDto = {
      title: 'A new note title',
      description: 'A new note description',
    };

    it('should create a new note successfully with transaction', async () => {
      const mockTransaction = {} as Transaction;
      mockNoteRepoService.create.mockResolvedValue(mockNote);

      const result = await controller.create(
        mockProject,
        createNoteDto,
        mockTransaction,
      );

      expect(noteRepoService.create).toHaveBeenCalledTimes(1);
      expect(noteRepoService.create).toHaveBeenCalledWith(
        mockProject,
        createNoteDto,
        mockTransaction,
      );
      expect(result).toEqual(mockNote);
    });

    it('should create note without transaction', async () => {
      mockNoteRepoService.create.mockResolvedValue(mockNote);

      const result = await controller.create(mockProject, createNoteDto);

      expect(noteRepoService.create).toHaveBeenCalledWith(
        mockProject,
        createNoteDto,
        undefined,
      );
      expect(result).toEqual(mockNote);
    });

    it('should handle creation errors', async () => {
      const error = new Error('DB insert failed');
      mockNoteRepoService.create.mockRejectedValue(error);

      await expect(
        controller.create(mockProject, createNoteDto),
      ).rejects.toThrow('DB insert failed');

      expect(noteRepoService.create).toHaveBeenCalledWith(
        mockProject,
        createNoteDto,
        undefined,
      );
    });
  });

  describe('index', () => {
    beforeEach(() => {
      mockNoteRepoService.listing.mockResolvedValue(mockPaginatedResponse);
    });

    it('should return paginated notes with default params', async () => {
      const offset = 15;
      const page = 1;
      const isAll = false;
      const mockTransaction = {} as Transaction;

      const result = await controller.index(
        offset,
        page,
        isAll,
        mockTransaction,
      );

      expect(noteRepoService.listing).toHaveBeenCalledTimes(1);
      expect(noteRepoService.listing).toHaveBeenCalledWith(
        { offset, page },
        mockTransaction,
      );
      expect(result).toEqual(mockPaginatedResponse);
    });

    it('should return paginated notes without transaction', async () => {
      const offset = 5;
      const page = 2;
      const isAll = false;

      const result = await controller.index(offset, page, isAll);

      expect(noteRepoService.listing).toHaveBeenCalledWith(
        { offset, page },
        undefined,
      );
      expect(result).toEqual(mockPaginatedResponse);
    });

    it('should fetch all notes when isAll is true', async () => {
      const offset = 15;
      const page = 1;
      const isAll = true;
      const mockTransaction = {} as Transaction;

      const mockCountResponse = {
        ...mockPaginatedResponse,
        totalItems: 30,
      };

      mockNoteRepoService.listing
        .mockResolvedValueOnce(mockCountResponse)
        .mockResolvedValueOnce({
          ...mockPaginatedResponse,
          offset: 30,
          totalItems: 30,
        });

      const result = await controller.index(
        offset,
        page,
        isAll,
        mockTransaction,
      );

      expect(noteRepoService.listing).toHaveBeenCalledTimes(2);
      expect(noteRepoService.listing).toHaveBeenNthCalledWith(
        1,
        { offset: 1, page: 1 },
        mockTransaction,
      );
      expect(noteRepoService.listing).toHaveBeenNthCalledWith(
        2,
        { offset: 30, page: 1 },
        mockTransaction,
      );

      expect(result.offset).toBe(30);
    });

    it('should handle listing errors', async () => {
      const error = new Error('DB query failed');
      mockNoteRepoService.listing.mockRejectedValue(error);

      await expect(controller.index(15, 1, false)).rejects.toThrow(
        'DB query failed',
      );
    });
  });
});
