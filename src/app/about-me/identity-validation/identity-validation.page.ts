import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import {
  LoadingController,
  NavController,
  ActionSheetController,
} from '@ionic/angular';
import {
  Camera,
  CameraResultType,
  CameraSource,
  GalleryImageOptions,
} from '@capacitor/camera';
import { DomSanitizer } from '@angular/platform-browser';
import { ImageService } from 'src/app/services/profile/image.service';
import { UtilService } from 'src/app/services/util.service';
import { GlobalEventService } from 'src/app/services/global-event.service';
import { Image } from 'src/app/models/image.model';
import { ApiService } from 'src/app/services/api.service';
import { isNil } from 'lodash';
import { AuthenticationService } from 'src/app/services/authentication.service';

@Component({
  selector: 'app-identity-validation',
  templateUrl: './identity-validation.page.html',
  styleUrls: ['./identity-validation.page.scss'],
})
export class IdentityValidationPage implements OnInit {
  imagenIteracion: number;
  isChecked = false;
  allCategorys: any = [];
  allSubCategorys: any = [];
  nameIcon = '';

  weights: any = [];
  currencies: any = [];
  Next: boolean;
  loading = false;

  arrayPhotos: any = [];
  photos: any = [];
  url: any = null;

  num: any = [
    { select: false, index: 0 },
    { select: false, index: 1 },
    { select: false, index: 2 },
    { select: false, index: 3 },
  ];
  cont = 0;

  id: any;
  actionSheet: any;
  loadingSave: any;

  showstatus = false;
  refreshed = true;

  photosEdit: Array<any> = [];

  constructor(
    private location: Location,
    private router: Router,
    private activateRoute: ActivatedRoute,
    private api: ApiService,
    public loadingController: LoadingController,
    private sanitizer: DomSanitizer,
    private imageService: ImageService,
    private util: UtilService,
    private nav: NavController,
    public event: GlobalEventService,
    private actionSheetController: ActionSheetController,
    private readonly authenticationService: AuthenticationService
  ) {}

  onChangeSelectPortada(iteracionImage: number) {}

  onChangeUnselectPortada(event: any) {}

  ngOnInit() {
    const data = {
      id: this.authenticationService.userId,
    };
    this.api.hasPendingIdentityValidation(data).subscribe((res: any) => {
      console.log(res);
      if (res === true) {
        // si ya tiene una solicitud de validacion de identidad pendiente
        localStorage.setItem('Identify-send', '1');
        this.util.presentToast(
          'Ya tienes una solicitud de validación de identidad pendiente'
        );
        this.router.navigate(['/tabs/about-me']);
      }
    });
  }

  onChange(event: any) {
    //************ */
  }

  async goBack() {
    this.location.back();
  }

  goNext(category: any) {}

  getAllWeights() {
    const w = [
      '0-9 Kg',
      '10-19 Kg',
      '20-29 Kg',
      '30-39 Kg',
      '40-49 Kg',
      '50-59 Kg',
      '60-69 Kg',
      '70-79 Kg',
      '80-89 Kg',
      '90-99 Kg',
    ];
    for (let i = 0; i < w.length; i++) {
      this.weights.push(w[i]);
    }
  }

  changeDeliveredDate() {
    console.log('entro');
    this.refreshed = false;
    setTimeout(() => {
      this.refreshed = true;
    });
  }

  async presentActionSheet(index) {
    this.actionSheet = await this.actionSheetController.create({
      cssClass: 'my-custom-class-action',
      mode: 'md',
      buttons: [
        {
          text: 'Eliminar',
          handler: () => {
            console.log('Delete clicked');
            this.deleteImage(index);
          },
        },
        {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {
            console.log('Cancel clicked');
          },
        },
      ],
    });
    await this.actionSheet.present();

    const { role } = await this.actionSheet.onDidDismiss();
    console.log('onDidDismiss resolved with role', role);
  }

  deleteImage(index) {
    this.arrayPhotos[index] = null;
    this.photos[index] = null;
    this.num[index].select = false;
  }

  submit() {
    if (this.arrayPhotos.length === 0) {
      this.util.presentToast('Debes agregar al menos una imagen');
      return;
    }
    const profileId = this.authenticationService.userId;
    if (isNil(profileId)) {
      this.util.presentToast('Debe tener el perfil completo');
      return;
    }

    const data = {
      profileId,
    };
    console.log(data);
    this.api.createIdentityValidation(data).subscribe(
      (res: any) => {
        console.log(res);
        this.sendPhotos(res.value.id);
      },
      (err) => {
        console.log(err);
        this.util.presentToast(err.error.error);
      }
    );
  }

