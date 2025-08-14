import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../services/api.service';
import { AuthenticationService } from '../services/authentication.service';
import { ProfileService } from '../services/profile/profile.service';
import { NotificationService } from 'src/app/services/notification.service';
import OneSignal from 'onesignal-cordova-plugin';
import { HttpCancelInterceptor } from '../interceptors/http-cancel.interceptor';  // Importa el interceptor

@Component({
  selector: 'app-authentication',
  templateUrl: './authentication.page.html',
  styleUrls: ['./authentication.page.scss'],
})
export class AuthenticationPage {
  constructor(
    private readonly router: Router,
    private readonly authenticationService: AuthenticationService,
    private readonly profileService: ProfileService,
    private readonly notificationService: NotificationService,
    private readonly apiService: ApiService,
    private readonly httpCancelInterceptor: HttpCancelInterceptor
  ) {
  }

  gotohome() {
    this.router.navigate([`tabs/home`]);
  }

  logout() {
    const data = {
      id: localStorage.getItem('uid'),
    };
    
    this.apiService.disconnectOneSignal(data).subscribe(
      () => {
        
        
      },
      (err) => {
        
      }
    );
    OneSignal.User.getOnesignalId().then(userId => {
      
      const connectionId = userId;
      this.notificationService.deleteOneSignalUser(connectionId);
      this.notificationService.logout();
    }).catch(error => {
      
    });

    


    this.profileService.clearUserProfile();
    this.authenticationService.logout();
    
  
  
    this.goToLogin();
    this.httpCancelInterceptor.cancelAllRequests();

  }

  goToHome() {
    this.goToPage('tabs/home');
  }

  private goToLogin(): void {
    this.goToPage('authentication/login');
  }

  private goToPage(page: string): void {
    this.router.navigate([page]);
  }
}
