import { Injectable } from '@nestjs/common';
import { ValidatorConstraint } from 'class-validator';
import {
  BaseValidator,
  ValidatorDecorator,
} from '../../helpers/base-validator/base-validator';

@ValidatorConstraint({ async: true, name: 'IsNotEmptyString' })
@Injectable()
export class IsNotEmptyStringValidator extends BaseValidator {
  constructor() {
    super();
  }
  public async check(value: string): Promise<boolean> {
    if (!value) {
      return true;
    }
    return !!value ? value.trim().length > 0 : true;
  }

  public message(): string {
    return `String can not made only of whitespaces`;
  }
}
export const IsNotEmptyString = ValidatorDecorator(IsNotEmptyStringValidator);
