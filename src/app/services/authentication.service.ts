import { Injectable } from '@angular/core';
import { SocialLogin } from '@capgo/capacitor-social-login';

import { UtilService } from './util.service';
import {
  UserSocialRequest,
  UserRegisterData,
  UserTokenData,
  UserValidationCode,
  UserData,
} from '../models/user.model';
import { LocalStorageKeyEnum } from '../models/enums/local-storage-key-enum';
import { SocialTypeEnum } from '../models/enums/social-type-enum.model';
import { environment } from 'src/environments/environment';
import { lastValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ApiResponse } from '../models/api-response.model';
import { isNil } from 'lodash';


import { GlobalEventService } from './global-event.service';
import { ChangeForgottenPassword } from '../models/change-forgotten-password.model';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { SignInWithApple, SignInWithAppleOptions, SignInWithAppleResponse } from '@capacitor-community/apple-sign-in';
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult, signInWithCredential, OAuthProvider, FacebookAuthProvider, signInWithPopup } from 'firebase/auth';
import { Platform } from '@ionic/angular';
import { InAppBrowser } from '@awesome-cordova-plugins/in-app-browser/ngx';
import { Capacitor } from '@capacitor/core';

@Injectable({
  providedIn: 'root',
})
export class AuthenticationService {
  private userTokenData: UserTokenData;
  private userData: UserData;
  private baseUrl = environment.baseUrl;
  public confirmationResult: any;
  private auth = getAuth(); // Inicializar Firebase Auth

  constructor(
    private readonly utilService: UtilService,
    private readonly httpClient: HttpClient,
    private readonly globalEventService: GlobalEventService,
    private afAuth: AngularFireAuth,
    private iab: InAppBrowser, // 👈 Inyectar InAppBrowser
    private platform: Platform
  ) { }

  private get userTokenInformation(): UserTokenData {
    if (!this.userTokenData) {
      const userTokenStored = localStorage.getItem(
        LocalStorageKeyEnum.UserTokenInformation
      );
      if (userTokenStored) {
        this.userTokenData = JSON.parse(userTokenStored);
      }
    }
    return this.userTokenData;
  }

  private set userTokenInformation(userToken: UserTokenData) {
    this.userTokenData = userToken;
    localStorage.setItem(
      LocalStorageKeyEnum.UserTokenInformation,
      JSON.stringify(userToken)
    );
    localStorage.setItem('uid', userToken.idUser);
  }

  private get currentUserData(): UserData {
    if (!this.userData) {
      const userDataStored = localStorage.getItem(LocalStorageKeyEnum.UserData);
      if (userDataStored) {
        this.userData = JSON.parse(userDataStored);
      }
    }
    return this.userData;
  }

  private set currentUserData(userData: UserData) {
    this.userData = userData;
    localStorage.setItem(
      LocalStorageKeyEnum.UserData,
      JSON.stringify(userData)
    );
  }

  get userId(): string {
    if (isNil(this.userTokenInformation)) {
      return null;
    }

    return this.userTokenInformation.idUser;
  }

  get userToken(): string {
    if (isNil(this.userTokenInformation)) {
      return null;
    }
    return this.userTokenInformation.token;
  }

  get userPhone(): string {
    if (isNil(this.userData)) {
      return null;
    }
    return this.userData.phone;
  }

  async getCurrentUser(forceRefresh: boolean = false): Promise<UserData> {
    if (!forceRefresh && this.currentUserData) {
      return this.currentUserData;
    }

    const url = this.baseUrl + `User/get?idUser=${this.userId}`;
    try {
      const userResult = await lastValueFrom(
        this.httpClient.get<ApiResponse<UserData>>(url)
      );
      this.currentUserData = userResult.result;
      return this.currentUserData;
    } catch (error) {
      console.error('Error while trying to retrieve user data', error);
    }
  }

  login(userEmail: string, userPassword: string): Promise<boolean> {
    const datalogin = {
      accessData: userEmail,
      password: userPassword,
    };

    const url = this.baseUrl + 'User/login';
    console.log(url);
    return lastValueFrom(
      this.httpClient.post<UserTokenData>(url, datalogin)
    ).then((userToken: UserTokenData) => {
      this.userTokenInformation = userToken;
      console.log(userToken);
      return true;
    });
  }

