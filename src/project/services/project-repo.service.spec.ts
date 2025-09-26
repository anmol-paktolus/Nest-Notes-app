import { Test, TestingModule } from '@nestjs/testing';
import { ProjectRepoService } from './project-repo.service';
import {
  ProjectModel,
  ProjectStatus,
} from '../../databases/models/project.model';
import { getModelToken } from '@nestjs/sequelize';
import { PaginateService } from 'nestjs-sequelize-paginate';

const FakedName = 'Project Name';

describe('ProjectRepoService', () => {
  let service: ProjectRepoService;

  const model: typeof ProjectModel = {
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
        ProjectRepoService,
        {
          provide: PaginateService,
          useValue: mockPaginateService,
        },
        {
          provide: getModelToken(ProjectModel),
          useValue: model,
        },
      ],
    }).compile();

    service = module.get<ProjectRepoService>(ProjectRepoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return project model by name when found', async () => {
    const projectModel: ProjectModel = {
      id: 1,
      project_name: FakedName,
    } as any;

    const findOneSpy = jest
      .spyOn(model, 'findOne')
      .mockResolvedValueOnce(projectModel);

    const transaction = null;

    const result = await service.findByName(
      projectModel.project_name,
      transaction,
    );

    expect(result).toEqual(projectModel);
    expect(findOneSpy).toHaveBeenCalledWith({
      where: { project_name: projectModel.project_name },
      transaction,
    });
  });

  it('should return paginated list of projects', async () => {
    const mockPaginatedResponse = {
      page: 1,
      nextPage: null,
      prevPage: null,
      offset: 15,
      totalItems: 4,
      itemCount: 15,
      totalPages: 1,
      items: [
        {
          id: '1',
          project_name: 'Paktolus',
          project_description: 'string',
          is_vendor_project: true,
          status: 'active',
          created_at: '2025-09-23T14:49:59.247Z',
          updated_at: '2025-09-24T06:13:23.376Z',
          deleted_at: null,
        },
        {
          id: '2',
          project_name: 'New Project for testing',
          project_description: 'description should be there',
          is_vendor_project: true,
          status: 'active',
          created_at: '2025-09-24T06:42:26.694Z',
          updated_at: '2025-09-24T06:42:26.694Z',
          deleted_at: null,
        },
      ],
    };

    mockPaginateService.findAllPaginate.mockResolvedValue(
      mockPaginatedResponse,
    );

    const paginationOptions = { offset: 15, page: 1 };
    const result = await service.listing(paginationOptions);

    expect(mockPaginateService.findAllPaginate).toHaveBeenCalledWith(
      {
        ...paginationOptions,
        model: model.scope(),
      },
      {
        transaction: undefined,
      },
    );
    expect(result).toEqual(mockPaginatedResponse);
    expect(result.items).toHaveLength(2);
    expect(result.totalItems).toBe(4);
    expect(result.page).toBe(1);
  });

  it('should create a new project', async () => {
    const projectData = {
      project_name: 'Test Project',
      is_vendor_project: false,
      status: ProjectStatus.ACTIVE,
      project_description: 'Test description',
    };

    const savedProject: ProjectModel = {
      id: 1,
      ...projectData,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
    } as ProjectModel;

    const mockInstance = {
      set: jest.fn().mockReturnThis(),
      save: jest.fn().mockResolvedValue(savedProject),
    };

    jest.spyOn(model, 'build').mockReturnValue(mockInstance as any);

    const result = await service.create(projectData);

    expect(model.build).toHaveBeenCalled();
    expect(mockInstance.set).toHaveBeenCalledWith(projectData);
    expect(mockInstance.save).toHaveBeenCalledWith({ transaction: undefined });
    expect(result).toEqual(savedProject);
  });

  it('should find project by id or fail', async () => {
    const projectModel: ProjectModel = {
      id: 1,
      project_name: FakedName,
    } as any;

    const findSpy = jest
      .spyOn(model, 'findByPk')
      .mockResolvedValue(projectModel);

    const transaction = null;

    expect(await service.findOrFail(projectModel.id, transaction)).toEqual(
      projectModel,
    );

    expect(findSpy).toHaveBeenCalledWith(projectModel.id, {
      rejectOnEmpty: true,
      transaction,
    });
  });

  it('should update project', async () => {
    const updateData = {
      project_name: 'Updated Project Name',
      status: ProjectStatus.INACTIVE,
    };

    const existingProject = {
      id: 1,
      project_name: 'Old Name',
      status: 'active',
      set: jest.fn().mockReturnThis(),
      save: jest.fn(),
    } as any;

    const updatedProject = {
      ...existingProject,
      ...updateData,
    };

    existingProject.save.mockResolvedValue(updatedProject);

    const result = await service.update(updateData, existingProject);

    expect(existingProject.set).toHaveBeenCalledWith(updateData);
    expect(existingProject.save).toHaveBeenCalledWith({
      transaction: undefined,
    });
    expect(result).toEqual(updatedProject);
  });
});
