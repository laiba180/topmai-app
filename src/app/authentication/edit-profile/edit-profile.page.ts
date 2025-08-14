import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { UtilService } from '../../services/util.service';
import { HttpClient } from '@angular/common/http';
import {
  Validators,
  FormBuilder,
  FormGroup,
} from '@angular/forms';
import { ImageService } from '../../services/profile/image.service';
import { ApiResponse } from '../../models/api-response.model';
import { Gender } from '../../models/gender.model';
import { CountryService } from 'src/app/services/location/country.service';
import { PhoneCode } from 'src/app/models/phone-code.model';
import { Country } from 'src/app/models/country.model';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { UserData } from 'src/app/models/user.model';
import { isNil } from 'lodash';
import { ProfileService } from 'src/app/services/profile/profile.service';
import { Router } from '@angular/router';
import { Image } from './../../models/image.model';
import { GlobalEventService } from '../../services/global-event.service';

@Component({
  selector: 'app-edit-profile',
  templateUrl: './edit-profile.page.html',
  styleUrls: ['./edit-profile.page.scss'],
})
export class EditProfilePage implements OnInit {
  registerUserForm: FormGroup;
  phoneCodes: PhoneCode[];
  genders: Gender[];
  countries: Country[];
  image: string;
  imageProfile: any = null;

  constructor(
    private readonly util: UtilService,
    private readonly apiService: ApiService,
    private readonly httpClient: HttpClient,
    private readonly formBuilder: FormBuilder,
    private readonly countryService: CountryService,
    private readonly authenticationService: AuthenticationService,
    private readonly imageService: ImageService,
    private readonly profileService: ProfileService,
    private readonly router: Router,
    public event: GlobalEventService,

  ) {

    this.registerUserForm = this.formBuilder.group({
      name: [null, [Validators.required, Validators.minLength(3)]],
      lastName: [null, [Validators.required, Validators.minLength(3)]],
      land: [null, Validators.required],
      phoneCode: ['+52'],
      phone: [null, [Validators.required]],
    
      id: [this.authenticationService.userId, [Validators.required]],
      urlImage: [null],
      birthDate: [null, [Validators.required]],
      postalCode: [null, [Validators.required]],
      city: [null, [Validators.required]],
      state: [null, [Validators.required]],
      check: [false, Validators.requiredTrue],
    });
  }

  ngOnInit() {
    const countryPromise = this.countryService.retrieveCountries().then((countries: any) => {
      this.countries = countries;
      console.log(this.countries);
    });

    const genderPromise = this.apiService.retrieveGenders().then((apiResponse: ApiResponse<Gender[]>) => {
      this.genders = apiResponse.result;
      console.log(this.genders);
    });

    Promise.all([countryPromise, genderPromise]).then(() => { });

    this.httpClient
      .get('assets/codes.json')
      .subscribe(async (phoneCodes: PhoneCode[]) => {
        this.phoneCodes = phoneCodes;
        await this.authenticationService.getCurrentUser().then((userData: UserData) => {
          console.log(userData);
          if (userData.phone) {
            for (const code of phoneCodes) {
              if (userData.phone.startsWith(code.dialCode)) {
                this.registerUserForm.patchValue({ phoneCode: code.dialCode });
                this.registerUserForm.patchValue({ phone: userData.phone.slice(code.dialCode.length) });
                break;
              }
            }
          }
        });
      });
  }

  crearperfil() {
    if (this.registerUserForm.invalid) {
      return;
    }
  
    this.registerUserForm.patchValue({
      name: this.capitalize(this.registerUserForm.value.name),
      lastName: this.capitalize(this.registerUserForm.value.lastName),
    });
  
    if (isNil(this.authenticationService.userPhone)) {
      this.registerUserForm.patchValue({ phone: this.registerUserForm.value.phone });
    } else {
      this.registerUserForm.patchValue({ phone: this.authenticationService.userPhone });
    }
  
    this.util.loading18segundos('Creando perfil...');
  
    // Si hay imagen, primero la subimos; si no, se crea el perfil directamente
    if (this.image) {
      this.imageService.createimage(this.image).then((res: any) => {
        this.registerUserForm.patchValue({ urlImage: res.value });
        this.enviarPerfil(); // Crea el perfil con la imagen subida
      }).catch((error) => {
        console.error('Error al subir imagen', error);
        this.util.presentToast('No se pudo subir la imagen, pero puedes agregarla después.');
        this.registerUserForm.patchValue({ urlImage: null }); // Asegurar que el backend no reciba basura
        this.enviarPerfil(); // Crea el perfil sin imagen
      });
    } else {
      this.enviarPerfil(); // Crea el perfil sin imagen desde el inicio
    }
  }
  
  // Nueva función para enviar el perfil sin depender de la imagen
  private enviarPerfil() {
    this.profileService.createprofile(this.registerUserForm.value)
      .then((createProfileResult: any) => {
        console.log('Perfil creado:', createProfileResult);
        this.util.closeLoading();
        this.util.presentToast("Perfil creado con éxito");
        this.goToAboutMe();
      })
      .catch((error) => {
        this.util.closeLoading();
        console.error('Error al crear perfil:', error);
        this.util.presentToast(error?.error?.error || 'Error desconocido');
  
        if (error?.error?.error === 'No se encuentró ningún usuario relacionado' && localStorage.getItem('uid')) {
          this.logout();
        }
      });
  }
  
  logout() {
    const data = {
      id: localStorage.getItem('uid'),
    };
    this.apiService.disconnectOneSignal(data).subscribe(
      (res: any) => {
        localStorage.clear();
        localStorage.setItem('intro-seen', 'yes');
        this.event.publishSomeData({
          data: 'logout',
        });
        this.authenticationService.logoutFacebook();
        this.authenticationService.googleSignOut();
        this.util.closeLoading();
        this.util.presentToast('Vuelva a registrarse por favor');
        this.authenticationService.logout(); 

        this.router.navigate([`authentication/login`]);
      },
      (error) => {
        localStorage.clear();
        localStorage.setItem('intro-seen', 'yes');
        this.util.closeLoading();
        this.event.publishSomeData({
          data: 'logout',
        });
        // this.logoutGoogle();
        this.util.presentToast('Vuelva a registrarse por favor');
        this.authenticationService.logout(); // Llamar al logout del servicio

        this.router.navigate([`authentication/login`]);

      }
    );
  }
  capitalize(text: string) {
    return text.replace(/\b\w/g, (m) => m.toUpperCase());
  }

  private goToAboutMe(): void {
    this.goToPage('tabs/home');
  }

  private goToPage(page: string) {
    this.router.navigate([page]);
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
        this.image = image.urlImage;
      },
      (error) => {
        this.util.presentToast(error.error.value);
      }
    );
  }
}