  async register(userRegisterData: UserRegisterData): Promise<boolean> {
    console.log(this.baseUrl)
    const url = this.baseUrl + 'User/create';
    console.log(url)
    return lastValueFrom(
      this.httpClient.post<ApiResponse<UserTokenData>>(url, userRegisterData)
    ).then((registerReponse: ApiResponse<UserTokenData>) => {
      this.userTokenInformation = registerReponse.result;
      return true;
    });
  }

  generateCodeEmailByUserId(idUser: string): Promise<ApiResponse<boolean>> {
    console.log(idUser);
    const url =
      this.baseUrl +
      'CodeValidation/GenerateCodeEmailByIdUser?idUser=' +
      idUser;
    return lastValueFrom(this.httpClient.get<ApiResponse<boolean>>(url));
  }

  generarCodeEmailByEmail(email: string): Promise<ApiResponse<boolean>> {
    const url =
      this.baseUrl + 'CodeValidation/GenerateCodeEmailByEmail?email=' + email;
    return lastValueFrom(this.httpClient.get<ApiResponse<boolean>>(url));
  }
  validateUserExist(userLogin: string, type: number): Promise<any> {
    const data = {
      userLogin: userLogin,
      type: type,

    };

    const url = this.baseUrl + 'User/verifyUser';
    return lastValueFrom(this.httpClient.post(url, data));
  }
  generarCodePhone(numeroCelular: string): Promise<ApiResponse<boolean>> {
    const url =
      this.baseUrl +
      'CodeValidation/GenerateCodePhoneByPhone?phone=' +
      numeroCelular;
    return lastValueFrom(this.httpClient.get<ApiResponse<boolean>>(url));
  }

  validateUser(userId: string, userPassword: string): Promise<any> {
    const data = {
      id: userId,
      validated: true,
      role: localStorage.getItem('rol'),
      password: userPassword,
    };

    const url = this.baseUrl + 'User/edit';
    return lastValueFrom(this.httpClient.post(url, data));
  }

  validateEmailCode(
    validationCode: UserValidationCode
  ): Promise<ApiResponse<boolean>> {
    const url = this.baseUrl + 'CodeValidation/ValidateCodeEmail';
    return lastValueFrom(
      this.httpClient.post<ApiResponse<boolean>>(url, validationCode)
    );
  }
  validateSmsCode(
    validationCode: UserValidationCode
  ): Promise<ApiResponse<boolean>> {
    const url = this.baseUrl + 'CodeValidation/ValidateCodeSms';
    return lastValueFrom(
      this.httpClient.post<ApiResponse<boolean>>(url, validationCode)
    );
  }
  changeForgottenPassword(
    data: ChangeForgottenPassword
  ): Promise<ApiResponse<boolean>> {
    const url = this.baseUrl + 'User/changeForgottenPassword';
    return lastValueFrom(this.httpClient.post<ApiResponse<boolean>>(url, data));
  }

  async googleLogin(): Promise<[UserSocialRequest, string]> {
    try {
      await SocialLogin.initialize({
        google: {
          webClientId: '1096192370850-7rpho0aqj2bcemmfaq4cpm8g3mmao4ba.apps.googleusercontent.com', 
          redirectUrl: 'http://localhost:4200/tabs/home',
          iOSClientId: '1096192370850-3afnthtt3rcepqu20rphmoj0p0rmbckt.apps.googleusercontent.com',           
          iOSServerClientId: '1096192370850-7rpho0aqj2bcemmfaq4cpm8g3mmao4ba.apps.googleusercontent.com',     
          mode: 'online',
        },
      });
  
      const res = await SocialLogin.login({
        provider: 'google',
        options: {
          scopes: ['email', 'profile'],
        },
      });
  
      // ⚠️ Forzamos el tipo porque puede ser offline u online
      const profile = (res.result as any)?.profile;
  
      const userApi: UserSocialRequest = {
        name: profile?.givenName || profile?.name || '',
        lastName: profile?.familyName || '',
        imagen: profile?.imageUrl || '',
        id: profile?.id || '',
        email: profile?.email || '',
      };
  
      console.log('[GoogleLogin usuario]', userApi);
  
      return this.socialLogin(userApi.email, userApi.id, userApi.name, userApi.lastName)
        .then(async (userToken: UserTokenData) => {
          this.userTokenInformation = userToken;
  
          localStorage.setItem(
            LocalStorageKeyEnum.UserSocialInformation,
            JSON.stringify(userApi)
          );
  
          return [userApi, 'connected'] as [UserSocialRequest, string];
        })
        .catch((loginError) => {
          console.log('[GoogleLogin Error API]', loginError);
          return [userApi, loginError.error || 'Error al autenticar'] as [UserSocialRequest, string];
        });
  
    } catch (error) {
      console.log('[GoogleLogin Error]', error);
      return [null, error?.message || 'Error al iniciar sesión'] as [UserSocialRequest, string];
    }
  }
  
