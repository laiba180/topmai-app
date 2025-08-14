import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ModalController, Platform } from '@ionic/angular';
import { EditProfilePage } from 'src/app/authentication/edit-profile/edit-profile.page';
import { PhoneCode } from 'src/app/models/phone-code.model';
import { SocialTypeEnum } from 'src/app/models/enums/social-type-enum.model';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { NotificationService } from 'src/app/services/notification.service';
import { UtilService } from 'src/app/services/util.service';
import { UserTokenData } from 'src/app/models/user.model';
import OneSignal from 'onesignal-cordova-plugin';
import { SignInWithApple } from '@capacitor-community/apple-sign-in';
import { ProfileService } from '../../services/profile/profile.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss', '../authentication.page.scss'],
})
export class LoginPage implements OnInit {
  isShowingPassword: boolean;
  isUserUsingPhone: boolean;
  userLogin: string;
  userPassword: string;
  userPhoneCode: string;
  phoneCodes: PhoneCode[];
  iphone: boolean;
  usePhoneLogin: boolean = true;
  userPhoneNumber: string = '';
  showPasswordField: boolean = false;
  userName: string;
  showRegisterFields: boolean = false;
  hideInitialFields: boolean = false;

  constructor(
    private readonly utilService: UtilService,
    private readonly authenticationService: AuthenticationService,
    private readonly notificationService: NotificationService,
    private readonly httpClient: HttpClient,
    private readonly modalController: ModalController,
    private readonly router: Router,
    private platform: Platform,
    private profileService: ProfileService
  ) {
    this.isShowingPassword = false;
    this.isUserUsingPhone = false;
    this.iphone = false;
  }

  ngOnInit() {


    if (this.platform.is('ios')) {
      this.iphone = true;

    }
    this.httpClient
      .get('assets/codes.json')
      .subscribe((phoneCodes: PhoneCode[]) => {
        this.phoneCodes = phoneCodes;
        this.userPhoneCode = '+52';
      });
  }

  checkIfUserIsUsingPhone() {
    if (this.userLogin.length > 0) {
      this.isUserUsingPhone = /^\d+$/.test(this.userLogin);
    } else {
      this.isUserUsingPhone = false;
    }
  }
  toggleLoginMethod() {
    this.usePhoneLogin = !this.usePhoneLogin;
    this.userLogin = ''; // Limpia el campo al cambiar entre teléfono y correo
  }

  updatePhonePrefix() {
    this.userLogin = ''; // Evita que el usuario modifique el prefijo
  }
  showingData() {

    let type = this.usePhoneLogin ? 2 : 1;
    let user = this.usePhoneLogin ? this.userPhoneCode + this.userPhoneNumber : this.userLogin;

    this.authenticationService.validateUserExist(user, type)
      .then(async (data: any) => {

        if (data.IsSuccess) {

          this.showPasswordField = true;
          this.showRegisterFields = false;
          this.hideInitialFields = true; // Ocultar campos iniciales

        }
      })
      .catch((error) => {

        if (error?.error?.Error === "Usuario no encontrado en la base de datos.") {

          this.showPasswordField = false;
          this.showRegisterFields = false;
          this.hideInitialFields = false; // Ocultar campos iniciales
          this.router.navigate(['authentication/register'], { state: { usuario: user, tipo: type, prefijo: this.userPhoneCode, numero: this.userPhoneNumber } });

        }
      });
  }

  async login() {
    const isnum = /^\d+$/.test(this.userLogin);
    this.userLogin = isnum
      ? this.userPhoneCode + this.userLogin
      : this.userLogin;

    let user = this.usePhoneLogin ? this.userPhoneCode + this.userPhoneNumber : this.userLogin;

    await this.utilService.loading18segundos('Iniciando sesión...');

    this.authenticationService
      .login(user, this.userPassword)
      .then(async (data: any) => {
        this.utilService.closeLoading();
        /*
        OneSignal.Notifications.requestPermission(true).then((success: Boolean) => {
          
        }
          */
        this.notificationService.initNotification();

        await this.profileService.getUserProfile(true);
        this.profileService.resetRefreshProfileFlag();

        this.profileService.triggerRefreshProfile();


        this.goToPage('tabs/home');

        //this.goToAboutMe();
      })
      .catch((error) => {

        if (error) {
          void this.utilService.closeLoading();
          void this.utilService.presentToast(error?.error?.error);
        }
      });
  }
  register() {

  }
  goToAboutMe(): void {
    this.goToPage('tabs/about-me');
  }

