import { inject } from '@angular/core';
import { AuthenticationService } from '../services/authentication.service';
import { isNil } from 'lodash';
import { Router } from '@angular/router';

export const anonymousGuard = () => {
  const authenticationService = inject(AuthenticationService);
  const router = inject(Router);

  const isNotConnected = isNil(authenticationService.userToken);
  if (!isNotConnected) {
    router.navigate(['/authentication/connected']);
    return false;
  }
  return true;
};
