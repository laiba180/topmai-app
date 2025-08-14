import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Route, Router } from '@angular/router';
import { ChangeForgottenPassword } from 'src/app/models/change-forgotten-password.model';
import { TypeCodeValidationEnum } from 'src/app/models/enums/type-code-validation-enum';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { UtilService } from 'src/app/services/util.service';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.page.html',
  styleUrls: ['./reset-password.page.scss', '../authentication.page.scss'],
})
export class ResetPasswordPage {
  formResetPassword: FormGroup;
  isShowingPassword: boolean;
  isShowingConfirmPassword: boolean;

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly authenticationService: AuthenticationService,
    private readonly router: Router,
    private readonly utilService: UtilService,
    private readonly route: ActivatedRoute
  ) {
    this.isShowingPassword = false;
    this.isShowingConfirmPassword = false;

    const userLogin = this.route.snapshot.paramMap.get('userLogin');
    if (!userLogin) {
      this.goToPage('authentication/forget-password');
    }

    this.formResetPassword = this.formBuilder.group(
      {
        userLogin: [userLogin, Validators.required],
        code: ['', Validators.required],
        password: [
          '',
          [
            Validators.required,
            Validators.minLength(6)
          ],
        ],
        confirmPassword: [
          '', [Validators.required],
        ],
      },
      { validators: this.checkPasswords }
    );
  }

  checkPasswords(group: FormGroup) {
    const password = group.get('password').value;
    const confirmPassword = group.get('confirmPassword').value;

    return password === confirmPassword ? null : { notSame: true };
  }

  async changePassword() {
    if (this.formResetPassword.invalid) {
      return;
    }

    const formValue = this.formResetPassword.value;

    const data: ChangeForgottenPassword = {
      userLogin: formValue.userLogin,
      code: formValue.code,
      password: formValue.password,
      type: formValue.userLogin.startsWith('+') ? TypeCodeValidationEnum.Phone : TypeCodeValidationEnum.Email
    };

    await this.utilService.loading18segundos('Validando datos...');
    try {
      await this.authenticationService
        .changeForgottenPassword(data);
      await this.utilService.presentToast(
        'Contraseña actualizada con éxito...'
      );
      await this.utilService.closeLoading();
      this.goToPage('authentication/login');
    } catch (error) {
      console.log(error);
      if (error.error === 'El código ingresado no coincide con el generado, por favor vuelva a intentarlo.') {
        await this.utilService.presentToast(
          'El código ingresado no coincide'
        );
      }

      await this.utilService.closeLoading();
    }
  }

  private goToPage(page: string) {
    this.router.navigate([page]);
  }
}
