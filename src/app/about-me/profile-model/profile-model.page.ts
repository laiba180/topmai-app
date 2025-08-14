import { Component, OnInit } from '@angular/core';
import { AlertController, ModalController } from '@ionic/angular';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { UtilService } from '../../services/util.service';
import { HttpClient } from '@angular/common/http';
import {
  UntypedFormBuilder,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { ImageService } from '../../services/profile/image.service';
import { Image } from './../../models/image.model';
import { GlobalEventService } from '../../services/global-event.service';
import { ApiResponse } from 'src/app/models/api-response.model';
import { Gender } from 'src/app/models/gender.model';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { isNil } from 'lodash';
import { ProfileService } from 'src/app/services/profile/profile.service';
import { LocalStorageKeyEnum } from 'src/app/models/enums/local-storage-key-enum';
import { CountryService } from 'src/app/services/location/country.service';
import { TranslateService } from '@ngx-translate/core';
import { user } from '@angular/fire/auth';

declare let google;

@Component({
  selector: 'app-profile-model',
  templateUrl: './profile-model.page.html',
  styleUrls: ['./profile-model.page.scss'],
})
export class ProfileModelPage implements OnInit {
  userProfile: any;
  userId: string;
  autoDeletionDaysLeft: number = 0;

  genders: Gender[];
  countries: any[];
  infoperfiltoview: any;
  imageProfile: any = null;
  languages: any;
  perfil: any;
  public registerUserForm: UntypedFormGroup;
  formErrors = {
    name: '',
    lastName: '',
    phone: '',
    gender: '',
    land: '',
    address: '',
    birthDate: '',
    lenguages1: '',
    description: '',
    postalCode: '',
    city: '',
    state: '',
    profileurl: '',
  };
  public laguagesProfile: any = [];
  public codes: any = [];
  public codeDial: any;
  public ciudades: any = [];
  public directions: any = [];

  constructor(
    private util: UtilService,
    public api: ApiService,
    public modalController: ModalController,
    private router: Router,
    public httpClient: HttpClient,
    private builder: UntypedFormBuilder,
    private imageService: ImageService,
    private alertController: AlertController,
    public event: GlobalEventService,
    private readonly authenticationService: AuthenticationService,
    private readonly profileService: ProfileService,
    private readonly countryService: CountryService,
    private translate: TranslateService
  ) {
    this.userId = localStorage.getItem('uid');
    this.registerUserForm = this.builder.group({
      Id: [this.userId, [Validators.required]],
      Name: [null, [Validators.required, Validators.minLength(2)]],
      LastName: [null, [Validators.required, Validators.minLength(2)]],
      FullName: [null],
      Phone: [null, [Validators.required]],
      Latitude: [null],
      Longitude: [null],
      City: [null, [Validators.required]],
      State: [null, [Validators.required]],
      PostalCode: [null],
      Description: [null],
      Lenguages1: [null],
      Lenguages: [null],
      UrlImage: [null],
      StrGender: [null, [Validators.required]],
      CodeDial: ['+52'],
      Land: [null],
      ProfileUrl: [null]
    });
  }

  async ngOnInit() {
    this.userProfile = await this.profileService.getUserProfile();
    const socialUserInformation = localStorage.getItem(
      LocalStorageKeyEnum.UserSocialInformation
    );
    console.log('socialUserInformation', socialUserInformation);
    console.log('userProfile', this.userProfile);

    if (!this.userProfile) {
      const user = JSON.parse(socialUserInformation);
      const name = user.FullName;
      const firstName = name.split(' ')[0];

      this.registerUserForm.patchValue({ ...user });
      this.registerUserForm.patchValue({ Name: firstName });

      this.imageProfile = this.userProfile.UrlImage ?? user.imagen;
    } else {
      this.imageProfile = this.userProfile.UrlImage;
      this.funcionverificarperfil(this.userProfile);
    };

    this.getLanguages();
    this.getCodes();
    this.getGenders();
    this.getCountries();
  }

  ionViewDidEnter() {
    this.util.closeLoading();
  }

  async getGenders() {
    await this.api.retrieveGenders().then((apiResponse: ApiResponse<Gender[]>) => {
      //this.genders = apiResponse.result;

      this.genders = apiResponse.result.map(gender => {
        let translationKey = '';

        // Asignar la clave de traducción según el nombre del género
        switch (gender.Name) {
          case 'Masculino':
            translationKey = 'GENERO_MASCULINO';
            break;
          case 'Femenino':
            translationKey = 'GENERO_FEMENINO';
            break;
          case 'Otro':
            translationKey = 'GENERO_OTRO';
            break;
          default:
            console.warn(`Género no reconocido: ${gender.Name}`);
            translationKey = 'GENERO_OTRO'; // Valor por defecto
        }

        // Devolver un objeto con la clave de traducción y el valor original
        return {
          ...gender, // Mantener todas las propiedades originales
          TranslationKey: translationKey // Agregar la clave de traducción
        };
      });


      if (this.userProfile.Name) {
        this.registerUserForm.patchValue({ StrGender: this.userProfile.Name });
      }
    });
  }

  async getCountries() {
    await this.countryService.retrieveCountries().then((res: any) => {
      this.countries = res;
      if (this.userProfile.Land) {
        this.registerUserForm.patchValue({ Land: this.userProfile.Land });
      }
    });
  }

  getCodes() {
    this.httpClient.get('assets/codes.json').subscribe((res: any) => {
      this.codes = res;
      if (this.infoperfiltoview.Phone) {
        for (const code of this.codes) {
          if (this.infoperfiltoview.Phone.startsWith(code.dialCode)) {
            this.registerUserForm.patchValue({ CodeDial: code.dialCode });
            this.registerUserForm.patchValue({ Phone: this.infoperfiltoview.Phone.slice(code.dialCode.length) });
            break;
          }
        }
      }
    });
  }

  getLanguages() {
    this.httpClient
      .get('assets/about-me/languages.json')
      .subscribe((res: any) => {
        this.languages = res;
        if (this.infoperfiltoview.lenguages) {
          const lenguages1 = this.infoperfiltoview.lenguages.split(',');
          this.laguagesProfile.push(lenguages1);
          this.infoperfiltoview.lenguages1 = this.laguagesProfile;
        }
      });
  }

  obtenerDireccion(lat, lng) {
    const latlng = new google.maps.LatLng(lat, lng);
    const geocoder = new google.maps.Geocoder();
    const that = this;
    geocoder.geocode({ latLng: latlng }, (results, status) => {
      if (status !== google.maps.GeocoderStatus.OK) {
        //alert(status);
      }
      if (status === google.maps.GeocoderStatus.OK) {
        console.log(results);
        that.registerUserForm.patchValue({
          Address1: results[0].formatted_address,
        });
      }
    });
  }

  funcionverificarperfil(profile) {
    this.infoperfiltoview = profile;
    if (
      this.infoperfiltoview.Latitude !== null &&
      this.infoperfiltoview.Longitude !== null
    ) {
      this.infoperfiltoview.Latitude =
        this.infoperfiltoview.Latitude.toString();
      this.infoperfiltoview.Longitude =
        this.infoperfiltoview.Longitude.toString();
    }
    const name = profile.FullName;
    const firstName = name.split(' ')[0];


    this.registerUserForm.patchValue(this.infoperfiltoview);
    this.registerUserForm.patchValue({ Name: firstName });

  }


  updateSearchResults() {
    const geocoder = new google.maps.Geocoder();
    const that = this;
    geocoder.geocode(
      { Address: this.registerUserForm.value.postalCode },
      (results, status) => {
        that.ciudades = [];
        that.directions = [];
        if (results) {
          if (results.length === 1) {
            // eslint-disable-next-line @typescript-eslint/prefer-for-of
            for (let i = 0; i < results[0].address_components.length; ++i) {
              if (results[0].address_components[i].types[0] === 'locality') {
                that.registerUserForm.patchValue({
                  City: results[0].address_components[i].long_name,
                });
              }
              if (
                results[0].address_components[i].types[0] ===
                'administrative_area_level_1'
              ) {
                that.registerUserForm.patchValue({
                  State: results[0].address_components[i].long_name,
                });
              }

              if (results[0].address_components[i].types[0] === 'country') {
                that.registerUserForm.patchValue({
                  Land: results[0].address_components[i].long_name,
                });
              }
            }
            that.registerUserForm.patchValue({
              Latitude: results[0].geometry.location.lat(),
            });
            that.registerUserForm.patchValue({
              Longitude: results[0].geometry.location.lng(),
            });
          } else {
            // eslint-disable-next-line @typescript-eslint/prefer-for-of
            for (let i = 0; i < results.length; ++i) {
              // eslint-disable-next-line @typescript-eslint/prefer-for-of
              for (let j = 0; j < results[i].address_components.length; ++j) {
                that.directions.push(results[i]);
                if (results[i].address_components[j].types[0] === 'locality') {
                  that.ciudades.push({
                    name: results[i].address_components[j].long_name,
                  });
                }
              }
            }
            that.registerUserForm.patchValue({ City: that.ciudades[0].name });
            this.changeCity();
          }
        }
      }
    );
  }

  changeCity() {
    // eslint-disable-next-line @typescript-eslint/prefer-for-of
    for (let i = 0; i < this.directions.length; ++i) {
      // eslint-disable-next-line @typescript-eslint/prefer-for-of
      for (let j = 0; j < this.directions[i].address_components.length; ++j) {
        if (
          this.registerUserForm.value.City ===
          this.directions[i].address_components[j].long_name
        ) {
          // eslint-disable-next-line @typescript-eslint/prefer-for-of
          for (
            let m = 0;
            m < this.directions[i].address_components.length;
            ++m
          ) {
            if (
              this.directions[i].address_components[m].types[0] ===
              'administrative_area_level_1'
            ) {
              this.registerUserForm.patchValue({
                State: this.directions[i].address_components[m].long_name,
              });
            }

            if (
              this.directions[i].address_components[m].types[0] === 'country'
            ) {
              this.registerUserForm.patchValue({
                Land: this.directions[i].address_components[m].long_name,
              });
            }
          }

          this.registerUserForm.patchValue({
            Latitude: this.directions[i].geometry.location.lat(),
          });
          this.registerUserForm.patchValue({
            Longitude: this.directions[i].geometry.location.lng(),
          });
        }
      }
    }
  }

  async takePicture(event: any) {
    const input = event.target.files[0] as File;
    const reader = new FileReader();

    reader.onload = (onLoadEvent: any) => {
      this.imageProfile = onLoadEvent.target.result;
      this.sendPhotos(input);
    };

    reader.readAsDataURL(event.target.files[0]);
  }

  sendPhotos(file) {
    this.imageService.generateUrl(file).subscribe(
      (x) => {
        const image = new Image();
        image.urlImage = x.value.urlImage;
        this.registerUserForm.patchValue({ UrlImage: image.urlImage });
      },
      (error) => {
        this.util.presentToast(error.error.value);
      }
    );
  }

  dismiss() {
    this.modalController.dismiss({
      dismissed: true,
    });
  }

  dismissyactualiza() {
    this.modalController.dismiss({
      dismissed: 'reconsultarperfil',
    });
  }

  gotoSesion() {
    this.router.navigate([`authentication`]);
  }

  crearperfil() {
    if (this.registerUserForm.valid) {
      this.registerUserForm.patchValue({
        Name: this.capitalize(this.registerUserForm.value.Name),
      });
      this.registerUserForm.patchValue({
        LastName: this.capitalize(this.registerUserForm.value.LastName),
      });
      this.registerUserForm.patchValue({
        Id: this.userProfile.ProfileId,
      });
      this.registerUserForm.patchValue({
        Phone:
          this.registerUserForm.value.CodeDial +
          this.registerUserForm.value.Phone,
      });

      if (this.registerUserForm.value.Lenguages1 && this.registerUserForm.value.Lenguages1?.length > 0) {
        this.registerUserForm.patchValue({
          Lenguages: this.registerUserForm.value.Lenguages1.join(', ')
        });
      }
      console.log("this.registerUserForm.value");

      console.log(this.registerUserForm.value);
      console.log("this.registerUserForm.value");

      this.util.loading18segundos(this.translate.instant('ACTUALIZANDO_PERFIL'));
      this.api.updateProfile(this.registerUserForm.value).subscribe(
        async (res: any) => {
          localStorage.setItem(
            'codeTopmai',
            this.registerUserForm.value.CodeDial
          );
          this.util.closeLoading();
          this.util.presentToast(this.translate.instant('PERFIL_ACTUALIZADO_EXITO'))
          this.userProfile = await this.profileService.getUserProfile(true);

          this.dismissyactualiza();
        },
        (error) => {
          this.util.closeLoading();
          console.log('el error:', error?.error?.error);
          this.util.presentToast(error?.error?.error);
        }
      );
    } else {
      this.util.presentToast(this.translate.instant('COMPLETE_CAMPOS_FORMULARIO'));
      this.validateAllFormFields(this.registerUserForm);
    }
  }

  async presentAlert(autoDeleteDelayDays: number) {
    const fechaEliminacion = new Date();
    fechaEliminacion.setDate(fechaEliminacion.getDate() + autoDeleteDelayDays);

    const alert = await this.alertController.create({
      mode: 'ios',
      header: this.translate.instant('ELIMINAR_CUENTA_HEADER'),
      message: this.translate.instant('ELIMINAR_CUENTA_MESSAGE', {
        profileUrl: this.userProfile.ProfileUrl,
        fecha: fechaEliminacion.toLocaleDateString(),
      }),
      inputs: [
        {
          name: 'name',
          type: 'text',
          placeholder: '',
        },
      ],
      buttons: [
        {
          text: this.translate.instant('ELIMINAR_CUENTA_TEXT'),
          handler: (data) => {
            if (data.name === '') {
              this.util.presentToast(this.translate.instant('INGRESE_ID_CONFIRMAR'));
            } else if (data.name === this.userProfile.ProfileUrl) {
              this.scheduleAutoDeletion(autoDeleteDelayDays);
            } else {
              this.util.presentToast(this.translate.instant('ID_NO_COINCIDE'));
            }
          },
        },
      ],
    });

    await alert.present();
  }

  async presentAutoDeleteOptions() {
    try {
      const daysLeft = await this.checkAutoDeletionStatus();
  
      const options = [
        { label: 'No, no quiero autoeliminación', value: 0, checked: daysLeft === 0 },
        { label: 'En 1 mes', value: 30, checked: daysLeft === 30 },
        { label: 'En 3 meses', value: 90, checked: daysLeft === 90 },
        { label: 'En 6 meses', value: 180, checked: daysLeft === 180 },
        { label: 'En 1 año', value: 365, checked: daysLeft === 365 },
      ];
  
      const alert = await this.alertController.create({
        mode: 'ios',
        header: '¿Cuándo deseas que eliminemos tu cuenta por inactividad?',
        inputs: options.map(opt => ({
          name: 'autoDeleteDelay',
          type: 'radio',
          label: opt.label,
          value: opt.value,
          checked: opt.checked
        })),
        buttons: [
          {
            text: 'Cancelar',
            role: 'cancel'
          },
          {
            text: 'Continuar',
            handler: (selected: string) => {
              const days = Number(selected);
              if (days === 0) this.cancelAutoDeletion();
              else this.presentAlert(days);
            }
            
          }
        ]
      });
  
      await alert.present();
  
    } catch (error) {
      console.error(error);
      this.util.presentToast('No se pudo cargar el estado de autoeliminación.');
    }
  }
  
  cancelAutoDeletion() {
    const data = {
      id: this.userProfile.ProfileId,
      deleteAt: null
    };
  
    console.log('Cancelando autoeliminación para:', data);
  
    this.api.cancelScheduledDeletion(data).subscribe(
      () => {
        this.util.presentToast('Autoeliminación cancelada correctamente');
      },
      (error) => {
        console.error('Error cancelando autoeliminación:', error);
        this.util.presentToast('No se pudo cancelar la autoeliminación');
      }
    );
  }
  
    
  scheduleAutoDeletion(days: number) {
    if (days <= 0) {
      this.cancelAutoDeletion();
      return;
    }
  
    const now = new Date();
    const deleteAt = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  
    const data = {
      id: this.userProfile.ProfileId,
      AutoDeleteEnabled: true,
      AutoDeletedAfterSeconds: days * 24 * 60 * 60,
      AutoDeleteConfiguredAt: now.toISOString()
    };
  
    console.log('Programando autoeliminación con:', data);
  
    this.util.presentToast(`Tu cuenta se eliminará por inactividad el ${deleteAt.toLocaleDateString()}.`);
  
    this.api.scheduleUserDeletion(data).subscribe(
      () => console.log('Autoeliminación programada correctamente'),
      (err) => {
        console.error('Error al programar autoeliminación:', err);
        this.util.presentToast('Hubo un error al programar la autoeliminación.');
      }
    );
  }
  

checkAutoDeletionStatus(): Promise<number> {
  const userId = this.userId;
  const data={userId:userId}
  console.log(data)
  return new Promise((resolve, reject) => {
    this.api.getAutoDeletionInfo(data).subscribe(
      (res: any) => {
        const { AutoDeleteEnabled, AutoDeletedAfterSeconds, AutoDeleteConfiguredAt } = res;

        if (AutoDeleteEnabled && AutoDeletedAfterSeconds && AutoDeleteConfiguredAt) {
          const configuredAt = new Date(AutoDeleteConfiguredAt);
          const deleteDate = new Date(configuredAt.getTime() + AutoDeletedAfterSeconds * 1000);
          const hoy = new Date();
          const diffDays = Math.ceil((deleteDate.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));

          this.autoDeletionDaysLeft = diffDays > 0 ? diffDays : 0; // Guarda en atributo

          // Opcional: mostrar toast
          // this.util.presentToast(`Tu cuenta está programada para eliminarse en ${diffDays} días (${deleteDate.toLocaleDateString()}).`);

          resolve(this.autoDeletionDaysLeft);
        } else {
          this.autoDeletionDaysLeft = 0;
          // this.util.presentToast('No tienes activada la autoeliminación.');
          resolve(0);
        }
      },
      (err: any) => {
        console.log('Error consultando estado de autoeliminación:', err);
        this.util.presentToast('No se pudo obtener el estado de autoeliminación.');
        reject(err);
      }
    );
  });
}

    

  deteleUser() {
    const data = {
      id: this.userProfile.ProfileId,
    };
    console.log(data);
    this.util.loading18segundos(this.translate.instant('ELIMINANDO_USUARIO'));
    this.api.deleteProfile(data).subscribe(
      () => {
        this.api.deleteUser(data).subscribe(
          () => {
            this.logout();
          },
          (error) => {
            console.log('el error:', error);
            this.util.closeLoading();
            this.util.presentToast(error?.error?.error);
          }
        );
      },
      (error) => {
        console.log('el error:', error);
        this.util.closeLoading();
        this.util.presentToast(error?.error?.error);
      }
    );
  }

  logout() {
    const data = {
      id: localStorage.getItem('uid'),
    };
    this.api.disconnectOneSignal(data).subscribe(
      (res: any) => {
        localStorage.clear();
        localStorage.setItem('intro-seen', 'yes');
        this.event.publishSomeData({
          data: 'logout',
        });
        this.authenticationService.logoutFacebook();
        this.authenticationService.googleSignOut();
        this.util.closeLoading();
        this.util.presentToast(this.translate.instant('USUARIO_ELIMINADO_EXITO'));
        this.dismissyactualiza();
        this.authenticationService.logout(); // Llamar al logout del servicio

        this.router.navigate([`authentication/login`]);
      },
      (error) => {
        localStorage.clear();
        localStorage.setItem('intro-seen', 'yes');
        this.util.closeLoading();
        this.event.publishSomeData({
          data: 'logout',
        });
        this.logoutFacebook();
        // this.logoutGoogle();
        this.util.presentToast(this.translate.instant('USUARIO_ELIMINADO_EXITO'));
        this.dismissyactualiza();
        this.authenticationService.logout(); // Llamar al logout del servicio

        this.router.navigate([`authentication/login`]);

      }
    );
  }

  async logoutFacebook() {
    // await FacebookLogin.logout();
  }

  capitalize(text: string) {
    return text.replace(/\b\w/g, (message: string) => message.toUpperCase());
  }

  onValueChanged(data?: any) {
    if (!this.registerUserForm) {
      return;
    }
    const form = this.registerUserForm;

    // eslint-disable-next-line guard-for-in
    for (const field in this.formErrors) {
      const control = form.get(field);
      this.formErrors[field] = '';
      if (control && control.dirty && !control.valid) {
        // eslint-disable-next-line guard-for-in
        for (const key in control.errors) {
          this.formErrors[field] += true;
          console.log(key);
        }
      }
    }
  }

  validateAllFormFields(formGroup: UntypedFormGroup) {
    Object.keys(formGroup.controls).forEach((field) => {
      const control = formGroup.get(field);
      if (control instanceof UntypedFormControl) {
        control.markAsDirty({ onlySelf: true });
        this.onValueChanged();
      } else if (control instanceof UntypedFormGroup) {
        this.validateAllFormFields(control);
      }
    });
  }
  getAvatarUrl(profile: any): string {
    const urlImage = profile?.UrlImage?.trim() || '';
  
    // Verifica si la URL no está vacía y no es la imagen por defecto
    const isCustomImage = urlImage !== '' && urlImage !== 'assets/avatarassetsimage.png';
    if (isCustomImage) {
      return urlImage;
    }
  
    const fullName: string = profile?.FullName || '';
    const firstLetter = fullName.charAt(0).toLowerCase();
  
    const charCode = firstLetter.charCodeAt(0);
    const aCode = 'a'.charCodeAt(0);
  
    if (charCode >= aCode && charCode <= aCode + 25) {
      const imageNumber = charCode - aCode + 1; // a=1, b=2, ..., z=26
      return `assets/fotos/${imageNumber}.png`;
    }
  
    // Si no es una letra válida, usa imagen por defecto
    return 'assets/avatarassetsimage.png';
  }
}
