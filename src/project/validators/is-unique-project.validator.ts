import { Injectable } from '@nestjs/common';
import { ValidatorConstraint } from 'class-validator';
import {
  BaseValidator,
  ValidatorDecorator,
} from '../../helpers/base-validator/base-validator';
import { ProjectRepoService } from '../services/project-repo.service';

@ValidatorConstraint({ name: 'IsUniqueEmail', async: true })
@Injectable()
export class UniqueProjectValidator extends BaseValidator {
  constructor(private projectRepoService: ProjectRepoService) {
    super();
  }

  public async check(value: string): Promise<boolean> {
    const school = await this.projectRepoService.findByName(value);
    return !school;
  }

  message(): string {
    return 'Project with this name already exists';
  }
}

export const IsUniqueProject = ValidatorDecorator(UniqueProjectValidator);
