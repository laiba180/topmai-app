import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PhoneCode } from 'src/app/models/phone-code.model';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { UtilService } from 'src/app/services/util.service';

@Component({
  selector: 'app-forget-password',
  templateUrl: './forget-password.page.html',
  styleUrls: ['./forget-password.page.scss'],
})
export class ForgetPasswordPage implements OnInit {
  userLogin: string;
  userPhoneCode: string;
  isUserUsingPhone: boolean;
  phoneCodes: PhoneCode[];

  constructor(
    private readonly httpClient: HttpClient,
    private readonly router: Router,
    private readonly authenticationService: AuthenticationService,
    private readonly utilService: UtilService
  ) {
    this.isUserUsingPhone = false;
  }

  ngOnInit() {
    this.httpClient
      .get('assets/codes.json')
      .subscribe((phoneCodes: PhoneCode[]) => {
        this.phoneCodes = phoneCodes;
        this.userPhoneCode = '+52';
      });
  }

  checkIfUserIsUsingPhone(): void {
    if (this.userLogin.length > 0) {
      this.isUserUsingPhone = /^\d+$/.test(this.userLogin);
    } else {
      this.isUserUsingPhone = false;
    }
  }

  sendResetPasswordCode(): void {
    let codeRequest: Promise<any>;

    this.utilService.loading2segundos(
      'Enviando código de verificación...'
    );

    if (this.isUserUsingPhone) {
      const numeroCelular = this.userPhoneCode + this.userLogin;
      codeRequest = this.authenticationService.generarCodePhone(numeroCelular);
    } else {
      codeRequest = this.authenticationService.generarCodeEmailByEmail(this.userLogin);
    }

    codeRequest.then(
      (data: any) => {
        void this.utilService.presentToast(data.message);
        this.goToResetPassword();
      }).catch(async (error: any) => {
        if (error.error.message.includes('El usario esta registrado con')) {
          await this.utilService.presentToast(error.error.message);
        }
      }).then(() => {
        this.utilService.closeLoading();
      }
      );
  }

  goToLogin(): void {
    this.goToPage('authentication/login');
  }

  private goToResetPassword(): void {
    this.goToPage(`authentication/reset-password/${this.userLogin}`);
  }

  private goToPage(page: string): void {
    this.router.navigate([page]);
  }

}
