import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { UtilService } from 'src/app/services/util.service';

@Component({
  selector: 'app-validate-code',
  templateUrl: './validate-code.page.html',
  styleUrls: ['./validate-code.page.scss'],
})
export class ValidateCodePage implements OnInit {
  verificationCode: number;

  constructor(
    private readonly authenticationService: AuthenticationService,
    private readonly router: Router,
    private readonly utilService: UtilService
  ) { }

  ngOnInit() {
  }

  validateCode() {
    this.authenticationService
      .validateEmailCode({
        userId: this.authenticationService.userId,
        code: this.verificationCode,
      })
      .then((rta: any) => {
        console.log(rta);
        if (rta.isSuccess) {
          this.utilService.presentToast(rta.message);
          this.goToEditProfile();
        } else {
          void this.utilService.presentToast('Verifique el código ingresado');
        }
      });
  }

  private goToEditProfile(): void {
    this.goToPage('tabs/home');
  }

  private goToPage(page: string): void {
    this.router.navigate([page]);
  }
}