  goToRegister(): void {
    this.goToPage('authentication/register');
  }

  goToForgetPassword(): void {
    this.goToPage('authentication/forget-password');
  }

  async googleSignIn(): Promise<void> {
    this.utilService.loading18segundos('Conexión...');

    const { 0: userApi, 1: signInMessage } = await this.authenticationService.googleLogin();


    if (signInMessage === 'popup_closed_by_user') {
      this.utilService.presentToast(
        'La conexión con google ha sido cancelada.'
      );
    } else if (signInMessage === 'Usuario no encontrado') {

      const registroExitoso = await this.authenticationService.socialRegister(userApi, SocialTypeEnum.Google);

      if (registroExitoso) {
        this.goToPage('tabs/home');

        //this.editUserProfile();
      } else {
        this.utilService.presentToast('No se pudo completar el registro con Google. Intenta nuevamente.');
        this.authenticationService.logout();
        await this.authenticationService.googleSignOut();

        this.goToPage('authentication/login');

      }
    } else {

      this.utilService.presentToast(
        signInMessage
      );
      /*
      OneSignal.Notifications.requestPermission(true).then((success: Boolean) => {
        
      })
        */
      this.notificationService.initNotification();

      await this.profileService.getUserProfile(true);
      this.profileService.resetRefreshProfileFlag();

      this.profileService.triggerRefreshProfile();

      this.goToPage('tabs/home');
    } this.utilService.closeLoading();
  }

  async appleSignIn(): Promise<void> {
    this.utilService.loading18segundos('Conexión...');

    const { 0: userApi, 1: signInMessage } = await this.authenticationService.appleLogin();
    console.log(userApi)

    if (signInMessage === 'popup_closed_by_user') {
      this.utilService.presentToast(
        'La conexión con Apple ha sido cancelada.'
      );
    } else if (signInMessage === 'Usuario no encontrado') {
      try {
        const registroExitoso = await this.authenticationService.socialRegister(
          userApi,
          SocialTypeEnum.Apple
        );

        if (registroExitoso) {
          this.goToPage('tabs/home');
          //this.editUserProfile();
        }
      } catch (error) {
        console.log('error')

        console.log(error)
        if (error?.error?.error === 'El usuario ya se encuentran registrados en el sistema') {
          console.log('si entro')
          try {
            const user = {
              name: userApi.name,
              lastName: userApi.lastName,
              email: userApi.email,
              id: userApi.id,
              imagen: '',
            };
            await this.authenticationService.resignInWithApple(
              user
            );
            this.goToPage('tabs/home');
          } catch (loginError) {
            console.error('Error al hacer login después de detectar usuario existente:', loginError);
          }
        } else {
          console.error('Error al registrar usuario:', error);
        }
      }
    }
    else {

      this.utilService.presentToast(
        signInMessage
      );
      /*
      OneSignal.Notifications.requestPermission(true).then((success: Boolean) => {
        
      });
      this.notificationService.initNotification();
      */
      this.goToPage('tabs/home');
    }
    this.utilService.closeLoading();
  }


  async facebookSignIn(): Promise<void> {
    this.utilService.loading18segundos('Conexión...');

    const { 0: userApi, 1: signInMessage } = await this.authenticationService.facebookLogin();


    if (signInMessage === 'popup_closed_by_user') {
      this.utilService.presentToast(
        'La conexión con Facebook ha sido cancelada.'
      );
    } else if (signInMessage === 'Usuario no encontrado') {


      if (
        await this.authenticationService.socialRegister(
          userApi,
          SocialTypeEnum.Facebook
        )
      ) {
        this.goToPage('tabs/home');

        //this.editUserProfile();
      }
    } else {

      this.utilService.presentToast(
        signInMessage
      );
      this.goToPage('tabs/home');
    }
    this.utilService.closeLoading();
  }

  async checkLoginStatus() {
    try {
      const result = null;

      if (result.accessToken) {

      } else {

      }
    } catch (error) {

    }
  }

  private async editUserProfile() {
    const modal = await this.modalController.create({
      component: EditProfilePage,
    });
    modal.onDidDismiss().then((data: any) => {

      if (data.data === 'reconsultarperfil') {
        /*
        this.notificationService.initNotification();
        */
      }
    });
    return await modal.present();
  }

  private goToPage(page: string) {
    this.router.navigate([page]);
  }
  emailSignIn() {

  }
}