  async googleSignOut() {
    try {
      await SocialLogin.logout({ provider: 'google' });
      console.log('Sesión de Google cerrada');
    } catch (error) {
      console.error('Error cerrando sesión de Google:', error);
    }
  }
  async appleLogin(): Promise<[UserSocialRequest, string]> {
    if (this.platform.is('ios') || this.platform.is('mobileweb')) {
      return this.signInWithApple(); // ✅ Usa Apple Sign-In en iOS/Web
    } else if (this.platform.is('android')) {
      return this.appleLoginAndroid(); // ✅ Usa Firebase + WebView en Android
    } else {
      return [null, 'Plataforma no soportada'];
    }
  }

  // 🔹 iOS y Web (Usa @capacitor-community/apple-sign-in)
  async signInWithApple(): Promise<[UserSocialRequest, string]> {
    let userApi: UserSocialRequest = {
      name: '',
      lastName: '',
      email: '',
      id: '',
      imagen: '',
    };

    try {
      const options: SignInWithAppleOptions = {
        clientId: 'com.topmai.web',
        redirectURI: 'https://topmai.com/authentication/login',
        scopes: 'email name',
        state: '12345',
        nonce: 'nonce',
      };

      const response = await SignInWithApple.authorize(options);
      console.log(response)
      userApi = {
        name: response.response.givenName || '',
        lastName: response.response.familyName || '',
        email: response.response.email || '',
        id: response.response.user,
        imagen: '',
      };

      return await this.socialLoginAppleIos(userApi.email, userApi.id, userApi.name, userApi.lastName)
        .then((userToken: UserTokenData): [UserSocialRequest, string] => {
          this.userTokenInformation = userToken;

          localStorage.setItem(
            LocalStorageKeyEnum.UserSocialInformation,
            JSON.stringify(userApi)
          );

          return [userApi, 'connected'];
        })
        .catch((loginError): [UserSocialRequest, string] => {
          console.log(loginError);
          return [userApi, loginError.error || 'Error desconocido'];
        });

    } catch (error: any) {
      console.log(error);
      return [userApi, error.message || 'Error desconocido'];
    }
  }
  async resignInWithApple(userApi: UserSocialRequest): Promise<[UserSocialRequest, string]> {
    try {
      return await this.socialReLoginAppleIos(userApi.email, userApi.id, userApi.name, userApi.lastName)
        .then((userToken: UserTokenData): [UserSocialRequest, string] => {
          this.userTokenInformation = userToken;

          localStorage.setItem(
            LocalStorageKeyEnum.UserSocialInformation,
            JSON.stringify(userApi)
          );

          return [userApi, 'connected'];
        })
        .catch((loginError): [UserSocialRequest, string] => {
          console.log(loginError);
          return [userApi, loginError.error || 'Error desconocido'];
        });
    } catch (error: any) {
      console.log(error);
      return [userApi, error.message || 'Error desconocido'];
    }
  }




  // 🔹 Android (Usa Firebase Authentication con InAppBrowser)
  async appleLoginAndroid(): Promise<[UserSocialRequest, string]> {
    return new Promise((resolve, reject) => {
      try {
        const auth = getAuth();
        const provider = new OAuthProvider('apple.com');

        // 🔹 URL de Apple Sign-In con Redirect URI
        const redirectURI = 'https://topmai.com/authentication/login';
        const url = `https://appleid.apple.com/auth/authorize?client_id=com.topmai.web`
          + `&redirect_uri=${encodeURIComponent(redirectURI)}`
          + `&response_type=code`
          + `&scope=name email`
          + `&response_mode=form_post`;

        // 🔥 Abrir Apple Sign-In dentro de la app con InAppBrowser
        const browser = this.iab.create(url, '_self', 'location=no,zoom=no,hideurlbar=yes,toolbar=no');

        browser.on('loadstart').subscribe((event) => {
          if (event.url.includes(redirectURI)) {
            browser.close(); // 🔴 Cierra la ventana cuando termine

            // 🔹 Extraer el código de autenticación de la URL
            const urlParams = new URLSearchParams(event.url.split('?')[1]);
            const authCode = urlParams.get('code');

            if (authCode) {
              // ⚠️ Crear una credencial válida para Firebase Authentication
              const credential = provider.credential({
                idToken: authCode, // Token de Apple obtenido
              });

              signInWithCredential(auth, credential)
                .then((result) => {
                  const user = result.user;
                  const userApi: UserSocialRequest = {
                    name: user.displayName || '',
                    lastName: '',
                    email: user.email || '',
                    id: user.uid,
                    imagen: user.photoURL || '',
                  };

                  console.log('✅ Usuario autenticado en Android:', userApi);
                  resolve([userApi, 'connected']);
                })
                .catch((error) => {
                  console.error('❌ Error en Apple Login Android:', error);
                  reject([null, error.message]);
                });
            } else {
              reject([null, 'No se obtuvo el código de autenticación']);
            }
          }
        });

        browser.on('exit').subscribe(() => {
          reject([null, 'Autenticación cancelada']);
        });

      } catch (error) {
        console.error('Error en Apple Login Android:', error);
        reject([null, error.message]);
      }
    });
  }



