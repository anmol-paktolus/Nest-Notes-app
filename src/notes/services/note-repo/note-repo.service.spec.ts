import { Test, TestingModule } from '@nestjs/testing';
import { NoteRepoService } from './note-repo.service';
import { NoteModel } from '../../../databases/models/note.model';
import {
  ProjectModel,
  ProjectStatus,
} from '../../../databases/models/project.model';
import { getModelToken } from '@nestjs/sequelize';
import { PaginateService } from 'nestjs-sequelize-paginate';
import { Transaction } from 'sequelize';

const FakedTitle = 'Note Title';
const FakedDescription = 'Note Description';
const dateString = '2025-01-02T00:00:00.000Z';

describe('NoteRepoService', () => {
  let service: NoteRepoService;
  let paginateService: PaginateService;

  const model: typeof NoteModel = {
    findOne: jest.fn(),
    findByPk: jest.fn(),
    build: jest.fn().mockReturnValue({
      set: jest.fn().mockReturnThis(),
      save: jest.fn(),
    }),
    scope: jest.fn().mockReturnThis(),
  } as any;

  const mockPaginateService = {
    findAllPaginate: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NoteRepoService,
        {
          provide: PaginateService,
          useValue: mockPaginateService,
        },
        {
          provide: getModelToken(NoteModel),
          useValue: model,
        },
      ],
    }).compile();

    service = module.get<NoteRepoService>(NoteRepoService);
    paginateService = module.get<PaginateService>(PaginateService);

    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should have paginateService injected', () => {
    expect(paginateService).toBeDefined();
  });

  describe('create', () => {
    const mockProject: ProjectModel = {
      id: 1,
      project_name: 'Test Project',
      project_description: 'Test Description',
      is_vendor_project: true,
      status: ProjectStatus.ACTIVE,
      created_at: new Date(),
      updated_at: new Date(dateString),
      deleted_at: null,
    } as ProjectModel;

    const noteData = {
      title: FakedTitle,
      description: FakedDescription,
    };

    const savedNote: NoteModel = {
      id: 1,
      project_id: 1,
      title: FakedTitle,
      description: FakedDescription,
      created_at: new Date(dateString),
      updated_at: new Date(dateString),
      deleted_at: null,
    } as NoteModel;

    it('should create a new note with ProjectModel and transaction', async () => {
      const mockTransaction = {} as Transaction;

      const mockInstance = {
        set: jest.fn().mockReturnThis(),
        save: jest.fn().mockResolvedValue(savedNote),
      };

      jest.spyOn(model, 'build').mockReturnValue(mockInstance as any);

      const result = await service.create(
        mockProject,
        noteData,
        mockTransaction,
      );

      expect(model.build).toHaveBeenCalledTimes(1);
      expect(model.build).toHaveBeenCalledWith();
      expect(mockInstance.set).toHaveBeenCalledWith({
        project_id: mockProject.id,
        title: noteData.title,
        description: noteData.description,
      });
      expect(mockInstance.save).toHaveBeenCalledWith({
        transaction: mockTransaction,
      });
      expect(result).toEqual(savedNote);
    });

    it('should create a new note with ProjectModel without transaction', async () => {
      const mockInstance = {
        set: jest.fn().mockReturnThis(),
        save: jest.fn().mockResolvedValue(savedNote),
      };

      jest.spyOn(model, 'build').mockReturnValue(mockInstance as any);

      const result = await service.create(mockProject, noteData);

      expect(model.build).toHaveBeenCalled();
      expect(mockInstance.set).toHaveBeenCalledWith({
        project_id: mockProject.id,
        title: noteData.title,
        description: noteData.description,
      });
      expect(mockInstance.save).toHaveBeenCalledWith({
        transaction: undefined,
      });
      expect(result).toEqual(savedNote);
    });

    it('should handle note creation with empty description', async () => {
      const noteWithEmptyDescription = {
        title: FakedTitle,
        description: '',
      };

      const mockInstance = {
        set: jest.fn().mockReturnThis(),
        save: jest.fn().mockResolvedValue(savedNote),
      };

      jest.spyOn(model, 'build').mockReturnValue(mockInstance as any);

      await service.create(mockProject, noteWithEmptyDescription);

      expect(mockInstance.set).toHaveBeenCalledWith({
        project_id: mockProject.id,
        title: noteWithEmptyDescription.title,
        description: '',
      });
    });

    it('should handle creation errors', async () => {
      const error = new Error('Database connection failed');

      const mockInstance = {
        set: jest.fn().mockReturnThis(),
        save: jest.fn().mockRejectedValue(error),
      };

      jest.spyOn(model, 'build').mockReturnValue(mockInstance as any);

      await expect(service.create(mockProject, noteData)).rejects.toThrow(
        'Database connection failed',
      );

      expect(model.build).toHaveBeenCalled();
      expect(mockInstance.set).toHaveBeenCalled();
      expect(mockInstance.save).toHaveBeenCalled();
    });

    it('should handle edge case project IDs', async () => {
      const edgeCaseIds = [0, -1, 999999];

      for (const projectId of edgeCaseIds) {
        const mockInstance = {
          set: jest.fn().mockReturnThis(),
          save: jest.fn().mockResolvedValue(savedNote),
        };

        jest.spyOn(model, 'build').mockReturnValue(mockInstance as any);

        await service.create(projectId, noteData);

        expect(mockInstance.set).toHaveBeenCalledWith({
          project_id: projectId,
          title: noteData.title,
          description: noteData.description,
        });

        jest.clearAllMocks();
      }
    });
  });

  describe('listing', () => {
    const mockPaginatedResponse = {
      page: 1,
      nextPage: null,
      prevPage: null,
      offset: 15,
      totalItems: 3,
      itemCount: 15,
      totalPages: 1,
      items: [
        {
          id: '1',
          project_id: '1',
          title: 'First Note',
          description: 'First note description',
          created_at: '2025-09-23T14:49:59.247Z',
          updated_at: '2025-09-24T06:13:23.376Z',
          deleted_at: null,
        },
        {
          id: '2',
          project_id: '1',
          title: 'Second Note',
          description: 'Second note description',
          created_at: '2025-09-24T06:42:26.694Z',
          updated_at: '2025-09-24T06:42:26.694Z',
          deleted_at: null,
        },
        {
          id: '3',
          project_id: '2',
          title: 'Third Note',
          description: 'Third note description',
          created_at: '2025-09-24T08:15:30.123Z',
          updated_at: '2025-09-24T08:15:30.123Z',
          deleted_at: null,
        },
      ],
    };

    beforeEach(() => {
      mockPaginateService.findAllPaginate.mockResolvedValue(
        mockPaginatedResponse,
      );
    });

    it('should return paginated list of notes with default options', async () => {
      const result = await service.listing();

      expect(mockPaginateService.findAllPaginate).toHaveBeenCalledWith(
        {
          offset: 15,
          page: 1,
          model: model.scope(),
        },
        {
          transaction: undefined,
        },
      );
      expect(result).toEqual(mockPaginatedResponse);
      expect(result.items).toHaveLength(3);
      expect(result.totalItems).toBe(3);
      expect(result.page).toBe(1);
    });

    it('should return paginated list of notes with custom options', async () => {
      const customOptions = { offset: 10, page: 2 };

      const result = await service.listing(customOptions);

      expect(mockPaginateService.findAllPaginate).toHaveBeenCalledWith(
        {
          ...customOptions,
          model: model.scope(),
        },
        {
          transaction: undefined,
        },
      );
      expect(result).toEqual(mockPaginatedResponse);
    });

    it('should return paginated list of notes with transaction', async () => {
      const mockTransaction = {} as Transaction;
      const paginationOptions = { offset: 20, page: 3 };

      const result = await service.listing(paginationOptions, mockTransaction);

      expect(mockPaginateService.findAllPaginate).toHaveBeenCalledWith(
        {
          ...paginationOptions,
          model: model.scope(),
        },
        {
          transaction: mockTransaction,
        },
      );
      expect(result).toEqual(mockPaginatedResponse);
    });

    it('should handle empty results', async () => {
      const emptyResponse = {
        page: 1,
        nextPage: null,
        prevPage: null,
        offset: 15,
        totalItems: 0,
        itemCount: 15,
        totalPages: 0,
        items: [],
      };

      mockPaginateService.findAllPaginate.mockResolvedValue(emptyResponse);

      const result = await service.listing();

      expect(result).toEqual(emptyResponse);
      expect(result.items).toHaveLength(0);
      expect(result.totalItems).toBe(0);
    });

    it('should handle listing errors', async () => {
      const error = new Error('Database query failed');
      mockPaginateService.findAllPaginate.mockRejectedValue(error);

      await expect(service.listing()).rejects.toThrow('Database query failed');

      expect(mockPaginateService.findAllPaginate).toHaveBeenCalledWith(
        {
          offset: 15,
          page: 1,
          model: model.scope(),
        },
        {
          transaction: undefined,
        },
      );
    });
  });

  describe('edge cases and error handling', () => {
    it('should handle transaction errors in create', async () => {
      const transactionError = new Error('Transaction rolled back');
      const mockTransaction = {} as Transaction;

      const mockInstance = {
        set: jest.fn().mockReturnThis(),
        save: jest.fn().mockRejectedValue(transactionError),
      };

      jest.spyOn(model, 'build').mockReturnValue(mockInstance as any);

      const noteData = {
        title: FakedTitle,
        description: FakedDescription,
      };

      await expect(
        service.create(1, noteData, mockTransaction),
      ).rejects.toThrow('Transaction rolled back');

      expect(mockInstance.save).toHaveBeenCalledWith({
        transaction: mockTransaction,
      });
    });
  });
});
