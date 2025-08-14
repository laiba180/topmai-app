import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiResponse } from 'src/app/models/api-response.model';
import { RegisterTypeEnum } from 'src/app/models/enums/register-type-enum.model';
import { PhoneCode } from 'src/app/models/phone-code.model';
import { UserRegisterData } from 'src/app/models/user.model';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { UtilService } from 'src/app/services/util.service';
import { AlertController } from '@ionic/angular';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { getAuth, RecaptchaVerifier } from 'firebase/auth'; // Asegúrate de importar el módulo correcto

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss', '../authentication.page.scss'],
})
export class RegisterPage implements OnInit {
  registerTypeEnum = RegisterTypeEnum;
  currentRegisterType: RegisterTypeEnum;
  phoneCodes: PhoneCode[];
  isShowingPassword: boolean;

  userName: string;
  userMail: string;
  userPhoneCode: string;
  userPassword: string;
  userPhone: string;
  recaptchaVerifier: RecaptchaVerifier; // Instancia del ReCAPTCHA
  retriesLeft = 3; // Por ejemplo, permitir 3 intentos

  // Nuevas variables para el temporizador
  remainingTime: number = 30; // Tiempo de espera en segundos
  isResendEnabled: boolean = false; // Bandera para habilitar el botón "Reenviar"
  timer: any; // Temporizador para actualizar el tiempo restante
  isFixedRegisterType: boolean;
  private alertInterval: any;
  private currentAlert: HTMLIonAlertElement;

  constructor(
    private readonly httpClient: HttpClient,
    private readonly router: Router,
    private readonly utilService: UtilService,
    private readonly authenticationService: AuthenticationService,
    private readonly alertController: AlertController,
    private afAuth: AngularFireAuth
  ) {
    this.currentRegisterType = RegisterTypeEnum.Phone;
    this.isShowingPassword = false;
  }
  ngOnInit() {
    const navigation = this.router.getCurrentNavigation();
    this.isFixedRegisterType = false;

    this.httpClient.get('assets/codes.json').subscribe((phoneCodes: PhoneCode[]) => {
      this.phoneCodes = phoneCodes;
    });

    this.recaptchaVerifier = this.authenticationService.initRecaptcha('recaptcha-container');

    if (navigation?.extras.state) {
      const tipo = navigation.extras.state['tipo'];


      // Definir el tipo de registro basado en "tipo"
      if (tipo === 1) {
        this.currentRegisterType = RegisterTypeEnum.Mail;
        this.isFixedRegisterType = true; // Oculta el selector de tipo de registro
        this.userMail = navigation.extras.state['usuario'];
      } else if (tipo === 2) {
        this.currentRegisterType = RegisterTypeEnum.Phone;
        this.isFixedRegisterType = true; // Oculta el selector de tipo de registro
        this.userPhoneCode = navigation.extras.state['prefijo'];
        this.userPhone = navigation.extras.state['numero'];
      }
    }
  }



  registerWithPhone() {
    if (this.userPhone.startsWith("0")) {
      // Remueve el primer carácter de this.userPhone
      this.userPhone = this.userPhone.substring(1);
    }
    const dataregistro: UserRegisterData = {
      phone: this.userPhoneCode + this.userPhone,
      password: this.userPassword,
      userName: this.userName,
    };
    console.log(dataregistro);
    this.utilService.loading18segundos('Registrando usuario...');
    this.authenticationService
      .register(dataregistro)
      .then(async () => {
        this.utilService.closeLoading();
        this.utilService.loading18segundos('Enviando SMS de verificación...');
        try {
          await this.sendOtpFirebase();
          //await this.authenticationService.sendOtp(data);
          this.utilService.closeLoading();
          this.otpVerification();
        } catch (error) {
          console.error('Error al intentar OTP', error);
          this.utilService.closeLoading();
          this.utilService.presentToast("Error, no se ha creado su cuenta");
          this.handleErrorOnOtpFailure(dataregistro.phone);
        }
      })
      .catch((error) => {
        console.error('Error al intentar registrar', error);
        this.utilService.closeLoading();
        this.utilService.presentToast(error?.error?.error); // Muestra el mensaje de error correcto
      });
  }
  private async sendOtpFirebase(): Promise<void> {
    const phoneNumber = this.userPhoneCode + this.userPhone;
    const auth = getAuth();

    // ✅ Solo crea el reCAPTCHA si no ha sido creado antes
    if (!this.recaptchaVerifier) {
      this.recaptchaVerifier = new RecaptchaVerifier('recaptcha-container', {
        size: 'invisible',
        callback: (response) => {
          console.log('🛡️ reCAPTCHA resuelto');
        }
      }, auth);

      await this.recaptchaVerifier.render(); // 🔄 Importante para asegurar que se inicialice bien
    }

    await this.authenticationService.signInWithPhoneNumber(phoneNumber, this.recaptchaVerifier);
  }
  registerWithEmail() {
    const dataregistro: UserRegisterData = {
      mail: this.userMail,
      password: this.userPassword,
      userName: this.userName,
    };

    this.utilService.loading18segundos('Registrando usuario...');
    this.authenticationService
      .register(dataregistro)
      .then(async () => {
        await this.generateCodeEmailByUserId();
        this.utilService.closeLoading();
      })
      .catch((error) => {
        console.error('Error al intentar registrar', error);
        this.utilService.closeLoading();
        this.utilService.presentToast(error?.error?.error); // Muestra el mensaje de error correcto
      });
  }