  async socialRegister(
    userApi: UserSocialRequest,
    signupType: SocialTypeEnum
  ): Promise<boolean> {
    try {
      const userTokenData = await this.socialRegisterApi(
        userApi.id,
        userApi.email,
        signupType
      );
      console.log(userTokenData);

      this.userTokenInformation = userTokenData.result;
      localStorage.setItem('logincon', 'mail');
      localStorage.setItem(
        LocalStorageKeyEnum.UserSocialInformation,
        JSON.stringify(userApi)
      );

      return true;
    } catch (error) {
      console.log(error);
      console.error('Error while trying to register', error);
      this.utilService.presentToast(error.error.error);

      return false;
    }
  }
  async facebookLogin(): Promise<[UserSocialRequest, string]> {
    let facebookUser: any;
    let userApi: UserSocialRequest = {
      name: '',
      lastName: '',
      imagen: '',
      id: '',
      email: ''
    };

    try {
      // Realizar la conexión con Facebook, solicitando los permisos necesarios
      //facebookUser = await FacebookLogin.login({ permissions: ['email', 'public_profile'] });
      console.log("facebookUser", facebookUser);

      if (facebookUser.accessToken) {
        const accessToken = facebookUser.accessToken.token;

        if (Capacitor.getPlatform() === 'ios') {
          // En iOS obtenemos el email con getProfile
          const profile = await this.getEmail();
          console.log("Email iOS:", profile);

          // Asignamos datos básicos, aquí solo tenemos email, puedes agregar más campos si quieres
          userApi = {
            name: '', // puedes obtener más campos con getProfile si quieres
            lastName: '',
            imagen: '',
            id: facebookUser.accessToken.userId || '',
            email: profile || ''
          };
        } else {
          // En Android hacemos la llamada a la Graph API con fetch
          const response = await fetch(`https://graph.facebook.com/me?fields=id,first_name,last_name,email,picture&access_token=${accessToken}`);
          const data = await response.json();
          console.log("Data Android:", data);

          userApi = {
            name: data.first_name || '',
            lastName: data.last_name || '',
            imagen: data.picture?.data?.url || '',
            id: data.id || '',
            email: data.email || ''
          };
        }
      } else {
        throw new Error('No se obtuvo el token de acceso');
      }
    } catch (exception) {
      console.log(exception);
      return [null, exception.message] as [UserSocialRequest, string];
    }

    console.log("User API Data:", userApi);

    // Realiza el login o registro con los datos obtenidos de Facebook
    return this.socialLoginFacebookIos(userApi.email, userApi.id, userApi.name, userApi.lastName)
      .then(async (userToken: UserTokenData) => {
        this.userTokenInformation = userToken;

        // Guarda la información del usuario en el localStorage
        localStorage.setItem(
          LocalStorageKeyEnum.UserSocialInformation,
          JSON.stringify(userApi)
        );

        return [userApi, 'connected'] as [UserSocialRequest, string];
      })
      .catch((loginError) => {
        console.log(loginError);
        return [userApi, loginError.error] as [UserSocialRequest, string];
      });
  }

  async getEmail(): Promise<string | undefined> {
    const result=null;

    if (!result) return undefined;

    // Aquí podrías devolver todo el perfil si quieres, pero para tu uso devuelvo solo email
    return result.email;
  }
  facebookSignIn() { }

