import { inject } from '@angular/core';
import { AuthenticationService } from '../services/authentication.service';
import { isNil } from 'lodash';
import { Router } from '@angular/router';

export const authGuard = () => {
  const authenticationService = inject(AuthenticationService);
  const router = inject(Router);
  console.log(authenticationService.userToken);
  const isNotConnected = isNil(authenticationService.userToken);
  console.log(isNotConnected);
  if (isNotConnected) {
    router.navigate(['authentication/login']);
    return false;
  }
  return true;
};