  goToLogin(): void {
    this.goToPage('authentication/login');
  }

  private async validateUser(): Promise<void> {
    try {
      this.utilService.presentToast('Registro exitoso...');
      this.goToEditProfile();
    } catch (error) {
      console.log('Error al intentar validar usuario', error);
      this.utilService.presentToast(error?.error?.error);
    }
  }

  private async generateCodeEmailByUserId(): Promise<void> {
    return this.authenticationService
      .generateCodeEmailByUserId(this.authenticationService.userId)
      .then((data: ApiResponse<boolean>) => {
        this.goToPage('authentication/validate-code');
        this.utilService.presentToast(data.message);
      })
      .catch((error) => {
        const email = this.userMail;
        this.handleErrorOnOtpEmailFailure(email);
        console.log('Error al intentar generar código por email', error);
        this.utilService.presentToast("Bienvenido, podra verificar luego");
      });
  }
  private async otpVerification() {
    this.startTimer();

    const alert = await this.alertController.create({
      header: 'Introduce el código recibido por SMS',
      backdropDismiss: false,
      message: `El código expira en: ${this.remainingTime} segundos`,
      inputs: [
        {
          name: 'otp',
          type: 'text',
          placeholder: 'Código de 6 dígitos',
        }
      ],
      buttons: [
        {
          text: 'Validar',
          handler: async (res) => {
            try {
              const result = await this.authenticationService.confirmationResult.confirm(res.otp);
              const user = result.user;
              const idToken = await user.getIdToken();

              const rta = {
                isSuccess: true,
                phone: user.phoneNumber,
                idToken
              };

              if (rta.isSuccess) {
                await this.validateUser();
                this.utilService.closeLoading();
                alert.dismiss();
                clearInterval(this.alertInterval); // Limpia el contador al cerrar
              } else {
                this.utilService.presentToast('Verifique el código ingresado');
                return false;
              }
            } catch (error) {
              this.utilService.presentToast('Código incorrecto o expirado');
              return false;
            }
          }
        },
        {
          text: this.isResendEnabled ? 'Reenviar código' : `Reenviar código (${this.remainingTime}s)`,
          handler: async () => {
            if (this.isResendEnabled) {
              this.utilService.loading18segundos('Reenviando código...');
              await this.sendOtpFirebase();
              this.utilService.closeLoading();

              clearInterval(this.alertInterval); // 🔁 Detenemos el contador anterior
              this.startTimer();                // 🔁 Reiniciamos el tiempo
              this.startAlertMessageUpdater(); // 🔁 Reiniciamos el texto del mensaje
              this.isResendEnabled = false;

              return false;
            } else {
              this.utilService.presentToast('Espere para reenviar el código');
              return false;
            }
          }
        }
      ]
    });

    this.currentAlert = alert;
    await alert.present();
    this.startAlertMessageUpdater(); // 👈 inicia el contador visual del mensaje
  }

  private startTimer() {
    this.isResendEnabled = false; // Deshabilitar el botón al inicio
    this.remainingTime = 60; // Reiniciar el contador a 30 segundos

    this.timer = setInterval(() => {
      if (this.remainingTime > 0) {
        this.remainingTime--; // Disminuir el tiempo
      } else {
        this.isResendEnabled = true; // Habilitar el botón de reenviar cuando el tiempo llegue a cero
        clearInterval(this.timer); // Detener el temporizador
      }
    }, 1000); // Actualizar cada segundo
  }

  private goToEditProfile(): void {
    this.goToPage('tabs/home');
  }

  private goToPage(page: string) {
    this.router.navigate([page]);
  }

  private handleErrorOnOtpFailure(phone: string): void {
    const data = { phone }; // Número de teléfono a eliminar
    this.authenticationService.deleteUserbyPhone(data).subscribe(
      (response) => {
        console.log('Usuario eliminado:', response);
        this.authenticationService.logout();

        this.router.navigate(['authentication/login']);
      },
      (error) => {
        console.error('Error eliminando usuario:', error);
      }
    );
  }
  private handleErrorOnOtpEmailFailure(email: string): void {
    const data = { email }; // Número de teléfono a eliminar
    this.authenticationService.deleteCodeUserbyEmail(data).subscribe(
      (response) => {
        console.log('Codigo eliminado:', response);

        this.goToPage('tabs/home');
      },
      (error) => {
        console.error('Error eliminando usuario:', error);
        this.goToPage('tabs/home');



      }
    );
  }
  registerWithUsername() {
    const dataregistro: UserRegisterData = {
      userName: this.userName,
      password: this.userPassword,
    };

    this.utilService.loading18segundos('Registrando usuario...');
    this.authenticationService
      .register(dataregistro)
      .then(async () => {
        this.utilService.closeLoading();
        this.utilService.presentToast('Registro exitoso.');
        this.goToPage('tabs/home');
      })
      .catch((error) => {
        console.error('Error al intentar registrar', error);
        this.utilService.closeLoading();
        this.utilService.presentToast(error?.error?.error); // Muestra el mensaje de error
      });
  }
  private startAlertMessageUpdater(): void {
    this.alertInterval = setInterval(() => {
      if (this.currentAlert) {
        this.currentAlert.message = `El código expira en: ${this.remainingTime} segundos`;
      }
      if (this.remainingTime <= 0) {
        clearInterval(this.alertInterval);
      }
    }, 1000);
  }


}
