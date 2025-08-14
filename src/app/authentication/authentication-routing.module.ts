import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { AuthenticationPage } from './authentication.page';
import { LoginPage } from './login/login.page';
import { authGuard } from '../guards/auth.guard';
import { anonymousGuard } from '../guards/anonymous.guard';
import { RegisterPage } from './register/register.page';
import { ValidateCodePage } from './validate-code/validate-code.page';
import { EditProfilePage } from './edit-profile/edit-profile.page';
import { ForgetPasswordPage } from './forget-password/forget-password.page';
import { ResetPasswordPage } from './reset-password/reset-password.page';

const routes: Routes = [
  {
    path: 'connected',
    component: AuthenticationPage,
    canActivate: [authGuard],
  },
  {
    path: 'login',
    component: LoginPage,
    canActivate: [anonymousGuard],
  },
  {
    path: 'register',
    component: RegisterPage,
    canActivate: [anonymousGuard],
  },
  {
    path: 'validate-code',
    component: ValidateCodePage,
    canActivate: [authGuard],
  },
  {
    path: 'edit-profile',
    component: EditProfilePage,
    canActivate: [authGuard],
  },
  {
    path: 'forget-password',
    component: ForgetPasswordPage,
    canActivate: [anonymousGuard],
  },
  {
    path: 'reset-password/:userLogin',
    component: ResetPasswordPage,
    canActivate: [anonymousGuard],
  },
  {
    path: '**',
    redirectTo: 'login',
    pathMatch: 'full'
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AuthenticationPageRoutingModule { }
