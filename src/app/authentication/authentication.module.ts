import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';
import { AuthenticationPageRoutingModule } from './authentication-routing.module';
import { AuthenticationPage } from './authentication.page';
import { LoginPage } from './login/login.page';
import { RegisterPage } from './register/register.page';
import { ValidateCodePage } from './validate-code/validate-code.page';
import { EditProfilePage } from './edit-profile/edit-profile.page';
import { ForgetPasswordPage } from './forget-password/forget-password.page';
import { ResetPasswordPage } from './reset-password/reset-password.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    AuthenticationPageRoutingModule,
    ReactiveFormsModule,
    TranslateModule
  ],
  declarations: [
    AuthenticationPage,
    LoginPage,
    RegisterPage,
    ValidateCodePage,
    EditProfilePage,
    ForgetPasswordPage,
    ResetPasswordPage
  ],
})
export class AuthenticationPageModule { }