  async sendInfo() {}

  async takePicture(event, index: number) {
    const lit = 10 - this.arrayPhotos.length;

    let position = index;

    this.actionSheet.dismiss();

    if (event.target.files.length > lit && lit > 0) {
      this.util.presentToast(
        'Puedes agregar un máximo de ' + lit + ' imagenes'
      );
      event.preventDefault();
    }

    const files = Array.from(event.target.files).map((file) => {
      const reader = new FileReader();

      return new Promise((resolve) => {
        reader.onload = () => resolve(reader.result);
        const filen: any = file;
        reader.readAsDataURL(filen);
      });
    });

    const res = await Promise.all(files);

    if (res) {
      if (res.length > 10) {
        for (var i = 0; i < 10; ++i) {
          this.arrayPhotos[position] = <File>event.target.files[i];
          this.photos[position] = res[i];
          this.num[position].select = true;
          position = position + 1;
        }
      } else {
        for (var i = 0; i < res.length; ++i) {
          this.arrayPhotos[position] = <File>event.target.files[i];
          this.photos[position] = res[i];
          this.num[position].select = true;
          position = position + 1;
        }
      }
    }
    console.log(this.arrayPhotos);
  }

  async takeCamera(event, index: number) {
    const image = await Camera.getPhoto({
      quality: 60,
      allowEditing: false,
      source: CameraSource.Camera,
      resultType: CameraResultType.Base64,
    });

    const imageUrl =
      'data:image/' + image.format + ';base64,' + image.base64String;

    const imageServe = this.util.readAsBase64(image);

    this.arrayPhotos[index] = imageServe;
    this.photos[index] = imageUrl;
    this.num[index].select = true;
  }

  async sendPhotos(idIdentityValidation: string) {
    this.loadingSave = await this.loadingController.create({
      mode: 'ios',
      message: 'Subiendo solicitud...',
    });

    if (this.arrayPhotos.length > 0) {
      await this.loadingSave.present();
      for (let index = 0; index < this.arrayPhotos.length; index++) {
        if (this.arrayPhotos[index] != null) {
          const file = this.arrayPhotos[index];
          this.imageService.generateUrl(file).subscribe(
            (x) => {
              const image = new Image();
              image.urlImage = x.value.urlImage;
              this.imageService
                .createimage(image.urlImage)
                .then((i) => {
                  const idImage = i.value;
                  const data = {
                    idImage: i.value,
                    idIdentityValidation,
                    type: ' ',
                  };

                  this.num = [
                    { select: false, index: 0 },
                    { select: false, index: 1 },
                    { select: false, index: 2 },
                    { select: false, index: 3 },
                  ];
                  console.log(data);
                  this.api.addImageToIdentityValidation(data).subscribe(
                    (res) => {
                      this.loadingSave.dismiss();
                      this.util.presentToast('Solicitud enviada correctamente');
                      this.router.navigate(['/tabs/about-me']);
                    },
                    (err) => {
                      this.util.presentToast(
                        'Una de las imagenes no pudo subirse correctamente'
                      );
                      this.loadingSave.dismiss();
                    }
                  );
                })
                .catch((err) => {
                  console.log(err);
                  this.util.presentToast(
                    'Una de las imagenes no pudo subirse correctamente'
                  );
                  this.loadingSave.dismiss();
                });
            },
            (err) => {
              console.log(err);
              this.util.presentToast(
                'Una de las imagenes no pudo subirse correctamente'
              );
              this.loadingSave.dismiss();
            }
          );
        }
      }
    } else {
      this.loadingSave.dismiss();
    }
  }

  goToPublication(id: string) {
    this.event.publishInit({
      publication: 'add',
    });
    this.nav.navigateBack('/tabs/home');
  }

  async presentActionSheetPhoto(event, index) {
    this.actionSheet = await this.actionSheetController.create({
      cssClass: 'my-custom-class-action',
      mode: 'md',
      buttons: [
        {
          text: 'Cámara',
          icon: 'camera-outline',
          handler: () => {
            console.log('Delete clicked');
            this.takeCamera(event, index);
          },
        },
        {
          text: 'Galería',
          icon: 'images-outline',
          handler: () => {
            document.getElementById('filesx').click();
          },
        },
        {
          text: 'Cancelar',
          icon: 'close',
          role: 'cancel',
          handler: () => {
            console.log('Cancel clicked');
          },
        },
      ],
    });
    await this.actionSheet.present();

    const { role } = await this.actionSheet.onDidDismiss();
    console.log('onDidDismiss resolved with role', role);
  }
}
