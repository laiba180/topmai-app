import { TypeCodeValidationEnum } from './enums/type-code-validation-enum';

export class ChangeForgottenPassword {
    userLogin: string;
    code: string;
    password: string;
    type: TypeCodeValidationEnum;
}
