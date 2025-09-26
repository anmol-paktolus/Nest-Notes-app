import { Test, TestingModule } from '@nestjs/testing';
import { ProjectController } from './project.controller';
import { ProjectRepoService } from '../services/project-repo.service';
import { CreateProjectDto } from '../dtos/create-project.dto';
import { UpdateProjectDto } from '../dtos/update-project.dto';
import {
  ProjectModel,
  ProjectStatus,
} from '../../databases/models/project.model';
import { Transaction } from 'sequelize';
import { MapToProjectPipe } from '../pipes/map-to-project/map-to-project.pipe';
import { PaginationQueryToNumberPipe } from '../../common/pipes/pagination-query-to-number/pagination-query-to-number.pipe';
import { TransactionProviderService } from '../../transaction-manager/services/transaction-provider/transaction-provider.service';

describe('ProjectController', () => {
  let controller: ProjectController;
  let projectRepoService: ProjectRepoService;
  const dateString = '2025-01-02T00:00:00.000Z';

  const mockProject: ProjectModel = {
    id: 1,
    project_name: 'Test Project',
    project_description: 'Test Description',
    is_vendor_project: true,
    status: ProjectStatus.ACTIVE,
    created_at: new Date(dateString),
    updated_at: new Date(dateString),
    deleted_at: null,
  } as ProjectModel;

  const mockPaginatedResponse = {
    page: 1,
    nextPage: null,
    prevPage: null,
    offset: 15,
    totalItems: 2,
    itemCount: 15,
    totalPages: 1,
    items: [
      mockProject,
      {
        id: 2,
        project_name: 'Second Project',
        project_description: 'Second Description',
        is_vendor_project: false,
        status: ProjectStatus.ACTIVE,
        created_at: new Date(dateString),
        updated_at: new Date(dateString),
        deleted_at: null,
      } as ProjectModel,
    ],
  };

  const mockProjectRepoService = {
    create: jest.fn(),
    listing: jest.fn(),
    update: jest.fn(),
  };

  const mockMapToProjectPipe = {
    transform: jest.fn(),
  };

  const mockPaginationQueryToNumberPipe = {
    transform: jest.fn(),
  };

  const mockTransactionProviderService = {
    transactionService: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProjectController],
      providers: [
        {
          provide: ProjectRepoService,
          useValue: mockProjectRepoService,
        },
        {
          provide: TransactionProviderService,
          useValue: mockTransactionProviderService,
        },
        {
          provide: MapToProjectPipe,
          useValue: mockMapToProjectPipe,
        },
        {
          provide: PaginationQueryToNumberPipe,
          useValue: mockPaginationQueryToNumberPipe,
        },
      ],
    }).compile();

    controller = module.get<ProjectController>(ProjectController);
    projectRepoService = module.get<ProjectRepoService>(ProjectRepoService);

    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Controller Initialization', () => {
    it('should be defined', () => {
      expect(controller).toBeDefined();
    });

    it('should have projectRepoService injected', () => {
      expect(projectRepoService).toBeDefined();
    });
  });

  describe('create', () => {
    const createProjectDto: CreateProjectDto = {
      project_name: 'New Project',
      project_description: 'New Project Description',
      is_vendor_project: true,
      status: ProjectStatus.ACTIVE,
    };

    it('should create a new project successfully', async () => {
      const mockTransaction = {} as Transaction;
      mockProjectRepoService.create.mockResolvedValue(mockProject);

      const result = await controller.create(createProjectDto, mockTransaction);

      expect(projectRepoService.create).toHaveBeenCalledTimes(1);
      expect(projectRepoService.create).toHaveBeenCalledWith(
        createProjectDto,
        mockTransaction,
      );
      expect(result).toEqual(mockProject);
    });

    it('should create project without transaction', async () => {
      mockProjectRepoService.create.mockResolvedValue(mockProject);

      const result = await controller.create(createProjectDto);

      expect(projectRepoService.create).toHaveBeenCalledWith(
        createProjectDto,
        undefined,
      );
      expect(result).toEqual(mockProject);
    });

    it('should handle creation errors', async () => {
      const error = new Error('Database connection failed');
      mockProjectRepoService.create.mockRejectedValue(error);

      await expect(controller.create(createProjectDto)).rejects.toThrow(
        'Database connection failed',
      );
      expect(projectRepoService.create).toHaveBeenCalledWith(
        createProjectDto,
        undefined,
      );
    });
  });

  describe('index', () => {
    beforeEach(() => {
      mockProjectRepoService.listing.mockResolvedValue(mockPaginatedResponse);
    });

    it('should return paginated projects with default parameters', async () => {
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

      expect(projectRepoService.listing).toHaveBeenCalledTimes(1);
      expect(projectRepoService.listing).toHaveBeenCalledWith(
        { offset, page },
        mockTransaction,
      );
      expect(result).toEqual(mockPaginatedResponse);
    });

    it('should return paginated projects without transaction', async () => {
      const offset = 10;
      const page = 2;
      const isAll = false;

      const result = await controller.index(offset, page, isAll);

      expect(projectRepoService.listing).toHaveBeenCalledWith(
        { offset, page },
        undefined,
      );
      expect(result).toEqual(mockPaginatedResponse);
    });

    it('should return all projects when isAll is true', async () => {
      const offset = 15;
      const page = 1;
      const isAll = true;
      const mockTransaction = {} as Transaction;

      const mockCountResponse = {
        ...mockPaginatedResponse,
        totalItems: 50,
      };

      mockProjectRepoService.listing
        .mockResolvedValueOnce(mockCountResponse)
        .mockResolvedValueOnce({
          ...mockPaginatedResponse,
          offset: 50,
          totalItems: 50,
        });

      const result = await controller.index(
        offset,
        page,
        isAll,
        mockTransaction,
      );

      expect(projectRepoService.listing).toHaveBeenCalledTimes(2);

      expect(projectRepoService.listing).toHaveBeenNthCalledWith(
        1,
        { offset: 1, page: 1 },
        mockTransaction,
      );

      expect(projectRepoService.listing).toHaveBeenNthCalledWith(
        2,
        { offset: 50, page: 1 },
        mockTransaction,
      );

      expect(result.offset).toBe(50);
    });

    it('should handle listing errors', async () => {
      const error = new Error('Database query failed');
      mockProjectRepoService.listing.mockRejectedValue(error);

      await expect(controller.index(15, 1, false)).rejects.toThrow(
        'Database query failed',
      );
    });
  });

  describe('getOne', () => {
    it('should return a single project', async () => {
      const result = await controller.getOne(mockProject);

      expect(result).toEqual(mockProject);
    });

    it('should work with projects having null descriptions', async () => {
      // Arrange
      const projectWithNullDescription = {
        ...mockProject,
        project_description: null,
      } as ProjectModel;

      // Act
      const result = await controller.getOne(projectWithNullDescription);

      // Assert
      expect(result).toEqual(projectWithNullDescription);
      expect(result.project_description).toBeNull();
    });
  });

  describe('update', () => {
    const updateProjectDto: UpdateProjectDto = {
      project_name: 'Updated Project Name',
      project_description: 'Updated Description',
      is_vendor_project: false,
      status: ProjectStatus.INACTIVE,
    };

    const updatedProject = {
      ...mockProject,
      ...updateProjectDto,
      updated_at: new Date(dateString),
    };

    it('should update project successfully', async () => {
      const mockTransaction = {} as Transaction;
      mockProjectRepoService.update.mockResolvedValue(updatedProject);

      const result = await controller.update(
        mockProject,
        updateProjectDto,
        mockTransaction,
      );

      expect(projectRepoService.update).toHaveBeenCalledTimes(1);
      expect(projectRepoService.update).toHaveBeenCalledWith(
        updateProjectDto,
        mockProject,
        mockTransaction,
      );
      expect(result).toEqual(updatedProject);
    });

    it('should handle partial updates', async () => {
      const partialUpdateDto = {
        project_name: 'Only Name Updated',
      } as UpdateProjectDto;

      const partiallyUpdatedProject = {
        ...mockProject,
        project_name: 'Only Name Updated',
        updated_at: new Date('2025-01-02T00:00:00.000Z'),
      };

      mockProjectRepoService.update.mockResolvedValue(partiallyUpdatedProject);

      const result = await controller.update(mockProject, partialUpdateDto);

      expect(projectRepoService.update).toHaveBeenCalledWith(
        partialUpdateDto,
        mockProject,
        undefined,
      );
      expect(result).toEqual(partiallyUpdatedProject);
    });

    it('should handle null project description in updates', async () => {
      const updateWithNullDescription = {
        ...updateProjectDto,
        project_description: null,
      };

      const updatedProjectWithNullDesc = {
        ...updatedProject,
        project_description: null,
      };

      mockProjectRepoService.update.mockResolvedValue(
        updatedProjectWithNullDesc,
      );

      const result = await controller.update(
        mockProject,
        updateWithNullDescription,
      );

      expect(result.project_description).toBeNull();
      expect(projectRepoService.update).toHaveBeenCalledWith(
        updateWithNullDescription,
        mockProject,
        undefined,
      );
    });
  });

  describe('Method Parameter Validation', () => {
    it('should accept valid CreateProjectDto', async () => {
      const validDto: CreateProjectDto = {
        project_name: 'Valid Project',
        project_description: 'Valid Description',
        is_vendor_project: false,
        status: ProjectStatus.ACTIVE,
      };

      mockProjectRepoService.create.mockResolvedValue(mockProject);

      await controller.create(validDto);

      expect(projectRepoService.create).toHaveBeenCalledWith(
        validDto,
        undefined,
      );
    });
  });
});
