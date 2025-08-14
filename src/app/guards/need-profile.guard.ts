
import { inject } from '@angular/core';
import { isNil } from 'lodash';
import { Router } from '@angular/router';
import { ProfileService } from '../services/profile/profile.service';

export const needProfileGuard = async () => {
    const profileService = inject(ProfileService);
    const router = inject(Router);

    const hasNotProfile = isNil(await profileService.getUserProfile());
    console.log(hasNotProfile);
    if (hasNotProfile) {
        router.navigate(['authentication/edit-profile']);
        return false;
    }
    return true;
};