  appleSignIn() { }

  logoutFacebook() { }

  logout(): void {
    this.globalEventService.publishSomeData({
      data: 'logout',
    });
    this.userTokenData = null;
    this.userData = null;
    this.logoutFacebook();
    this.googleSignOut();
    localStorage.clear();
    localStorage.setItem('intro-seen', 'yes');
  }

  sendOtp(data: any): Promise<any> {


    const url = this.baseUrl + 'User/sendOtp';
    return lastValueFrom(this.httpClient.post(url, data));
  }
  async signInWithPhoneNumber(
    phoneNumber: string,
    applicationVerifier: RecaptchaVerifier
  ): Promise<ConfirmationResult> {
    try {
      this.confirmationResult = await signInWithPhoneNumber(
        this.auth,
        phoneNumber,
        applicationVerifier
      );
      console.log(this.confirmationResult);
      return this.confirmationResult;
    } catch (error) {
      throw new Error('Error during phone number sign-in: ' + error.message);
    }
  }

  public async enterVerificationCode(code) {
    return new Promise<any>((resolve, reject) => {
      this.confirmationResult
        .confirm(code)
        .then(async (result) => {
          console.log(result);
          const user = result.user;
          resolve(user);
        })
        .catch((error) => {
          reject(error.message);
        });
    });
  }
  initRecaptcha(containerId: string): RecaptchaVerifier {
    return new RecaptchaVerifier(
      containerId,
      { size: 'invisible' }, // Invisible ReCAPTCHA
      this.auth
    );
  }

  private socialRegisterApi(
    socialUserId: string,
    email: string,
    signupType: SocialTypeEnum
  ): Promise<ApiResponse<UserTokenData>> {
    const dataSocialRegister = {
      socialUserId,
      email,
      signupType,
    };

    const url = this.baseUrl + 'User/socialRegister';
    return lastValueFrom(
      this.httpClient.post<ApiResponse<UserTokenData>>(url, dataSocialRegister)
    );
  }

  private socialLogin(
    email: string,
    socialUserId: string,
    name: string,
    lastname: string
  ): Promise<UserTokenData> {
    const dataSocialLogin = {
      email,
      socialUserId,
      name,
      lastname
    };

    const url = this.baseUrl + 'User/socialLogin';
    return lastValueFrom(
      this.httpClient.post<UserTokenData>(url, dataSocialLogin)
    );
  }
  private socialLoginFacebookIos(
    email: string,
    socialUserId: string,
    name: string,
    lastname: string
  ): Promise<UserTokenData> {
    const dataSocialLogin = {
      email,
      socialUserId,
      name,
      lastname
    };

    const url = this.baseUrl + 'User/socialLoginFacebookIos';
    return lastValueFrom(
      this.httpClient.post<UserTokenData>(url, dataSocialLogin)
    );
  }

  private socialLoginAppleIos(
    email: string,
    socialUserId: string,
    name: string,
    lastname: string
  ): Promise<UserTokenData> {
    const dataSocialLogin = {
      email,
      socialUserId,
      name,
      lastname
    };

    const url = this.baseUrl + 'User/socialLoginAppleIos';
    return lastValueFrom(
      this.httpClient.post<UserTokenData>(url, dataSocialLogin)
    );
  }
  private socialReLoginAppleIos(
    email: string,
    socialUserId: string,
    name: string,
    lastname: string
  ): Promise<UserTokenData> {
    const dataSocialLogin = {
      email,
      socialUserId,
      name,
      lastname
    };

    const url = this.baseUrl + 'User/socialReLoginAppleIos';
    return lastValueFrom(
      this.httpClient.post<UserTokenData>(url, dataSocialLogin)
    );
  }
  deleteUserbyPhone(data: any) {
    const url = this.baseUrl + 'User/deletebyPhone';
    return this.httpClient.post(url, data);
  }
   deleteUserbyEmail(data: any) {
    const url = this.baseUrl + 'User/deletebyEmail';
    return this.httpClient.post(url, data);
  }
   deleteCodeUserbyEmail(data: any) {
    const url = this.baseUrl + 'CodeValidation/deleteCodeUserbyEmail';
    return this.httpClient.post(url, data);
  }
  validateFirebaseToken(data: { idToken: string }): Promise<any> {
    const url = this.baseUrl + 'User/validateFirebaseToken';
    return lastValueFrom(this.httpClient.post(url, data));
  }

}
